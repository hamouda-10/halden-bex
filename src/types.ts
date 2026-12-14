import { PaymentMethodId, Product, ProductVariant } from './data/products';

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface HydratedCartItem {
  product: Product;
  variant: ProductVariant;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  paymentMethod: PaymentMethodId;
  paymentMethodLabel: string;
  paymentReference?: string;
  installmentMonths?: number;
  items: {
    productId: string;
    name: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
    image: string;
  }[];
  subtotal: number;
  discount: number;
  shipping: number;
  paymentFee: number;
  total: number;
  eta: string;
  status: 'قيد التجهيز' | 'بانتظار تأكيد الدفع' | 'تم التأكيد';
}

export interface ViewingBooking {
  id: string;
  name: string;
  phone: string;
  unitType: string;
  date: string;
  timeSlot: string;
  createdAt: string;
}
