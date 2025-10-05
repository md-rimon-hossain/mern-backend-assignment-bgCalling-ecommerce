export interface IUser {
  _id?: string;
  name: string;
  email: string;
  password: string;
  role: "admin" | "vendor" | "customer";
  avatar?: string;
  phone?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICategory {
  _id?: string;
  name: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IProduct {
  _id?: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  category: string;
  vendor: string;
  images: string[];
  stock: number;
  sku: string;
  specifications?: Record<string, string | number | boolean>;
  tags: string[];
  isActive: boolean;
  averageRating: number;
  totalReviews: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICartItem {
  product: string;
  quantity: number;
  price: number;
}

export interface ICart {
  _id?: string;
  user: string;
  items: ICartItem[];
  totalAmount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IOrderItem {
  product: string;
  quantity: number;
  price: number;
  vendor: string;
}

export interface IOrder {
  _id?: string;
  orderNumber: string;
  customer: string;
  items: IOrderItem[];
  totalAmount: number;
  status:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  payment?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IReview {
  _id?: string;
  product: string;
  customer: string;
  rating: number;
  comment?: string;
  images?: string[];
  isApproved: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IPayment {
  _id?: string;
  order: string;
  customer: string;
  amount: number;
  paymentMethod:
    | "card"
    | "bank_transfer"
    | "digital_wallet"
    | "cash_on_delivery";
  status: "pending" | "completed" | "failed" | "refunded";
  transactionId?: string;
  paymentDetails?: Record<string, string | number>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface INotification {
  _id?: string;
  recipient: string;
  title: string;
  message: string;
  type: "order" | "payment" | "product" | "general";
  isRead: boolean;
  data?: Record<string, string | number | boolean>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface IAuthResponse {
  user: Omit<IUser, "password">;
  accessToken: string;
  refreshToken: string;
}

export type UserRole = "admin" | "vendor" | "customer";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";
  
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
