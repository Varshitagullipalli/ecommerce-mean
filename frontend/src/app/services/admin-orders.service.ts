
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

export interface AdminOrderItem {
  product?: string;
  name: string;
  image?: string;
  quantity: number;
  price: number;
  sellingPrice: number;
}

export interface AdminOrder {
  _id: string;
  orderId: string;
  user?: {
    _id?: string;
    name?: string;
    email?: string;
    mobile?: string;
  };
  items: AdminOrderItem[];
  shippingAddress: {
    name: string;
    mobile: string;
    email?: string;
    street: string;
    city: string;
    state: string;
    pinCode: string;
    country?: string;
  };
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

export interface AdminOrdersResponse {
  success: boolean;
  count: number;
  totalOrders: number;
  totalPages: number;
  currentPage: number;
  orders: AdminOrder[];
}

export interface AdminOrderDetailsResponse {
  success: boolean;
  order: AdminOrder;
}

export interface UpdateOrderStatusResponse {
  success: boolean;
  message: string;
  order: AdminOrder;
}

@Injectable({
  providedIn: 'root'
})
export class AdminOrdersService {

  private apiUrl = `${environment.apiUrl}/admin/orders`;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('nova_token') || '';

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getOrders(
    page: number = 1,
    limit: number = 12,
    search: string = '',
    status: string = 'ALL'
  ): Observable<AdminOrdersResponse> {

    let params = new HttpParams()
      .set('page', page)
      .set('limit', limit)
      .set('search', search)
      .set('status', status);

    return this.http.get<AdminOrdersResponse>(
      this.apiUrl,
      {
        headers: this.getHeaders(),
        params
      }
    );
  }

  getOrderById(id: string): Observable<AdminOrderDetailsResponse> {
    return this.http.get<AdminOrderDetailsResponse>(
      `${this.apiUrl}/${id}`,
      {
        headers: this.getHeaders()
      }
    );
  }

  updateOrderStatus(
    id: string,
    orderStatus: string
  ): Observable<UpdateOrderStatusResponse> {

    return this.http.patch<UpdateOrderStatusResponse>(
      `${this.apiUrl}/${id}/status`,
      { orderStatus },
      {
        headers: this.getHeaders()
      }
    );
  }
}
