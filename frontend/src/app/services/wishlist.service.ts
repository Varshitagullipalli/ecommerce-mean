
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface WishlistResponse {
  success: boolean;
  message?: string;
  wishlist: {
    _id?: string;
    products: any[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class WishlistService {

  private apiUrl = `${environment.apiUrl}/wishlist`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('nova_token') || '';

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getWishlist(): Observable<WishlistResponse> {
    return this.http.get<WishlistResponse>(
      this.apiUrl,
      { headers: this.getHeaders() }
    );
  }

  addToWishlist(productId: string): Observable<WishlistResponse> {
    return this.http.post<WishlistResponse>(
      this.apiUrl,
      { productId },
      { headers: this.getHeaders() }
    );
  }

  removeFromWishlist(productId: string): Observable<WishlistResponse> {
    return this.http.delete<WishlistResponse>(
      `${this.apiUrl}/${productId}`,
      { headers: this.getHeaders() }
    );
  }

  clearWishlist(): Observable<WishlistResponse> {
    return this.http.delete<WishlistResponse>(
      `${this.apiUrl}/clear`,
      { headers: this.getHeaders() }
    );
  }
}