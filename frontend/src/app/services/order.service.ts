
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

import {
  CheckoutResponse,
  PlaceOrderData,
  PlaceOrderResponse,
  MyOrdersResponse,
  SingleOrderResponse
} from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private readonly apiUrl = `${environment.apiUrl}/orders`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getCheckoutDetails(): Observable<CheckoutResponse> {
    return this.http.get<CheckoutResponse>(
      `${this.apiUrl}/checkout`,
      {
        headers: this.getHeaders()
      }
    );
  }

  placeOrder(data: PlaceOrderData): Observable<PlaceOrderResponse> {
    return this.http.post<PlaceOrderResponse>(
      this.apiUrl,
      data,
      {
        headers: this.getHeaders()
      }
    );
  }

  getMyOrders(): Observable<MyOrdersResponse> {
    return this.http.get<MyOrdersResponse>(
      `${this.apiUrl}/my-orders`,
      {
        headers: this.getHeaders()
      }
    );
  }

  getOrderById(id: string): Observable<SingleOrderResponse> {
    return this.http.get<SingleOrderResponse>(
      `${this.apiUrl}/${id}`,
      {
        headers: this.getHeaders()
      }
    );
  }
}
