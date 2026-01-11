import { v4 as uuidv4 } from 'uuid';
import { Book, CreateBookDTO, UpdateBookDTO, PaginatedBooksResult } from '../types/Book';
import { BookModel } from '../models/Book';

export class BookService {
  async getAllBooks(page: number = 1, limit: number = 10): Promise<PaginatedBooksResult> {
    const skip = (page - 1) * limit;

    // Aggregate pipeline for pagination and sorting
    const pipeline = [
      // Sort by id in ascending order (ASC)
      { $sort: { id: 1 as const } },
      // Add pagination using facet to get both data and total count
      {
        $facet: {
          books: [
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                id: 1,
                title: 1,
                author: 1,
                publishedYear: 1,
                _id: 0,
              },
            },
          ],
          total: [{ $count: 'count' }],
        },
      },
    ];

    const result = await BookModel.aggregate(pipeline);
    const books = result[0].books;
    const total = result[0].total[0]?.count || 0;
    const totalPages = Math.ceil(total / limit);

    return {
      books: books.map((book: any) => ({
        id: book.id,
        title: book.title,
        author: book.author,
        publishedYear: book.publishedYear,
      })),
      total,
      page,
      limit,
      totalPages,
    };
  }

  async getBookById(id: string): Promise<Book | null> {
    const book = await BookModel.findOne({ id }).lean();
    if (!book) {
      return null;
    }
    return {
      id: book.id,
      title: book.title,
      author: book.author,
      publishedYear: book.publishedYear,
    };
  }

  async createBook(bookData: CreateBookDTO): Promise<Book> {
    const newBook = new BookModel({
      id: uuidv4(),
      ...bookData,
    });
    const savedBook = await newBook.save();
    return {
      id: savedBook.id,
      title: savedBook.title,
      author: savedBook.author,
      publishedYear: savedBook.publishedYear,
    };
  }

  async updateBook(id: string, bookData: UpdateBookDTO): Promise<Book | null> {
    const book = await BookModel.findOneAndUpdate(
      { id },
      { $set: bookData },
      { new: true, runValidators: true }
    ).lean();

    if (!book) {
      return null;
    }

    return {
      id: book.id,
      title: book.title,
      author: book.author,
      publishedYear: book.publishedYear,
    };
  }

  async deleteBook(id: string): Promise<boolean> {
    const result = await BookModel.deleteOne({ id });
    return result.deletedCount > 0;
  }

  async createBooks(booksData: CreateBookDTO[]): Promise<Book[]> {
    const booksToInsert = booksData.map(bookData => ({
      id: uuidv4(),
      ...bookData,
    }));

    const insertedBooks = await BookModel.insertMany(booksToInsert);
    return insertedBooks.map(book => ({
      id: book.id,
      title: book.title,
      author: book.author,
      publishedYear: book.publishedYear,
    }));
  }
}
