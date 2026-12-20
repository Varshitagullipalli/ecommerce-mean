
export interface ProductImage {
  url?: string;
  public_id?: string;
}

export interface ProductCategory {
  _id: string;
  name: string;
  slug: string;
  mainCategory?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  brand?: string;
  description?: string;
  price: number;
  sellingPrice?: number;
  discount?: number;
  images?: (string | ProductImage)[];
  stock?: number;
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  category?: ProductCategory;
  createdAt?: string;
}

export interface ProductApiResponse {
  success: boolean;
  count: number;
  totalProducts?: number;
  totalPages?: number;
  currentPage?: number;
  products: Product[];
}
