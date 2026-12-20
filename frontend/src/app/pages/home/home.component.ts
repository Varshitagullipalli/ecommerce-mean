
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Category, CategoryNode } from '../../models/category.model';
import { Product } from '../../models/product.model';

import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {

  categories: CategoryNode[] = [];
  featuredProducts: Product[] = [];
  bestSellerProducts: Product[] = [];

  categoriesLoading = true;
  featuredLoading = true;
  bestSellersLoading = true;

  categoryError = '';
  featuredError = '';
  bestSellerError = '';

  constructor(
    private categoryService: CategoryService,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadFeaturedProducts();
    this.loadBestSellers();
  }

  private loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        if (response.success) {
          this.categories = this.buildCategoryTree(response.categories);
        }
        this.categoriesLoading = false;
      },
      error: (error) => {
        console.error('Category loading error:', error);
        this.categoryError = 'Categories could not be loaded.';
        this.categoriesLoading = false;
      }
    });
  }

  private buildCategoryTree(categories: Category[]): CategoryNode[] {
    const nodes: CategoryNode[] = categories
      .filter(category => category.isActive !== false)
      .map(category => ({
        ...category,
        children: []
      }));

    const categoryMap = new Map<string, CategoryNode>();

    nodes.forEach(node => categoryMap.set(node._id, node));

    const roots: CategoryNode[] = [];

    nodes.forEach(node => {
      const parentId =
        typeof node.parent === 'string'
          ? node.parent
          : node.parent?._id;

      if (parentId && categoryMap.has(parentId)) {
        categoryMap.get(parentId)!.children.push(node);
      } else {
        roots.push(node);
      }
    });

    return roots;
  }

  private loadFeaturedProducts(): void {
    this.productService.getFeaturedProducts().subscribe({
      next: (response) => {
        this.featuredProducts = response.products || [];
        this.featuredLoading = false;
      },
      error: (error) => {
        console.error('Featured products error:', error);
        this.featuredError = 'Featured products could not be loaded.';
        this.featuredLoading = false;
      }
    });
  }

  private loadBestSellers(): void {
    this.productService.getBestSellerProducts().subscribe({
      next: (response) => {
        this.bestSellerProducts = response.products || [];
        this.bestSellersLoading = false;
      },
      error: (error) => {
        console.error('Best sellers error:', error);
        this.bestSellerError = 'Best sellers could not be loaded.';
        this.bestSellersLoading = false;
      }
    });
  }
  getCategoryImage(category: CategoryNode): string {
    const categoryImages: { [key: string]: string } = {
        fashion: '/images/categories/fashion.jpeg',
        technology: '/images/categories/technology.jpeg',
        kitchen: '/images/categories/kitchen.jpeg',
        furniture: '/images/categories/furniture.jpeg'
    };

    return categoryImages[category.slug.toLowerCase()]
        || 'https://placehold.co/600x750/f4f1eb/333333?text=Category';
  }
  getProductImage(product: Product): string {
    const firstImage = product.images?.[0];

    if (typeof firstImage === 'string') {
      return firstImage;
    }

    if (firstImage?.url) {
      return firstImage.url;
    }

    return 'https://placehold.co/600x750/f4f1eb/333333?text=Product';
  }

  getProductPrice(product: Product): number {
    return product.sellingPrice ?? product.price;
  }

  getDiscount(product: Product): number {
    if (product.discount && product.discount > 0) {
      return product.discount;
    }

    if (product.sellingPrice && product.price > product.sellingPrice) {
      return Math.round(
        ((product.price - product.sellingPrice) / product.price) * 100
      );
    }

    return 0;
  }

  trackProduct(index: number, product: Product): string {
    return product._id;
  }

  trackCategory(index: number, category: CategoryNode): string {
    return category._id;
  }
}
