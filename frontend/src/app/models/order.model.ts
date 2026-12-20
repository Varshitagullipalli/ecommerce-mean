
export interface ShippingAddress {
  name: string;
  mobile: string;
  email: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
}

export interface CheckoutItem {
  product: string;
  name: string;
  image: string;
  quantity: number;
  price: number;
  sellingPrice: number;
}

export interface CheckoutCustomer {
  name: string;
  email: string;
  mobile: string;
  address: {
    street?: string;
    city?: string;
    state?: string;
    pinCode?: string;
    country?: string;
  };
}

export interface CheckoutDetails {
  items: CheckoutItem[];
  subtotal: number;
  shippingCharge: number;
  totalAmount: number;
  customer: CheckoutCustomer;
}

export interface CheckoutResponse {
  success: boolean;
  checkout: CheckoutDetails;
}

export interface PlaceOrderData {
  shippingAddress: ShippingAddress;
  paymentMethod: 'COD';
}

export interface Order {
  _id: string;
  orderId: string;
  user: string;
  items: CheckoutItem[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  discount: number;
  totalAmount: number;
  paymentMethod: 'COD' | 'ONLINE';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
  orderStatus:
    | 'PLACED'
    | 'CONFIRMED'
    | 'PROCESSING'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'CANCELLED';
  createdAt: string;
  updatedAt: string;
}

export interface PlaceOrderResponse {
  success: boolean;
  message: string;
  order: Order;
}

export interface MyOrdersResponse {
  success: boolean;
  count: number;
  orders: Order[];
}

export interface SingleOrderResponse {
  success: boolean;
  order: Order;
}
