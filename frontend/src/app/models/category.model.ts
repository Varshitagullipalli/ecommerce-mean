
export interface Category {
  _id: string;
  name: string;
  slug: string;
  parent: string | { _id: string } | null;
  mainCategory?: string | null;
  description?: string;
  image?: string;
  isActive?: boolean;
}

export interface CategoryNode extends Category {
  children: CategoryNode[];
}

export interface CategoryApiResponse {
  success: boolean;
  count: number;
  categories: Category[];
}
