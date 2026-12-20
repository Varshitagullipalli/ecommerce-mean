
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css'
})
export class WishlistComponent implements OnInit {

  products: any[] = [];
  loading = true;
  errorMessage = '';
  removingProductId = '';

  constructor(private wishlistService: WishlistService) {}

  ngOnInit(): void {
    this.loadWishlist();
  }

  loadWishlist(): void {
    this.loading = true;
    this.errorMessage = '';

    this.wishlistService.getWishlist().subscribe({
      next: (response) => {
        this.products = response.wishlist?.products || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Wishlist loading error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load your wishlist.';
        this.loading = false;
      }
    });
  }

  removeProduct(productId: string): void {
    this.removingProductId = productId;

    this.wishlistService.removeFromWishlist(productId).subscribe({
      next: (response) => {
        this.products = response.wishlist?.products || [];
        this.removingProductId = '';
      },
      error: (error) => {
        console.error('Remove wishlist error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to remove this product.';
        this.removingProductId = '';
      }
    });
  }

  getProductImage(product: any): string {
    return product.images?.[0] || 'assets/placeholder.png';
  }

}
