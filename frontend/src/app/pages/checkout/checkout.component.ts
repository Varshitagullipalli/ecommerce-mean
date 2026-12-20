
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';

import { OrderService } from '../../services/order.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

import {
  CheckoutDetails,
  CheckoutItem,
  ShippingAddress,
  PlaceOrderData,
  Order
} from '../../models/order.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit {

  checkout: CheckoutDetails | null = null;
  shippingForm!: FormGroup;

  loading = true;
  placingOrder = false;
  errorMessage = '';
  successMessage = '';

  confirmedOrder: Order | null = null;

  constructor(
    private fb: FormBuilder,
    private orderService: OrderService,
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.createShippingForm();
    this.loadCheckoutDetails();
  }

  createShippingForm(): void {
    const user = this.authService.getUser();

    const address = user?.address || {};

    this.shippingForm = this.fb.group({
      name: [
        user?.name || '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(60)
        ]
      ],

      mobile: [
        user?.mobile || '',
        [
          Validators.required,
          Validators.pattern(/^[6-9]\d{9}$/)
        ]
      ],

      email: [
        user?.email || '',
        [
          Validators.required,
          Validators.email
        ]
      ],

      street: [
        address.street || '',
        Validators.required
      ],

      city: [
        address.city || '',
        Validators.required
      ],

      state: [
        address.state || '',
        Validators.required
      ],

      pinCode: [
        address.pinCode || '',
        [
          Validators.required,
          Validators.pattern(/^\d{6}$/)
        ]
      ],

      country: [
        address.country || 'India',
        Validators.required
      ]
    });
  }

  loadCheckoutDetails(): void {
    this.loading = true;
    this.errorMessage = '';

    this.orderService.getCheckoutDetails().subscribe({
      next: (response) => {
        this.checkout = response.checkout;
        this.loading = false;

        if (!this.checkout.items.length) {
          this.router.navigate(['/cart']);
        }
      },

      error: (error) => {
        this.loading = false;

        this.errorMessage =
          error.error?.message ||
          'Unable to load checkout details. Please try again.';

        if (error.status === 401) {
          this.authService.logout();
          this.router.navigate(['/login']);
        }
      }
    });
  }

  getProductImage(item: CheckoutItem): string {
    if (!item.image) {
      return '/images/placeholder.jpeg';
    }

    if (
      item.image.startsWith('http://') ||
      item.image.startsWith('https://')
    ) {
      return item.image;
    }

    return item.image.startsWith('/')
      ? item.image
      : `/${item.image}`;
  }

  get totalItems(): number {
    return this.checkout?.items.reduce(
      (total, item) => total + item.quantity,
      0
    ) || 0;
  }

  get subtotal(): number {
    return this.checkout?.subtotal || 0;
  }

  get shippingCharge(): number {
    return this.checkout?.shippingCharge || 0;
  }

  get totalAmount(): number {
    return this.checkout?.totalAmount || 0;
  }

  isInvalid(fieldName: string): boolean {
    const field = this.shippingForm.get(fieldName);

    return !!field &&
      field.invalid &&
      (field.dirty || field.touched);
  }

  placeOrder(): void {
    if (!this.checkout || this.placingOrder) {
      return;
    }

    if (this.shippingForm.invalid) {
      this.shippingForm.markAllAsTouched();
      return;
    }

    this.placingOrder = true;
    this.errorMessage = '';

    const shippingAddress: ShippingAddress =
      this.shippingForm.getRawValue();

    const orderData: PlaceOrderData = {
      shippingAddress,
      paymentMethod: 'COD'
    };

    this.orderService.placeOrder(orderData).subscribe({
      next: (response) => {
        this.confirmedOrder = response.order;
        this.successMessage = response.message;
        this.placingOrder = false;

        this.cartService.getCart().subscribe({
          error: () => {}
        });
      },

      error: (error) => {
        this.placingOrder = false;

        this.errorMessage =
          error.error?.message ||
          'Unable to place your order. Please try again.';
      }
    });
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  viewMyOrders(): void {
    this.router.navigate(['/my-orders']);
  }
}
