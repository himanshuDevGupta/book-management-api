export interface Book {
  id: string;
  title: string;
  author: string;
  publishedYear: number;
}

export interface CreateBookDTO {
  title: string;
  author: string;
  publishedYear: number;
}

export interface UpdateBookDTO {
  title?: string;
  author?: string;
  publishedYear?: number;
}

export interface ImportResult {
  added: number;
  errors: Array<{
    row: number;
    message: string;
  }>;
}

export interface PaginatedBooksResult {
  books: Book[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
