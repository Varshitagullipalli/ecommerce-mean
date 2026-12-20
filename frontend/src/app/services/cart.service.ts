
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  CartResponse,
  AddToCartData,
  UpdateCartData
} from '../models/cart.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private readonly apiUrl = `${environment.apiUrl}/cart`;

  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable();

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

  getCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(this.apiUrl, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => this.updateCartCount(response))
    );
  }

  addToCart(data: AddToCartData): Observable<CartResponse> {
    return this.http.post<CartResponse>(
      `${this.apiUrl}/add`,
      data,
      { headers: this.getHeaders() }
    ).pipe(
      tap(response => this.updateCartCount(response))
    );
  }

  updateCartItem(
    productId: string,
    data: UpdateCartData
  ): Observable<CartResponse> {
    return this.http.put<CartResponse>(
      `${this.apiUrl}/update/${productId}`,
      data,
      { headers: this.getHeaders() }
    ).pipe(
      tap(response => this.updateCartCount(response))
    );
  }

  removeCartItem(productId: string): Observable<CartResponse> {
    return this.http.delete<CartResponse>(
      `${this.apiUrl}/remove/${productId}`,
      { headers: this.getHeaders() }
    ).pipe(
      tap(response => this.updateCartCount(response))
    );
  }

  clearCart(): Observable<CartResponse> {
    return this.http.delete<CartResponse>(
      `${this.apiUrl}/clear`,
      { headers: this.getHeaders() }
    ).pipe(
      tap(response => this.updateCartCount(response))
    );
  }

  private updateCartCount(response: CartResponse): void {
    const count = response.cart?.items?.reduce(
      (total, item) => total + item.quantity,
      0
    ) ?? 0;

    this.cartCountSubject.next(count);
  }
}
