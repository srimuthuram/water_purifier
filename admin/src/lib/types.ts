export interface Product {
  id: string;
  name: string;
  category: "Purifiers" | "Dispensers" | "Pumps" | "Filters" | "Spares";
  description: string;
  imageUrl: string;
  retailPrice: number;
  wholesalePrice: number;
  stock: number;
  active: boolean;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export type OrderStatus = "Pending" | "Confirmed" | "Dispatched" | "Delivered" | "Cancelled";

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  role: "Customer" | "Dealer";
  items: OrderItem[];
  total: number;
  address: string;
  paymentMethod: string;
  paymentStatus: "Pending" | "Paid" | "Failed";
  orderStatus: OrderStatus;
  createdAt: { toDate: () => Date } | Date;
}

export type DealerStatus = "Pending" | "Approved" | "Rejected";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: "Customer" | "Dealer" | "Admin";
  dealerStatus?: DealerStatus;
  address?: string;
  createdAt?: unknown;
}

export interface ServiceRequest {
  id: string;
  userId: string;
  customerName: string;
  phone: string;
  address: string;
  productName: string;
  issue: string;
  preferredDate: string;
  status: "Pending" | "Scheduled" | "Completed" | "Cancelled";
  createdAt: { toDate: () => Date } | Date;
}
