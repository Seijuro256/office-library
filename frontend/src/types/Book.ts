export interface Book {
  title?: string;
  author?: string;
  isbn?: string;
  publishedDate: string;
  owner: string;
  isAvailable: boolean;
  borrowedBy?: string;
  borrowedDate?: string;
}

export interface BookWithId extends Book {
  id: number;
}

export interface PagedBooksResponse {
  books: BookWithId[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}