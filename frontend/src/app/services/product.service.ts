
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Product, ProductApiResponse } from '../models/product.model';

export interface ProductQueryParams {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  rating?: number;
  inStock?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface ProductDetailsApiResponse {
  success: boolean;
  product: Product;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private readonly apiUrl = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) {}

  // Featured products
  getFeaturedProducts(): Observable<ProductApiResponse> {
    return this.http.get<ProductApiResponse>(
      `${this.apiUrl}/featured`
    );
  }

  // Best-selling products
  getBestSellerProducts(): Observable<ProductApiResponse> {
    return this.http.get<ProductApiResponse>(
      `${this.apiUrl}/best-sellers`
    );
  }

  // All products with filters, sorting and pagination
  getProducts(
    filters: ProductQueryParams = {}
  ): Observable<ProductApiResponse> {

    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });

    return this.http.get<ProductApiResponse>(
      this.apiUrl,
      { params }
    );
  }

  // Individual product details using product slug
  getProductBySlug(
    slug: string
  ): Observable<ProductDetailsApiResponse> {

    return this.http.get<ProductDetailsApiResponse>(
      `${this.apiUrl}/${slug}`
    );
  }
}
