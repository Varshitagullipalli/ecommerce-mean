
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  AdminOrdersService,
  AdminOrder
} from '../../services/admin-orders.service';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-orders.component.html',
  styleUrl: './admin-orders.component.css'
})
export class AdminOrdersComponent implements OnInit {

  orders: AdminOrder[] = [];
  selectedOrder: AdminOrder | null = null;

  loading = false;
  detailsLoading = false;
  updatingOrderId: string | null = null;

  errorMessage = '';
  successMessage = '';

  search = '';
  selectedStatus = 'ALL';

  currentPage = 1;
  totalPages = 1;
  totalOrders = 0;
  limit = 12;

  statusOptions = [
    'ALL',
    'PLACED',
    'CONFIRMED',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED'
  ];

  editableStatuses = [
    'PLACED',
    'CONFIRMED',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED'
  ];

  statusChanges: Record<string, string> = {};

  constructor(
    private adminOrdersService: AdminOrdersService
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.adminOrdersService.getOrders(
      this.currentPage,
      this.limit,
      this.search.trim(),
      this.selectedStatus
    ).subscribe({
      next: (response) => {
        this.orders = response.orders;
        this.totalOrders = response.totalOrders;
        this.totalPages = Math.max(1, response.totalPages);

        this.statusChanges = {};

        this.orders.forEach(order => {
          this.statusChanges[order._id] = order.orderStatus;
        });

        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to load orders.';
      }
    });
  }

  searchOrders(): void {
    this.currentPage = 1;
    this.loadOrders();
  }

  filterOrders(): void {
    this.currentPage = 1;
    this.loadOrders();
  }

  clearSearch(): void {
    this.search = '';
    this.currentPage = 1;
    this.loadOrders();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
    this.loadOrders();
  }

  viewDetails(order: AdminOrder): void {
    this.detailsLoading = true;
    this.selectedOrder = null;

    this.adminOrdersService.getOrderById(order._id).subscribe({
      next: (response) => {
        this.selectedOrder = response.order;
        this.detailsLoading = false;
      },
      error: (error) => {
        this.detailsLoading = false;
        this.errorMessage =
          error.error?.message || 'Unable to load order details.';
      }
    });
  }

  closeDetails(): void {
    this.selectedOrder = null;
  }

  updateStatus(order: AdminOrder): void {
    const newStatus = this.statusChanges[order._id];

    if (!newStatus || newStatus === order.orderStatus) {
      return;
    }

    if (newStatus === 'CANCELLED') {
      this.errorMessage =
        'Cancellation is not enabled yet because stock restoration needs protection.';
      return;
    }

    this.updatingOrderId = order._id;
    this.errorMessage = '';
    this.successMessage = '';

    this.adminOrdersService.updateOrderStatus(
      order._id,
      newStatus
    ).subscribe({
      next: (response) => {
        this.successMessage = response.message;
        this.updatingOrderId = null;

        this.loadOrders();

        if (this.selectedOrder?._id === order._id) {
          this.selectedOrder = response.order;
        }
      },
      error: (error) => {
        this.updatingOrderId = null;
        this.errorMessage =
          error.error?.message || 'Unable to update order status.';

        this.statusChanges[order._id] = order.orderStatus;
      }
    });
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().replace(/_/g, '-');
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getItemCount(order: AdminOrder): number {
    return order.items.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }
}
