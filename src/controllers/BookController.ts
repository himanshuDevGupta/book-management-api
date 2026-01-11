import { Request, Response, NextFunction } from 'express';
import { BookService } from '../services/BookService';
import { CreateBookDTO, UpdateBookDTO } from '../types/Book';
import { AppError } from '../middleware/errorHandler';
import { parseCSV } from '../utils/csvParser';

export class BookController {
  private bookService: BookService;

  constructor(bookService: BookService) {
    this.bookService = bookService;
  }

  getAllBooks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      // Validate page and limit
      if (page < 1) {
        const error: AppError = new Error('Page must be greater than 0');
        error.statusCode = 400;
        throw error;
      }

      if (limit < 1 || limit > 100) {
        const error: AppError = new Error('Limit must be between 1 and 100');
        error.statusCode = 400;
        throw error;
      }

      const result = await this.bookService.getAllBooks(page, limit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  getBookById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const book = await this.bookService.getBookById(id);

      if (!book) {
        const error: AppError = new Error('Book not found');
        error.statusCode = 404;
        throw error;
      }

      res.json(book);
    } catch (error) {
      next(error);
    }
  };

  createBook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { title, author, publishedYear } = req.body;

      // Validation
      if (!title || typeof title !== 'string' || title.trim() === '') {
        const error: AppError = new Error('Title is required and must be a non-empty string');
        error.statusCode = 400;
        throw error;
      }

      if (!author || typeof author !== 'string' || author.trim() === '') {
        const error: AppError = new Error('Author is required and must be a non-empty string');
        error.statusCode = 400;
        throw error;
      }

      if (publishedYear === undefined || publishedYear === null) {
        const error: AppError = new Error('Published year is required');
        error.statusCode = 400;
        throw error;
      }

      const year = parseInt(publishedYear, 10);
      if (isNaN(year) || year < 0 || year > new Date().getFullYear() + 10) {
        const error: AppError = new Error(
          `Published year must be a valid number between 0 and ${new Date().getFullYear() + 10}`
        );
        error.statusCode = 400;
        throw error;
      }

      const bookData: CreateBookDTO = {
        title: title.trim(),
        author: author.trim(),
        publishedYear: year,
      };

      const newBook = await this.bookService.createBook(bookData);
      res.status(200).json({ message: 'Data save successfully', data: newBook });
    } catch (error) {
      next(error);
    }
  };

  updateBook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { title, author, publishedYear } = req.body;

      const updateData: UpdateBookDTO = {};

      if (title !== undefined) {
        if (typeof title !== 'string' || title.trim() === '') {
          const error: AppError = new Error('Title must be a non-empty string');
          error.statusCode = 400;
          throw error;
        }
        updateData.title = title.trim();
      }

      if (author !== undefined) {
        if (typeof author !== 'string' || author.trim() === '') {
          const error: AppError = new Error('Author must be a non-empty string');
          error.statusCode = 400;
          throw error;
        }
        updateData.author = author.trim();
      }

      if (publishedYear !== undefined) {
        const year = parseInt(publishedYear, 10);
        if (isNaN(year) || year < 0 || year > new Date().getFullYear() + 10) {
          const error: AppError = new Error(
            `Published year must be a valid number between 0 and ${new Date().getFullYear() + 10}`
          );
          error.statusCode = 400;
          throw error;
        }
        updateData.publishedYear = year;
      }

      const updatedBook = await this.bookService.updateBook(id, updateData);

      if (!updatedBook) {
        const error: AppError = new Error('Book not found');
        error.statusCode = 404;
        throw error;
      }

      res.json(updatedBook);
    } catch (error) {
      next(error);
    }
  };

  deleteBook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const deleted = await this.bookService.deleteBook(id);

      if (!deleted) {
        const error: AppError = new Error('Book not found');
        error.statusCode = 404;
        throw error;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  importBooks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.file) {
        const error: AppError = new Error('CSV file is required');
        error.statusCode = 400;
        throw error;
      }

      const csvContent = req.file.buffer.toString('utf-8');
      const { validRows, errors } = parseCSV(csvContent);

      if (validRows.length > 0) {
        await this.bookService.createBooks(validRows);
      }

      res.status(200).json({
        message: 'Data save successfully',
        added: validRows.length,
        errors: errors,
      });
    } catch (error) {
      next(error);
    }
  };
}
