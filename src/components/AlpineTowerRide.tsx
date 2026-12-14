import React, { useEffect, useRef, useState } from 'react';
import {
  CLIP_SPANS,
  CLIP_URLS,
  FLOOR_CHAPTERS,
  IMG_AR,
  LAYER_KEYS,
  SCENE_TAGS,
  STILLS,
  T_END,
} from '../data/rideData';
import { ShoppingBag, X, Compass, ArrowDown } from 'lucide-react';

interface AlpineTowerRideProps {
  cartCount: number;
  ordersCount: number;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenBooking: () => void;
  onJumpToShop: (focusSearch?: boolean) => void;
  onOpenProductById: (productId: string) => void;
  onStorefrontVisibilityChange: (inStorefront: boolean) => void;
}

const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

const LEVEL_STEPS: [number, number][] = [
  [4.35, 1],
  [4.6, 2],
  [4.85, 3],
  [5.0, 8],
  [5.12, 14],
  [5.24, 21],
  [5.36, 27],
  [5.46, 33],
  [5.56, 34],
  [5.66, 36],
  [5.76, 32],
];

// JPEG encoder worker source
const ENCODER_WORKER_CODE = `
self.onmessage = async (e) => {
  const { id, clip, idx, bmp, w, h } = e.data;
  try {
    const canvas = new OffscreenCanvas(w, h);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.88 });
    self.postMessage({ id, clip, idx, blob });
  } catch (err) {
    try { bmp && bmp.close(); } catch (_) {}
    self.postMessage({ id, clip, idx, error: String(err) });
  }
};
`;

// MP4 demux + WebCodecs VideoDecoder worker source
const DEMUX_WORKER_CODE = `
importScripts('https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js');

let encoders = [];
let encIndex = 0;
let inFlight = 0;
let pendingQueue = [];
let clipState = null;

function initEncoders(encUrl) {
  if (encoders.length) return;
  for (let i = 0; i < 3; i++) {
    const w = new Worker(encUrl);
    w.onmessage = (e) => {
      inFlight = Math.max(0, inFlight - 1);
      const { clip, idx, blob } = e.data;
      if (blob) {
        self.postMessage({ type: 'frame', clip, idx, blob });
      }
      drainPending();
    };
    encoders.push(w);
  }
}

function drainPending() {
  while (inFlight < 16 && pendingQueue.length > 0) {
    const item = pendingQueue.shift();
    inFlight++;
    const w = encoders[encIndex % encoders.length];
    encIndex++;
    w.postMessage(item, [item.bmp]);
  }
  if (clipState && clipState.doneDecode && pendingQueue.length === 0 && inFlight === 0) {
    const finished = clipState.clip;
    clipState = null;
    self.postMessage({ type: 'done', clip: finished });
  }
}

function getDescription(mp4file, track) {
  try {
    const trak = mp4file.getTrackById(track.id);
    for (const entry of trak.mdia.minf.stbl.stsd.entries) {
      const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
      if (box) {
        const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
        box.write(stream);
        return new Uint8Array(stream.buffer, 8);
      }
    }
  } catch (_) {}
  return undefined;
}

self.onmessage = async (e) => {
  const { clip, url, outW, outH, encUrl } = e.data;
  initEncoders(encUrl);
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const buf = await res.arrayBuffer();
    buf.fileStart = 0;

    const mp4file = MP4Box.createFile();
    let decoder = null;
    let frameIdx = 0;
    let samplesBuffer = [];

    clipState = { clip, doneDecode: false };

    const feedSamples = async () => {
      while (samplesBuffer.length > 0 && decoder && decoder.state === 'configured') {
        if (decoder.decodeQueueSize >= 6 || pendingQueue.length >= 16) {
          await new Promise((r) => setTimeout(r, 12));
          continue;
        }
        const sample = samplesBuffer.shift();
        const chunk = new EncodedVideoChunk({
          type: sample.is_sync ? 'key' : 'delta',
          timestamp: (sample.cts * 1e6) / sample.timescale,
          duration: (sample.duration * 1e6) / sample.timescale,
          data: sample.data,
        });
        decoder.decode(chunk);
      }
      if (decoder && decoder.state === 'configured') {
        await decoder.flush();
        decoder.close();
      }
      if (clipState && clipState.clip === clip) {
        clipState.doneDecode = true;
        drainPending();
      }
    };

    mp4file.onReady = (info) => {
      const track = info.videoTracks[0];
      if (!track) {
        self.postMessage({ type: 'error', clip, error: 'No video track' });
        return;
      }
      self.postMessage({ type: 'meta', clip, count: track.nb_samples });
      const description = getDescription(mp4file, track);
      decoder = new VideoDecoder({
        output: async (vf) => {
          const idx = frameIdx++;
          try {
            const bmp = await createImageBitmap(vf);
            vf.close();
            pendingQueue.push({ id: idx, clip, idx, bmp, w: outW, h: outH });
            drainPending();
          } catch (_) {
            try { vf.close(); } catch (__) {}
          }
        },
        error: (err) => {
          self.postMessage({ type: 'error', clip, error: String(err) });
        },
      });
      decoder.configure({
        codec: track.codec,
        codedWidth: track.video.width,
        codedHeight: track.video.height,
        description,
      });
      mp4file.setExtractionOptions(track.id, null, { nbSamples: 100000 });
      mp4file.start();
    };

    mp4file.onSamples = (_id, _user, samples) => {
      for (let i = 0; i < samples.length; i++) {
        samplesBuffer.push(samples[i]);
      }
      feedSamples();
    };

    mp4file.onError = (err) => {
      self.postMessage({ type: 'error', clip, error: String(err) });
    };

    mp4file.appendBuffer(buf);
    mp4file.flush();
  } catch (err) {
    self.postMessage({ type: 'error', clip, error: String(err) });
  }
};
`;

interface ClipCache {
  count: number;
  blobs: (Blob | undefined)[];
  avail: number;
  done: boolean;
}

export const AlpineTowerRide: React.FC<AlpineTowerRideProps> = ({
  cartCount,
  ordersCount,
  onOpenCart,
  onOpenOrders,
  onOpenBooking,
  onJumpToShop,
  onOpenProductById,
  onStorefrontVisibilityChange,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const uiRef = useRef<HTMLDivElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const traceRef = useRef<HTMLDivElement | null>(null);

  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const utilRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const heroWrapRef = useRef<HTMLDivElement | null>(null);
  const heroInRef = useRef<HTMLDivElement | null>(null);
  const dotsRef = useRef<HTMLDivElement | null>(null);
  const exploreRef = useRef<HTMLButtonElement | null>(null);
  const roundRef = useRef<HTMLButtonElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const railLabRef = useRef<HTMLDivElement | null>(null);
  const statRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLDivElement | null>(null);
  const cSmRef = useRef<HTMLDivElement | null>(null);
  const cWordRef = useRef<HTMLSpanElement | null>(null);
  const cNumRef = useRef<HTMLDivElement | null>(null);
  const infoRef = useRef<HTMLDivElement | null>(null);
  const infoTRef = useRef<HTMLSpanElement | null>(null);
  const dashesRef = useRef<HTMLDivElement | null>(null);
  const resiRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<HTMLDivElement | null>(null);
  const scrubRef = useRef<HTMLDivElement | null>(null);
  const nowRef = useRef<HTMLDivElement | null>(null);
  const finaleRef = useRef<HTMLDivElement | null>(null);
  const tagRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [floorMenuOpen, setFloorMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToTime = (t: number) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const rideMax = Math.max(1, scroller.offsetHeight - window.innerHeight);
    const y = (clamp(t, 0, T_END) / T_END) * (rideMax * 0.96);
    window.scrollTo({ top: y, behavior: 'smooth' });
    setFloorMenuOpen(false);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    const stage = stageRef.current;
    const ui = uiRef.current;
    const scroller = scrollerRef.current;
    const canvas = canvasRef.current;
    if (!stage || !ui || !scroller || !canvas) return;

    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = window.innerWidth;
    let H = window.innerHeight;
    let iw = W;
    let ih = H;

    const updateCover = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      if (W / H > IMG_AR) {
        iw = Math.ceil(W);
        ih = Math.ceil(W / IMG_AR);
      } else {
        ih = Math.ceil(H);
        iw = Math.ceil(H * IMG_AR);
      }
      stage.style.setProperty('--iw', `${iw}px`);
      stage.style.setProperty('--ih', `${ih}px`);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      lastDrawnKey = '';
    };

    // Roller helper
    const rollSlot = (
      el: HTMLElement | null,
      text: string,
      dir: number,
      extraClass = ''
    ) => {
      if (!el) return;
      const oldSpan = el.querySelector('span:last-of-type') as HTMLSpanElement | null;
      const span = document.createElement('span');
      if (extraClass) span.className = extraClass;
      span.textContent = text;
      const startY = dir >= 0 ? '100%' : '-100%';
      const exitY = dir >= 0 ? '-100%' : '100%';
      span.style.transform = `translateY(${startY})`;
      span.style.opacity = '0';
      el.appendChild(span);

      if (reducedMotion) {
        if (oldSpan) oldSpan.remove();
        span.style.transform = 'none';
        span.style.opacity = '1';
        return;
      }

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          span.style.transform = 'none';
          span.style.opacity = '1';
          if (oldSpan) {
            oldSpan.style.transform = `translateY(${exitY})`;
            oldSpan.style.opacity = '0';
            window.setTimeout(() => oldSpan.remove(), 320);
          }
        });
      });
    };

    // Initialize static starting roller labels
    if (cSmRef.current) {
      cSmRef.current.innerHTML = '<span>مستوى الوادي</span>';
    }
    if (cNumRef.current) {
      cNumRef.current.innerHTML = '<span>01</span>';
    }
    if (railLabRef.current) {
      railLabRef.current.innerHTML = '<span>01</span>';
    }

    // Flight Clip Workers + LRU ImageBitmap Cache
    const isSmall = Math.min(window.innerWidth, window.innerHeight) < 820;
    const LRU_LIMIT = isSmall ? 40 : 70;
    const outW = isSmall ? 1280 : 1600;
    const outH = isSmall ? 720 : 900;

    const clips: ClipCache[] = CLIP_URLS.map(() => ({
      count: 106,
      blobs: [],
      avail: 0,
      done: false,
    }));

    const lru = new Map<string, ImageBitmap>();
    const decodingKeys = new Set<string>();
    let decodesInFlight = 0;
    let lastDrawnBitmap: ImageBitmap | null = null;
    let lastDrawnKey = '';

    const putLru = (key: string, bmp: ImageBitmap) => {
      if (lru.has(key)) {
        const prev = lru.get(key)!;
        if (prev !== bmp) {
          lru.delete(key);
        }
      }
      lru.set(key, bmp);
      while (lru.size > LRU_LIMIT) {
        const oldestKey = lru.keys().next().value as string | undefined;
        if (!oldestKey) break;
        const oldBmp = lru.get(oldestKey);
        lru.delete(oldestKey);
        if (oldBmp && oldBmp !== lastDrawnBitmap) {
          try {
            oldBmp.close();
          } catch (_) {
            // ignore
          }
        }
      }
    };

    const requestBitmap = (c: number, idx: number) => {
      const clip = clips[c];
      if (!clip || idx < 0 || idx >= clip.count) return;
      const blob = clip.blobs[idx];
      if (!blob) return;
      const key = `${c}:${idx}`;
      if (lru.has(key) || decodingKeys.has(key) || decodesInFlight >= 6) return;
      decodingKeys.add(key);
      decodesInFlight++;
      createImageBitmap(blob)
        .then((bmp) => {
          putLru(key, bmp);
        })
        .catch(() => {
          // ignore decode error
        })
        .finally(() => {
          decodingKeys.delete(key);
          decodesInFlight = Math.max(0, decodesInFlight - 1);
        });
    };

    let encBlobUrl: string | null = null;
    let demuxBlobUrl: string | null = null;
    const activeWorkers: Worker[] = [];

    const supportsWebCodecs =
      typeof window !== 'undefined' &&
      'VideoDecoder' in window &&
      'OffscreenCanvas' in window &&
      'Worker' in window;

    if (supportsWebCodecs) {
      try {
        encBlobUrl = URL.createObjectURL(
          new Blob([ENCODER_WORKER_CODE], { type: 'application/javascript' })
        );
        demuxBlobUrl = URL.createObjectURL(
          new Blob([DEMUX_WORKER_CODE], { type: 'application/javascript' })
        );

        const batches: number[][] = [[0, 1], [2, 3], [4]];
        let batchIdx = 0;

        const runBatch = () => {
          if (batchIdx >= batches.length) return;
          const batch = batches[batchIdx++];
          let remaining = batch.length;

          batch.forEach((c) => {
            if (!demuxBlobUrl || !encBlobUrl) return;
            const worker = new Worker(demuxBlobUrl);
            activeWorkers.push(worker);
            worker.onmessage = (ev) => {
              const msg = ev.data;
              if (msg.type === 'meta') {
                clips[c].count = msg.count || 106;
              } else if (msg.type === 'frame') {
                const clip = clips[c];
                clip.blobs[msg.idx] = msg.blob;
                while (clip.avail < clip.count && clip.blobs[clip.avail]) {
                  clip.avail++;
                }
              } else if (msg.type === 'done' || msg.type === 'error') {
                clips[c].done = true;
                worker.terminate();
                remaining--;
                if (remaining <= 0) {
                  runBatch();
                }
              }
            };
            worker.onerror = () => {
              clips[c].done = true;
              worker.terminate();
              remaining--;
              if (remaining <= 0) {
                runBatch();
              }
            };
            worker.postMessage({
              clip: c,
              url: CLIP_URLS[c],
              outW,
              outH,
              encUrl: encBlobUrl,
            });
          });
        };

        runBatch();
      } catch {
        // Fallback smoothly to stills
      }
    }

    // Layer key interpolation
    const evalLayer = (k: number, t: number) => {
      const keys = LAYER_KEYS[k];
      if (!keys || keys.length === 0) return { op: 0, sc: 1, px: 0, py: 0 };

      const first = keys[0];
      const last = keys[keys.length - 1];

      if (t <= first[0]) {
        return {
          op: first[0] === 0 ? first[1] : 0,
          sc: first[2],
          px: first[3],
          py: first[4],
        };
      }
      if (t >= last[0]) {
        return {
          op: last[0] === T_END ? last[1] : 0,
          sc: last[2],
          px: last[3],
          py: last[4],
        };
      }

      for (let i = 0; i < keys.length - 1; i++) {
        const a = keys[i];
        const b = keys[i + 1];
        if (t >= a[0] && t <= b[0]) {
          const span = b[0] - a[0] || 1;
          const p = ease(clamp((t - a[0]) / span));
          return {
            op: a[1] + (b[1] - a[1]) * p,
            sc: a[2] + (b[2] - a[2]) * p,
            px: a[3] + (b[3] - a[3]) * p,
            py: a[4] + (b[4] - a[4]) * p,
          };
        }
      }
      return { op: 0, sc: 1, px: 0, py: 0 };
    };

    // Map time to clip + frame
    const mapTimeToClip = (t: number): { c: number; idx: number; op: number } | null => {
      if (t < 1.2 || t > 9.3) return null;
      const op = t <= 9.0 ? 1 : clamp(1 - (t - 9.0) / 0.3);
      for (let c = 0; c < CLIP_SPANS.length; c++) {
        const [start, end] = CLIP_SPANS[c];
        const nextStart = c < CLIP_SPANS.length - 1 ? CLIP_SPANS[c + 1][0] : 9.3;
        const n = clips[c].count || 106;
        if (t >= start && t <= end) {
          const p = clamp((t - start) / (end - start));
          return { c, idx: Math.round(p * (n - 1)), op };
        }
        if (t > end && t < nextStart) {
          return { c, idx: n - 1, op };
        }
      }
      return null;
    };

    const drawCoverBitmap = (bmp: ImageBitmap) => {
      if (!ctx) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const bw = bmp.width;
      const bh = bmp.height;
      const s = Math.max(cw / bw, ch / bh);
      const dw = bw * s;
      const dh = bh * s;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(bmp, dx, dy, dw, dh);
    };

    // UI state trackers to trigger rollers only on value change
    let prevSm = 'مستوى الوادي';
    let prevLevel = 1;
    let prevRailLab = '01';
    let prevCur = 0;
    let prevInStorefront = false;
    let introReady = false;
    let introAt = performance.now();

    const triggerEntrance = () => {
      if (introReady) return;
      introReady = true;
      introAt = performance.now();
      ui.classList.add('ready');

      if (reducedMotion) return;

      const anims: { el: Element | null; delay: number; y: number; blur?: boolean }[] = [
        { el: utilRef.current, delay: 0, y: -14 },
        { el: navRef.current, delay: 50, y: -14 },
        { el: heroInRef.current, delay: 180, y: 28, blur: true },
        { el: railRef.current, delay: 350, y: 0 },
        { el: counterRef.current, delay: 550, y: 16 },
        { el: roundRef.current, delay: 600, y: 16 },
      ];

      anims.forEach(({ el, delay, y, blur }) => {
        if (!el || typeof el.animate !== 'function') return;
        const from: Keyframe = {
          opacity: 0,
          transform: y ? `translateY(${y}px)` : 'none',
        };
        if (blur) from.filter = 'blur(10px)';
        const to: Keyframe = {
          opacity: 1,
          transform: 'none',
        };
        if (blur) to.filter = 'blur(0px)';

        el.animate([from, to], {
          duration: 1000,
          delay,
          easing: 'cubic-bezier(.2,.8,.2,1)',
          fill: 'backwards',
        });
      });
    };

    // Wait for hero image decode + 2.5s / 4s failsafes
    const heroImg = heroImgRef.current;
    if (heroImg) {
      if (heroImg.complete && heroImg.naturalWidth > 0) {
        triggerEntrance();
      } else {
        heroImg.decode?.().then(triggerEntrance).catch(triggerEntrance);
        heroImg.addEventListener('load', triggerEntrance, { once: true });
      }
    }
    const fail1 = window.setTimeout(triggerEntrance, 2500);
    const fail2 = window.setTimeout(triggerEntrance, 4000);

    let cur = 0;
    let target = 0;
    let rafId = 0;

    const getScrollTarget = () => {
      const rideMax = Math.max(1, scroller.offsetHeight - H);
      const y = window.scrollY;
      const inStorefront = y > rideMax + H * 0.2;
      if (inStorefront !== prevInStorefront) {
        prevInStorefront = inStorefront;
        ui.classList.toggle('ui-hidden', inStorefront);
        onStorefrontVisibilityChange(inStorefront);
      }
      return clamp((y / (rideMax * 0.96)) * T_END, 0, T_END);
    };

    const layerStates: { op: number; sc: number; px: number; py: number }[] = Array.from(
      { length: 7 },
      () => ({ op: 0, sc: 1, px: 0, py: 0 })
    );

    const render = (t: number, now: number) => {
      const scrollDir = t >= prevCur ? 1 : -1;

      // 1. Scene stills
      for (let k = 0; k < 7; k++) {
        const el = layerRefs.current[k];
        if (!el) continue;
        const st = evalLayer(k, t);
        let px = st.px;
        let py = st.py;
        const sc = st.sc;

        // Night-still focus
        if (k === 6 && iw * sc > 1.3 * W) {
          const f = W / H < 0.6 ? 0.7 : 0.645;
          px += ((0.5 - f) * iw * sc) / W;
        }

        // Pan clamp so no edge ever shows
        const maxPx = Math.max(0, (iw * sc - W) / 2 / W);
        const maxPy = Math.max(0, (ih * sc - H) / 2 / H);
        px = clamp(px, -maxPx, maxPx);
        py = clamp(py, -maxPy, maxPy);

        layerStates[k] = { op: st.op, sc, px, py };

        el.style.opacity = String(st.op);
        el.style.visibility = st.op <= 0.001 ? 'hidden' : 'visible';
        el.style.transform = `translate3d(${(px * W).toFixed(2)}px, ${(py * H).toFixed(
          2
        )}px, 0) scale(${sc.toFixed(4)})`;
      }

      // 2. Flight Canvas
      const mapped = mapTimeToClip(t);
      const targetMapped = mapTimeToClip(target);
      let flightOn = false;

      if (mapped && clips[mapped.c].avail > 0) {
        const { c, idx, op } = mapped;
        // Prefetch window
        const targetIdx =
          targetMapped && targetMapped.c === c ? targetMapped.idx : idx;
        const lo = Math.min(idx, targetIdx);
        const hi = Math.max(idx, targetIdx) + 12;
        for (let f = lo; f <= hi && f < clips[c].count; f++) {
          requestBitmap(c, f);
        }
        if (targetMapped && targetMapped.c !== c) {
          const nc = targetMapped.c;
          const nCount = clips[nc].count;
          if (nc > c) {
            for (let f = 0; f < Math.min(8, nCount); f++) requestBitmap(nc, f);
          } else {
            for (let f = Math.max(0, nCount - 8); f < nCount; f++) requestBitmap(nc, f);
          }
        }

        // Find exact or nearest within 5 frames
        let chosenKey = `${c}:${idx}`;
        let bmp = lru.get(chosenKey) || null;
        if (!bmp) {
          for (let d = 1; d <= 5; d++) {
            const k1 = `${c}:${idx - d}`;
            const k2 = `${c}:${idx + d}`;
            if (lru.has(k1)) {
              chosenKey = k1;
              bmp = lru.get(k1)!;
              break;
            }
            if (lru.has(k2)) {
              chosenKey = k2;
              bmp = lru.get(k2)!;
              break;
            }
          }
        }

        if (bmp) {
          if (chosenKey !== lastDrawnKey) {
            drawCoverBitmap(bmp);
            lastDrawnBitmap = bmp;
            lastDrawnKey = chosenKey;
          }
          canvas.style.opacity = String(op);
          flightOn = op >= 0.999;
        } else if (lastDrawnBitmap) {
          canvas.style.opacity = String(op);
          flightOn = op >= 0.999;
        } else {
          canvas.style.opacity = '0';
        }
      } else {
        canvas.style.opacity = '0';
      }

      // 3. Hero copy, Dots & Explore
      const hk = clamp((t - 1.2) / 0.45);
      const ik = introReady ? clamp((now - introAt - 450) / 900) : 0;
      const ie = reducedMotion ? 1 : 1 - Math.pow(1 - ik, 3);

      if (heroWrapRef.current) {
        heroWrapRef.current.style.opacity = String(1 - hk);
        heroWrapRef.current.style.filter = hk > 0.001 ? `blur(${(8 * hk).toFixed(2)}px)` : 'none';
        heroWrapRef.current.style.transform = `translateY(${(-30 * hk).toFixed(2)}px)`;
        heroWrapRef.current.style.pointerEvents = hk > 0.5 ? 'none' : 'auto';
      }

      const deOpacity = (1 - hk) * ie;
      const deY = -30 * hk + (1 - ie) * 16;
      const deBlur = hk > 0.001 ? `blur(${(8 * hk).toFixed(2)}px)` : 'none';

      if (dotsRef.current) {
        dotsRef.current.style.opacity = String(deOpacity);
        dotsRef.current.style.filter = deBlur;
        dotsRef.current.style.transform = `translateY(${deY.toFixed(2)}px)`;
      }
      if (exploreRef.current) {
        exploreRef.current.style.opacity = String(deOpacity);
        exploreRef.current.style.filter = deBlur;
        exploreRef.current.style.transform = `translateY(${deY.toFixed(2)}px)`;
        exploreRef.current.style.pointerEvents = hk > 0.5 ? 'none' : 'auto';
      }

      // 4. Floor Counter
      const smText = t < 8.1 ? 'مستوى الوادي' : 'مستوى القمة';
      if (smText !== prevSm) {
        rollSlot(cSmRef.current, smText, t >= 8.1 ? 1 : -1);
        prevSm = smText;
      }

      if (counterRef.current) {
        counterRef.current.classList.toggle('big-on', t >= 1.7);
      }

      if (cWordRef.current && cNumRef.current) {
        if (t < 4.35) {
          cWordRef.current.textContent = 'الطابق الأرضي';
          cNumRef.current.style.display = 'none';
        } else {
          cWordRef.current.textContent = 'الطابق';
          cNumRef.current.style.display = 'block';
          let lvl = 1;
          if (t < 6.45) {
            for (let i = 0; i < LEVEL_STEPS.length; i++) {
              if (t >= LEVEL_STEPS[i][0]) lvl = LEVEL_STEPS[i][1];
            }
          } else {
            lvl = Math.min(48, 32 + Math.floor(((t - 6.45) / 1.05) * 16));
          }
          if (lvl !== prevLevel) {
            rollSlot(
              cNumRef.current,
              String(lvl).padStart(2, '0'),
              lvl > prevLevel ? 1 : -1
            );
            prevLevel = lvl;
          }
        }
      }

      // 5. Info caption
      if (infoRef.current && infoTRef.current) {
        infoRef.current.classList.toggle('show', t >= 1.7 && t < 9.25);
        infoTRef.current.textContent =
          t < 5.5 ? 'خدمة التزلج ٢٤/٧' : '٢٤٥ م² · ٣ غرف نوم';
      }

      // 6. Dashes
      if (dashesRef.current) {
        dashesRef.current.classList.toggle('show', t >= 1.7 && t < 5.55);
        const activeDash =
          t < 3.3 ? 0 : t < 4.35 ? 1 : t < 6.6 ? 2 : t < 8.1 ? 3 : 4;
        const bars = dashesRef.current.children;
        for (let i = 0; i < bars.length; i++) {
          bars[i].classList.toggle('on', i === activeDash);
        }
      }

      // 7. Rail Label
      let railText = '01';
      let railSmall = false;
      if (t >= 1.7 && t < 9.25) {
        railSmall = true;
        if (t < 3.4) railText = 'الوصول';
        else if (t < 4.35) railText = 'الردهة';
        else if (t < 5.6) railText = 'الواجهة';
        else if (t < 6.9) railText = 'الإقامة';
        else if (t < 8.3) railText = 'البانوراما';
        else railText = 'القمة';
      }
      if (railText !== prevRailLab) {
        rollSlot(railLabRef.current, railText, scrollDir, railSmall ? 'small' : '');
        prevRailLab = railText;
      }

      // 8. Stat & Residence caption
      if (statRef.current) {
        statRef.current.classList.toggle('show', t >= 4.75 && t < 5.6);
      }
      if (resiRef.current) {
        resiRef.current.classList.toggle('show', t >= 5.6 && t < 8.1);
      }

      // 9. Golden-hour Timeline
      if (tlRef.current && scrubRef.current && nowRef.current) {
        tlRef.current.classList.toggle('show', t >= 5.6 && t < 9.25);
        const f = clamp((t - 5.6) / 3.65);
        const pct = `${(f * 100).toFixed(2)}%`;
        scrubRef.current.style.left = pct;
        nowRef.current.style.left = pct;

        const mins = Math.round(f * 270);
        const hh = String(16 + Math.floor(mins / 60)).padStart(2, '0');
        const mm = String(mins % 60).padStart(2, '0');
        const phase = t < 7.0 ? 'الساعة الذهبية' : t < 8.2 ? 'الغروب' : 'العشاء';
        nowRef.current.textContent = `${hh}:${mm} · ${phase}`;
      }

      // 10. Scene Tags
      for (let i = 0; i < SCENE_TAGS.length; i++) {
        const def = SCENE_TAGS[i];
        const el = tagRefs.current[i];
        if (!el) continue;
        const st = layerStates[def.k];
        const useUnzoomed = flightOn && def.k >= 1 && def.k <= 5;
        const sc = useUnzoomed ? 1 : st.sc;
        const px = useUnzoomed ? 0 : st.px;
        const py = useUnzoomed ? 0 : st.py;

        const x0 = (W - iw) / 2 + def.u * iw;
        const y0 = (H - ih) / 2 + def.v * ih;
        let x = W / 2 + (x0 - W / 2) * sc + px * W;
        const y = H / 2 + (y0 - H / 2) * sc + py * H;

        const tagW = el.offsetWidth || 120;
        x = clamp(x, tagW / 2 + 8, W - tagW / 2 - 8);

        el.style.left = `${x.toFixed(1)}px`;
        el.style.top = `${y.toFixed(1)}px`;

        const visible =
          t >= def.inT && t <= def.outT && (st.op > 0.4 || useUnzoomed);
        el.classList.toggle('show', visible);
      }

      // 11. Finale & Light Trace
      if (finaleRef.current) {
        finaleRef.current.classList.toggle('fin-on', t >= 9.25);
      }

      if (traceRef.current) {
        const st6 = layerStates[6];
        if (st6.op > 0.05 && t >= 9.45) {
          const x0 = (W - iw) / 2 + 0.7715 * iw;
          const yTop0 = (H - ih) / 2 + 0.17 * ih;
          const yBot0 = (H - ih) / 2 + 0.875 * ih;

          const x = W / 2 + (x0 - W / 2) * st6.sc + st6.px * W;
          const yTop = H / 2 + (yTop0 - H / 2) * st6.sc + st6.py * H;
          const yBot = H / 2 + (yBot0 - H / 2) * st6.sc + st6.py * H;

          const tk = clamp((t - 9.5) / 0.5);
          traceRef.current.style.left = `${x.toFixed(1)}px`;
          traceRef.current.style.top = `${yTop.toFixed(1)}px`;
          traceRef.current.style.height = `${Math.max(0, yBot - yTop).toFixed(1)}px`;
          traceRef.current.style.transform = `scaleY(${ease(tk).toFixed(4)})`;
          traceRef.current.style.opacity = String(Math.min(1, 3 * tk));
        } else {
          traceRef.current.style.opacity = '0';
        }
      }

      prevCur = t;
    };

    const loop = (now: number) => {
      target = getScrollTarget();
      if (reducedMotion) {
        cur = target;
      } else {
        const diff = target - cur;
        if (Math.abs(diff) < 0.0005) {
          cur = target;
        } else {
          cur += diff * 0.085;
        }
      }
      render(cur, now);
      rafId = requestAnimationFrame(loop);
    };

    updateCover();
    window.addEventListener('resize', updateCover);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateCover);
      clearTimeout(fail1);
      clearTimeout(fail2);
      activeWorkers.forEach((w) => w.terminate());
      if (encBlobUrl) URL.revokeObjectURL(encBlobUrl);
      if (demuxBlobUrl) URL.revokeObjectURL(demuxBlobUrl);
      lru.forEach((bmp) => {
        try {
          bmp.close();
        } catch (_) {
          // ignore
        }
      });
      lru.clear();
    };
  }, [onStorefrontVisibilityChange]);

  return (
    <>
      {/* FIXED CINEMATIC STAGE */}
      <div id="stage" ref={stageRef} aria-hidden="true">
        {STILLS.map((src, k) => (
          <div
            key={k}
            className="layer"
            data-k={k}
            ref={(el) => {
              layerRefs.current[k] = el;
            }}
          >
            <img
              ref={k === 0 ? heroImgRef : undefined}
              src={src}
              alt=""
              referrerPolicy="no-referrer"
              loading={k === 0 ? 'eager' : 'lazy'}
            />
          </div>
        ))}
        <canvas id="flight" ref={canvasRef} />
        <div id="trace" ref={traceRef} />
        <div id="shade" />
      </div>

      {/* FIXED HUD OVERLAY */}
      <div id="ui" ref={uiRef}>
        {/* Util row */}
        <div className="util ld" ref={utilRef}>
          <span>معيشة ألبية فاخرة · الأسعار بالجنيه المصري</span>
          <div className="ic">
            <button
              type="button"
              className="ic-btn"
              onClick={() => onJumpToShop(true)}
              aria-label="بحث في المتجر"
              title="بحث في المتجر"
            >
              <svg viewBox="0 0 20 20">
                <circle cx="8.5" cy="8.5" r="6" />
                <path d="M13 13l5 5" />
              </svg>
            </button>
            <button
              type="button"
              className="ic-btn"
              onClick={onOpenOrders}
              aria-label="طلباتي والمفضلة"
              title="طلباتي والمفضلة"
            >
              <svg viewBox="0 0 20 20">
                <circle cx="10" cy="6.5" r="3.5" />
                <path d="M3 18c1-4 4-6 7-6s6 2 7 6" />
              </svg>
              {ordersCount > 0 && (
                <span className="text-[11px] font-bold text-[#b9acd8] tabular-nums">
                  ({ordersCount})
                </span>
              )}
            </button>
            <button
              type="button"
              className="ic-btn"
              onClick={onOpenCart}
              aria-label="سلة التسوق"
              title="سلة التسوق"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="font-bold tabular-nums">
                السلة {cartCount > 0 ? `(${cartCount})` : ''}
              </span>
            </button>
            <div className="lang">
              <svg viewBox="0 0 20 20">
                <circle cx="10" cy="10" r="8" />
                <path d="M2 10h16M10 2c3 3 3 13 0 16M10 2c-3 3-3 13 0 16" />
              </svg>
              <span>ج.م</span>
            </div>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="main ld" ref={navRef} aria-label="التنقل الرئيسي">
          <a
            href="#top"
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              scrollToTime(0);
            }}
          >
            <b>هالدين بيكس</b>
          </a>

          <div className="links">
            <button type="button" className="on" onClick={() => onJumpToShop(false)}>
              المتجر
            </button>
            <button type="button" onClick={() => scrollToTime(6.1)}>
              الشاليهات
            </button>
            <button type="button" onClick={() => scrollToTime(3.95)}>
              الردهة والمرافق
            </button>
            <button type="button" onClick={() => scrollToTime(7.75)}>
              بنتهاوس ٤٨
            </button>
            <button type="button" onClick={() => scrollToTime(8.85)}>
              مسبح القمة
            </button>
          </div>

          <button type="button" className="book" onClick={onOpenBooking}>
            احجز معاينة
          </button>

          <button
            type="button"
            className="burger"
            aria-label="القائمة"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            <i />
            <i />
            <i />
          </button>
        </nav>

        {/* Hero Copy */}
        <div className="hero" ref={heroWrapRef}>
          <div id="heroIn" className="ld" ref={heroInRef}>
            <div className="eyebrow">الوادي العلوي · تحفة معمارية</div>
            <h1 className="h1">عِش فوق قمم الصنوبر.</h1>
            <p className="hero-sub">
              مرّر لأسفل للتحليق عبر ٤٨ طابقاً من الخشب والزجاج الجبلي، ثم تسوّق مجموعة
              هالدين بيكس الحصرية للأثاث والإضاءة بأسعار الجنيه المصري.
            </p>
          </div>
        </div>

        {/* Side Dots */}
        <div className="dots" ref={dotsRef} aria-hidden="true">
          <span />
          <span className="on" />
          <span />
        </div>

        {/* Explore CTA -> Jumps smoothly to the Shopping Storefront */}
        <button
          type="button"
          className="explore"
          ref={exploreRef}
          onClick={() => onJumpToShop(false)}
        >
          تسوّق مجموعة البرج
        </button>

        {/* Altitude Rail */}
        <div id="rail" className="rail ld" ref={railRef} aria-hidden="true">
          <div className="top tabular-nums">02</div>
          <div className="line" />
          <div className="word">الارتفاع</div>
          <div className="dot" />
          <div id="railLab" className="lab" ref={railLabRef} />
          <div id="stat" className="stat" ref={statRef}>
            ٢٤٥ م²
            <small>المساحة الداخلية</small>
          </div>
        </div>

        {/* Floor Counter */}
        <div id="counter" className="counter ld" ref={counterRef}>
          <div id="cSm" className="sm" ref={cSmRef} />
          <div className="big">
            <span id="cWord" className="bigword" ref={cWordRef}>
              الطابق الأرضي
            </span>
            <div id="cNum" className="num" ref={cNumRef} />
          </div>
        </div>

        {/* Info Caption */}
        <div id="info" className="info" ref={infoRef}>
          <svg viewBox="0 0 10 14">
            <path d="M8 1L2 7l6 6" />
          </svg>
          <span id="infoT" ref={infoTRef}>
            خدمة التزلج ٢٤/٧
          </span>
        </div>

        {/* Progress Dashes */}
        <div id="dashes" className="dashes" ref={dashesRef} aria-hidden="true">
          <i className="on" />
          <i />
          <i />
          <i />
          <i />
        </div>

        {/* Residence Caption */}
        <div id="resi" className="resi" ref={resiRef}>
          إقامة فاخرة من ثلاث غرف نوم
        </div>

        {/* Golden-Hour Timeline */}
        <div id="tl" className="tl" ref={tlRef}>
          <div className="ln" />
          {[
            { pct: '0%', label: '16:00' },
            { pct: '33.3%', label: '17:30' },
            { pct: '66.7%', label: '19:00' },
            { pct: '100%', label: '20:30' },
          ].map((tk) => (
            <React.Fragment key={tk.label}>
              <div className="tk" style={{ left: tk.pct }} />
              <div className="tt" style={{ left: tk.pct }}>
                {tk.label}
              </div>
            </React.Fragment>
          ))}
          <div id="scrub" ref={scrubRef} style={{ left: '0%' }} />
          <div id="now" ref={nowRef} style={{ left: '0%' }}>
            16:00 · الساعة الذهبية
          </div>
        </div>

        {/* 9 Interactive Scene Tags */}
        {SCENE_TAGS.map((tag, i) => (
          <div
            key={tag.id}
            className="tag"
            ref={(el) => {
              tagRefs.current[i] = el;
            }}
          >
            <button
              type="button"
              onClick={() => {
                if (tag.productId) onOpenProductById(tag.productId);
              }}
              title="اضغط لاستعراض القطعة المستوحاة في المتجر"
            >
              {tag.label}
            </button>
            <i />
            <b />
          </div>
        ))}

        {/* Finale Overlay */}
        <div id="finale" ref={finaleRef}>
          <div className="fin">
            <div className="eyebrow fx">مستوى القمة</div>
            <h2 className="h1 fx">
              استيقظ فوق
              <br />
              السحاب.
            </h2>
            <p className="fx">
              ثمانية وأربعون طابقاً من الخشب والزجاج وضوء الجبال. اقتنِ قطع التصميم
              المعماري المستوحاة من البرج مباشرة لمنزلك.
            </p>
            <button type="button" className="pv fx" onClick={onOpenBooking}>
              احجز معاينة خاصة الآن
            </button>
          </div>
          <div className="fcta fx">
            <button
              type="button"
              className="solid"
              onClick={() => onJumpToShop(false)}
            >
              تسوّق متجر هالدين بيكس
            </button>
            <button
              type="button"
              className="ghost"
              onClick={() => scrollToTime(0)}
            >
              أعد رحلة المصعد
            </button>
          </div>
        </div>

        {/* Round Quick Floor Navigator Button */}
        <button
          type="button"
          className="round ld"
          ref={roundRef}
          aria-label="دليل الطوابق والمتجر"
          title="دليل الطوابق والمتجر"
          onClick={() => setFloorMenuOpen((v) => !v)}
        >
          <i />
          <i />
          <i />
        </button>

        {/* Floor Quick-Jump Popover */}
        {floorMenuOpen && (
          <div
            className="pointer-events-auto fixed bottom-24 left-6 z-40 w-72 border border-white/20 bg-[#18284d]/95 backdrop-blur-xl p-4 shadow-2xl text-right"
            role="dialog"
            aria-label="التنقل السريع بين الطوابق"
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
              <span className="font-ruqaa text-xl text-[#b9acd8]">دليل طوابق البرج</span>
              <button
                type="button"
                onClick={() => setFloorMenuOpen(false)}
                className="p-1 text-white/70 hover:text-white"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              {FLOOR_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => scrollToTime(ch.t)}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-white/10 transition-colors"
                >
                  <span className="font-medium text-white">{ch.label}</span>
                  <span className="text-xs text-[#b9acd8] tabular-nums">{ch.floor}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setFloorMenuOpen(false);
                  onJumpToShop(false);
                }}
                className="w-full mt-2 flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-bold bg-[#b9acd8] text-[#1f2f5c] hover:brightness-105 transition"
              >
                <ArrowDown className="w-4 h-4" />
                <span>الانتقال إلى المتجر الإلكتروني</span>
              </button>
            </div>
          </div>
        )}

        {/* Mobile / Full Menu Overlay */}
        {mobileMenuOpen && (
          <div className="pointer-events-auto fixed inset-0 z-50 bg-[#142244]/96 backdrop-blur-xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <span className="font-ruqaa text-3xl text-white">هالدين بيكس</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-white/80 hover:text-white"
                aria-label="إغلاق القائمة"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex flex-col gap-4 my-auto">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onJumpToShop(false);
                }}
                className="font-ruqaa text-3xl text-right text-[#b9acd8] hover:text-white transition"
              >
                المتجر الإلكتروني (بالجنيه المصري)
              </button>
              {FLOOR_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => scrollToTime(ch.t)}
                  className="flex items-center justify-between text-right py-1.5 text-lg text-white/90 hover:text-[#b9acd8] border-b border-white/10"
                >
                  <span>{ch.label}</span>
                  <span className="text-sm text-[#b9acd8]">{ch.floor}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/15">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCart();
                }}
                className="flex items-center justify-center gap-2 py-3 bg-[#b9acd8] text-[#1f2f5c] font-bold text-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>السلة ({cartCount})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenOrders();
                }}
                className="flex items-center justify-center gap-2 py-3 border border-white/40 text-white font-semibold text-sm"
              >
                <Compass className="w-4 h-4" />
                <span>طلباتي والمفضلة</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TALL SCROLL TRACK FOR THE 10-SECOND RIDE */}
      <div id="scroller" ref={scrollerRef} />
    </>
  );
};
