
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css'
})
export class ProductDetailsComponent implements OnInit {

  product: Product | null = null;

  loading = true;
  errorMessage = '';

  selectedImage = '';
  quantity = 1;

  addingToCart = false;
  cartMessage = '';
  cartError = '';

  isWishlisted = false;
  wishlistLoading = false;
  wishlistMessage = '';
  wishlistError = '';

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private wishlistService: WishlistService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');

      if (slug) {
        this.loadProduct(slug);
      } else {
        this.errorMessage = 'Product not found.';
        this.loading = false;
      }
    });
  }

  loadProduct(slug: string): void {
    this.loading = true;
    this.errorMessage = '';
    this.product = null;
    this.selectedImage = '';
    this.quantity = 1;
    this.isWishlisted = false;

    this.productService.getProductBySlug(slug).subscribe({
      next: (response) => {
        this.product = response.product;

        this.checkWishlistStatus();

        if (this.product.images?.length) {
          this.selectedImage = this.getImageUrl(
            this.product.images[0]
          );
        }

        this.loading = false;
      },
      error: (error) => {
        console.error('Product details loading failed:', error);
        this.errorMessage = 'Unable to load this product.';
        this.loading = false;
      }
    });
  }

  getImageUrl(image: string | { url?: string }): string {
    if (typeof image === 'string') {
      return image;
    }

    return image.url || '/images/product-placeholder.jpeg';
  }

  selectImage(image: string | { url?: string }): void {
    this.selectedImage = this.getImageUrl(image);
  }

  getProductPrice(): number {
    if (!this.product) {
      return 0;
    }

    return this.product.sellingPrice ?? this.product.price;
  }

  getDiscount(): number {
    if (!this.product) {
      return 0;
    }

    if (this.product.discount && this.product.discount > 0) {
      return this.product.discount;
    }

    if (
      this.product.sellingPrice !== undefined &&
      this.product.price > this.product.sellingPrice
    ) {
      return Math.round(
        ((this.product.price - this.product.sellingPrice) /
          this.product.price) * 100
      );
    }

    return 0;
  }

  increaseQuantity(): void {
    if (this.product && this.quantity < (this.product.stock ?? 0)) {
      this.quantity++;
    }
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  get isOutOfStock(): boolean {
    return !this.product || (this.product.stock ?? 0) <= 0;
  }

  addToCart(): void {
    if (!this.product || this.isOutOfStock || this.addingToCart) {
      return;
    }

    this.cartMessage = '';
    this.cartError = '';

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }

    this.addingToCart = true;

    this.cartService.addToCart({
      productId: this.product._id,
      quantity: this.quantity
    }).subscribe({
      next: (response) => {
        this.addingToCart = false;
        this.cartMessage = response.message ||
          'Product added to your cart successfully.';
      },
      error: (error) => {
        console.error('Add to cart failed:', error);
        this.addingToCart = false;
        this.cartError = error.error?.message ||
          'Unable to add this product to your cart.';
      }
    });
  }

  checkWishlistStatus(): void {
    if (!this.product || !this.authService.isLoggedIn()) {
      this.isWishlisted = false;
      return;
    }

    this.wishlistService.getWishlist().subscribe({
      next: (response) => {
        const products = response.wishlist?.products || [];

        this.isWishlisted = products.some(
          (item: any) => item._id === this.product?._id
        );
      },
      error: (error) => {
        console.error('Wishlist loading failed:', error);
      }
    });
  }

  toggleWishlist(): void {
    if (!this.product || this.wishlistLoading) {
      return;
    }

    this.wishlistMessage = '';
    this.wishlistError = '';

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }

    this.wishlistLoading = true;

    const request = this.isWishlisted
      ? this.wishlistService.removeFromWishlist(this.product._id)
      : this.wishlistService.addToWishlist(this.product._id);

    request.subscribe({
      next: (response) => {
        this.isWishlisted = !this.isWishlisted;
        this.wishlistLoading = false;
        this.wishlistMessage = response.message ||
          'Wishlist updated successfully.';
      },
      error: (error) => {
        console.error('Wishlist update failed:', error);
        this.wishlistLoading = false;
        this.wishlistError = error.error?.message ||
          'Unable to update wishlist.';
      }
    });
  }

  buyNow(): void {
    if (!this.product || this.isOutOfStock) {
      return;
    }

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }

    this.addToCart();
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}
