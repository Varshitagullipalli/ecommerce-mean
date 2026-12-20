import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Cart, CartItem, CartResponse } from '../../models/cart.model';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit, OnDestroy {

  cart: Cart | null = null;
  totalItems = 0;
  subtotal = 0;

  loading = true;
  errorMessage = '';
  successMessage = '';

  private subscription = new Subscription();

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: '/cart' }
      });
      return;
    }

    this.loadCart();
  }

  loadCart(): void {
    this.loading = true;
    this.errorMessage = '';

    this.cartService.getCart().subscribe({
      next: (response) => {
        this.setCartData(response);
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load your cart.';
        this.loading = false;
      }
    });
  }

  private setCartData(response: CartResponse): void {
    this.cart = response.cart;
    this.totalItems = response.totalItems ??
      this.cart.items.reduce((total, item) => total + item.quantity, 0);

    this.subtotal = response.subtotal ??
      this.cart.items.reduce(
        (total, item) => total + this.getProductPrice(item.product) * item.quantity,
        0
      );
  }

  getProductPrice(product: Product): number {
    return product.sellingPrice ?? product.price ?? 0;
  }

  getProductImage(product: Product): string {
    const firstImage = product.images?.[0];

    if (typeof firstImage === 'string') {
      return firstImage;
    }

    return firstImage?.url || 'assets/images/product-placeholder.png';
  }

  increaseQuantity(item: CartItem): void {
    const stock = item.product.stock ?? 0;

    if (item.quantity >= stock) {
      this.errorMessage = 'You cannot add more than the available stock.';
      return;
    }

    this.updateQuantity(item, item.quantity + 1);
  }

  decreaseQuantity(item: CartItem): void {
    if (item.quantity > 1) {
      this.updateQuantity(item, item.quantity - 1);
    }
  }

  updateQuantity(item: CartItem, quantity: number): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.cartService.updateCartItem(
      item.product._id,
      { quantity }
    ).subscribe({
      next: (response) => {
        this.setCartData(response);
        this.successMessage = 'Cart updated successfully.';
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to update cart.';
      }
    });
  }

  removeItem(item: CartItem): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.cartService.removeCartItem(item.product._id).subscribe({
      next: (response) => {
        this.setCartData(response);
        this.successMessage = 'Product removed from cart.';
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to remove product.';
      }
    });
  }

  getItemTotal(item: CartItem): number {
    return this.getProductPrice(item.product) * item.quantity;
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}