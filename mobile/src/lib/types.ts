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

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  role: string;
  items: OrderItem[];
  total: number;
  address: string;
  paymentMethod: string;
  paymentStatus: "Pending" | "Paid" | "Failed";
  orderStatus: string;
  createdAt: Date;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: "Customer" | "Dealer" | "Admin";
  dealerStatus?: "Pending" | "Approved" | "Rejected";
  businessName?: string;
  address?: string;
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
  status: string;
  createdAt: Date;
}
