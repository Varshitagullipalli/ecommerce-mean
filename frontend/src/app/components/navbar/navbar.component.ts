import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

import {
  Category,
  CategoryNode
} from '../../models/category.model';

import { CategoryService } from '../../services/category.service';
import { AuthService, AuthUser } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit, OnDestroy {

  categories: CategoryNode[] = [];
  loading = true;
  errorMessage = '';
  activeMenuSlug = '';

  currentUser: AuthUser | null = null;
  accountMenuOpen = false;

  cartCount = 0;

  private authSubscription?: Subscription;
  private cartSubscription?: Subscription;

  constructor(
    private categoryService: CategoryService,
    private authService: AuthService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();

    this.authSubscription = this.authService.currentUser$.subscribe(
      user => {
        this.currentUser = user;
        this.accountMenuOpen = false;

        if (user) {
          this.cartService.getCart().subscribe({
            error: error => {
              console.error('Unable to load cart count:', error);
            }
          });
        } else {
          this.cartCount = 0;
        }
      }
    );

    this.cartSubscription = this.cartService.cartCount$.subscribe(
      count => {
        this.cartCount = count;
      }
    );
  }

  ngOnDestroy(): void {
    this.authSubscription?.unsubscribe();
    this.cartSubscription?.unsubscribe();
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        if (response.success && Array.isArray(response.categories)) {
          this.categories = this.buildCategoryTree(response.categories);
        }

        this.loading = false;
      },
      error: (error) => {
        console.error('Unable to load categories:', error);
        this.errorMessage = 'Unable to load categories. Please try again.';
        this.loading = false;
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

    nodes.forEach(node => {
      categoryMap.set(node._id, node);
    });

    const rootCategories: CategoryNode[] = [];

    nodes.forEach(node => {
      const parentId = this.getParentId(node.parent);

      if (parentId && categoryMap.has(parentId)) {
        categoryMap.get(parentId)!.children.push(node);
      } else {
        rootCategories.push(node);
      }
    });

    return rootCategories;
  }

  private getParentId(
    parent: Category['parent']
  ): string | null {
    if (!parent) {
      return null;
    }

    if (typeof parent === 'string') {
      return parent;
    }

    return parent._id || null;
  }

  toggleAccountMenu(): void {
    this.accountMenuOpen = !this.accountMenuOpen;
  }

  logout(): void {
    this.authService.logout();
    this.accountMenuOpen = false;
    this.router.navigate(['/']);
  }

  toggleMenu(slug: string): void {
    this.activeMenuSlug =
      this.activeMenuSlug === slug ? '' : slug;
  }

  closeMenu(): void {
    this.activeMenuSlug = '';
  }
}