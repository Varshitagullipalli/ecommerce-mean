
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  AdminProductsService,
  AdminProduct,
  AdminCategory,
  AdminProductPayload
} from '../../services/admin-products.service';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-products.component.html',
  styleUrl: './admin-products.component.css'
})
export class AdminProductsComponent implements OnInit {
  products: AdminProduct[] = [];
  categories: AdminCategory[] = [];
  leafCategories: AdminCategory[] = [];

  loading = true;
  categoriesLoading = true;
  saving = false;

  errorMessage = '';
  categoryError = '';
  successMessage = '';
  formError = '';

  searchTerm = '';
  currentPage = 1;
  totalPages = 1;
  totalProducts = 0;

  showForm = false;
  editingProductId: string | null = null;

  productForm = {
    name: '',
    brand: '',
    description: '',
    category: '',
    price: 0,
    discount: 0,
    stock: 0,
    imagesText: '',
    sizesText: '',
    colorsText: '',
    isActive: true,
    isFeatured: false,
    isBestSeller: false
  };

  constructor(
    private adminProductsService: AdminProductsService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  loadProducts(page = 1): void {
    this.loading = true;
    this.errorMessage = '';

    this.adminProductsService
      .getProducts(page, 12, this.searchTerm)
      .subscribe({
        next: (response) => {
          this.products = response.products;
          this.currentPage = response.currentPage;
          this.totalPages = response.totalPages;
          this.totalProducts = response.totalProducts;
          this.loading = false;
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message || 'Unable to load products.';
          this.loading = false;
        }
      });
  }

  loadCategories(): void {
    this.categoriesLoading = true;
    this.categoryError = '';

    this.adminProductsService.getCategories().subscribe({
      next: (response) => {
        this.categories = response.categories;

        this.leafCategories = this.categories.filter(category =>
          !this.categories.some(
            child => child.parent === category._id
          )
        );

        this.categoriesLoading = false;
      },
      error: (error) => {
        this.categoryError =
          error.error?.message || 'Unable to load categories.';
        this.categoriesLoading = false;
      }
    });
  }

  openAddForm(): void {
    this.editingProductId = null;
    this.resetForm();
    this.showForm = true;
    this.formError = '';
    this.successMessage = '';
  }

  editProduct(product: AdminProduct): void {
    this.editingProductId = product._id;

    this.productForm = {
      name: product.name,
      brand: product.brand,
      description: product.description,
      category: typeof product.category === 'object'
        ? product.category._id
        : product.category,
      price: product.price,
      discount: product.discount || 0,
      stock: product.stock,
      imagesText: product.images?.join(', ') || '',
      sizesText: product.sizes?.join(', ') || '',
      colorsText: product.colors?.join(', ') || '',
      isActive: product.isActive,
      isFeatured: product.isFeatured ?? false,
      isBestSeller: product.isBestSeller ?? false
    };

    this.showForm = true;
    this.formError = '';
    this.successMessage = '';
  }

  resetForm(): void {
    this.productForm = {
      name: '',
      brand: '',
      description: '',
      category: '',
      price: 0,
      discount: 0,
      stock: 0,
      imagesText: '',
      sizesText: '',
      colorsText: '',
      isActive: true,
      isFeatured: false,
      isBestSeller: false
    };
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingProductId = null;
    this.formError = '';
  }

  private toArray(value: string): string[] {
    return value
      .split(',')
      .map(item => item.trim())
      .filter(item => item.length > 0);
  }

  saveProduct(): void {
    this.formError = '';
    this.successMessage = '';

    // Required field validation
    if (
      !this.productForm.name.trim() ||
      !this.productForm.brand.trim() ||
      !this.productForm.description.trim() ||
      !this.productForm.category
    ) {
      this.formError =
        'Please enter Product Name, Brand, Description and select a Category.';
      return;
    }

    // Price validation
    if (
      !Number.isFinite(Number(this.productForm.price)) ||
      Number(this.productForm.price) <= 0
    ) {
      this.formError = 'Please enter a valid price greater than zero.';
      return;
    }

    // Discount validation
    if (
      !Number.isFinite(Number(this.productForm.discount)) ||
      Number(this.productForm.discount) < 0 ||
      Number(this.productForm.discount) > 100
    ) {
      this.formError = 'Discount must be between 0 and 100.';
      return;
    }

    // Stock validation
    if (
      !Number.isInteger(Number(this.productForm.stock)) ||
      Number(this.productForm.stock) < 0
    ) {
      this.formError = 'Stock must be a whole number of zero or more.';
      return;
    }

    const payload: AdminProductPayload = {
      name: this.productForm.name.trim(),
      brand: this.productForm.brand.trim(),
      description: this.productForm.description.trim(),
      category: this.productForm.category,
      price: Number(this.productForm.price),
      discount: Number(this.productForm.discount),
      stock: Number(this.productForm.stock),
      images: this.toArray(this.productForm.imagesText),
      sizes: this.toArray(this.productForm.sizesText),
      colors: this.toArray(this.productForm.colorsText),
      isActive: this.productForm.isActive,
      isFeatured: this.productForm.isFeatured,
      isBestSeller: this.productForm.isBestSeller
    };

    this.saving = true;

    const request = this.editingProductId
      ? this.adminProductsService.updateProduct(
          this.editingProductId,
          payload
        )
      : this.adminProductsService.createProduct(payload);

    request.subscribe({
      next: (response) => {
        this.saving = false;
        this.showForm = false;
        this.successMessage = response.message;
        this.editingProductId = null;
        this.resetForm();
        this.loadProducts(this.currentPage);
      },
      error: (error) => {
        this.saving = false;
        this.formError =
          error.error?.message || 'Unable to save product. Please try again.';
      }
    });
  }

  deleteProduct(product: AdminProduct): void {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${product.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.adminProductsService.deleteProduct(product._id).subscribe({
      next: (response) => {
        this.successMessage = response.message;
        this.loadProducts(this.currentPage);
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to deactivate product.';
      }
    });
  }

  searchProducts(): void {
    this.loadProducts(1);
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.loadProducts(page);
  }

  getCategoryName(product: AdminProduct): string {
    return typeof product.category === 'object'
      ? product.category.name
      : product.category;
  }

  getProductImage(product: AdminProduct): string {
    return product.images?.length
      ? product.images[0]
      : 'images/placeholder.jpeg';
  }
}
