
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import {
  Product,
  ProductApiResponse
} from '../../models/product.model';

import {
  ProductService,
  ProductQueryParams
} from '../../services/product.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css'
})
export class ProductListComponent implements OnInit {

  products: Product[] = [];

  loading = false;
  errorMessage = '';

  search = '';
  category = '';

  minPrice: number | null = null;
  maxPrice: number | null = null;

  selectedSort = 'newest';

  currentPage = 1;
  totalPages = 1;
  totalProducts = 0;

  readonly limit = 12;

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      this.category = params.get('category') || '';
      this.search = params.get('search') || '';

      this.currentPage = 1;
      this.loadProducts();
    });
  }

  loadProducts(): void {

    this.loading = true;
    this.errorMessage = '';

    const filters: ProductQueryParams = {
      page: this.currentPage,
      limit: this.limit,
      sort: this.selectedSort
    };

    if (this.category) {
      filters.category = this.category;
    }

    if (this.search.trim()) {
      filters.search = this.search.trim();
    }

    if (this.minPrice !== null && this.minPrice >= 0) {
      filters.minPrice = this.minPrice;
    }

    if (this.maxPrice !== null && this.maxPrice >= 0) {
      filters.maxPrice = this.maxPrice;
    }

    this.productService.getProducts(filters).subscribe({
      next: (response: ProductApiResponse) => {
        this.products = response.products || [];
        this.totalProducts = response.totalProducts || 0;
        this.totalPages = response.totalPages || 1;
        this.currentPage = response.currentPage || 1;
        this.loading = false;
      },
      error: (error) => {
        console.error('Product loading failed:', error);

        this.products = [];
        this.totalProducts = 0;
        this.totalPages = 1;
        this.errorMessage = 'Unable to load products. Please try again.';
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadProducts();
  }

  changeSort(): void {
    this.currentPage = 1;
    this.loadProducts();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
    this.loadProducts();

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  clearFilters(): void {
    this.minPrice = null;
    this.maxPrice = null;
    this.selectedSort = 'newest';
    this.currentPage = 1;
    this.loadProducts();
  }

  getProductImage(product: Product): string {
    const firstImage = product.images?.[0];

    if (typeof firstImage === 'string') {
      return firstImage;
    }

    if (firstImage?.url) {
      return firstImage.url;
    }

    return '/images/product-placeholder.jpeg';
  }

  getProductPrice(product: Product): number {
    return product.sellingPrice ?? product.price;
  }

  getDiscount(product: Product): number {
    if (product.discount && product.discount > 0) {
      return product.discount;
    }

    if (
      product.price > 0 &&
      product.sellingPrice !== undefined &&
      product.sellingPrice < product.price
    ) {
      return Math.round(
        ((product.price - product.sellingPrice) / product.price) * 100
      );
    }

    return 0;
  }

  openProduct(product: Product): void {
    this.router.navigate(['/products', product.slug]);
  }

  trackByProduct(index: number, product: Product): string {
    return product._id;
  }
}
