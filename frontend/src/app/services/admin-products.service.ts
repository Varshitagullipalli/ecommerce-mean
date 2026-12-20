
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface AdminProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  brand: string;
  category: string | {
    _id: string;
    name: string;
  };
  price: number;
  discount: number;
  stock: number;
  images: string[];
  isActive: boolean;
  rating?: number;
  numReviews?: number;
  sizes?: string[];
  colors?: string[];
  isFeatured?: boolean;
  isBestSeller?: boolean;
  reviewCount?: number;
}

export interface AdminProductsResponse {
  success: boolean;
  count: number;
  totalProducts: number;
  totalPages: number;
  currentPage: number;
  products: AdminProduct[];
}

@Injectable({
  providedIn: 'root'
})
export class AdminProductsService {
  private apiUrl = `${environment.apiUrl}/admin/products`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.getToken()}`
    });
  }

  getProducts(page = 1, limit = 12, search = ''): Observable<AdminProductsResponse> {
    let params = new HttpParams()
      .set('page', page)
      .set('limit', limit);

    if (search.trim()) {
      params = params.set('search', search.trim());
    }

    return this.http.get<AdminProductsResponse>(
      this.apiUrl,
      {
        headers: this.getHeaders(),
        params
      }
    );
  }
  getCategories(): Observable<{
    success: boolean;
    categories: AdminCategory[];
  }> {
    return this.http.get<{
      success: boolean;
      categories: AdminCategory[];
    }>(
      `${environment.apiUrl}/categories`,
      { headers: this.getHeaders() }
    );
  }

  createProduct(
    data: AdminProductPayload
  ): Observable<AdminProductActionResponse> {
    return this.http.post<AdminProductActionResponse>(
      this.apiUrl,
      data,
      { headers: this.getHeaders() }
    );
  }

  updateProduct(
    id: string,
    data: Partial<AdminProductPayload>
  ): Observable<AdminProductActionResponse> {
    return this.http.put<AdminProductActionResponse>(
      `${this.apiUrl}/${id}`,
      data,
      { headers: this.getHeaders() }
    );
  }

  deleteProduct(
    id: string
  ): Observable<AdminProductActionResponse> {
    return this.http.delete<AdminProductActionResponse>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

}

export interface AdminCategory {
  _id: string;
  name: string;
  slug: string;
  mainCategory: string;
  department: string | null;
  parent: string | null;
  level: number;
  description: string;
  image: string;
  isActive: boolean;
}

export interface AdminProductPayload {
  name: string;
  brand: string;
  description: string;
  images: string[];
  category: string;
  price: number;
  discount: number;
  stock: number;
  sizes: string[];
  colors: string[];
  isActive: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
}

export interface AdminProductActionResponse {
  success: boolean;
  message: string;
  product?: AdminProduct;
}
