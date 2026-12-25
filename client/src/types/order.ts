export interface CustomerOrderItem {
  variantId: string;
  productName: string;
  flavour: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  items: CustomerOrderItem[];
  totalAmount: number;
  currency: string;
  paymentStatus?: string;
  orderStatus?: string;
  detailsHref?: string;
}

export type OrderHistoryLoadStatus =
  | "idle"
  | "loading"
  | "ready"
  | "unavailable"
  | "error";
