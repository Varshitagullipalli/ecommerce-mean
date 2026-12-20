
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface AdminDashboardResponse {
  success: boolean;
  stats: {
    totalProducts: number;
    totalCategories: number;
    totalOrders: number;
    totalCustomers: number;
    totalSales: number;
  };
  recentOrders: {
    _id: string;
    orderId: string;
    totalAmount: number;
    orderStatus: string;
    createdAt: string;
    user?: {
      name: string;
      email: string;
    };
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = `${environment.apiUrl}/admin`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getDashboardStats(): Observable<AdminDashboardResponse> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.authService.getToken()}`
    });

    return this.http.get<AdminDashboardResponse>(
      `${this.apiUrl}/dashboard`,
      { headers }
    );
  }
}
