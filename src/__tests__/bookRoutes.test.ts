import request from 'supertest';
import app from '../app';
import { BookService } from '../services/BookService';

describe('Book API Endpoints', () => {
  beforeEach(() => {
    // Reset the in-memory storage before each test
    // Note: In a real scenario, you'd want to reset the service instance
    // For now, we'll work with the existing instance
  });

  describe('POST /books', () => {
    it('should create a new book', async () => {
      const bookData = {
        title: 'Test Book',
        author: 'Test Author',
        publishedYear: 2023,
      };

      const response = await request(app)
        .post('/books')
        .send(bookData)
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toBe('Data save successfully');
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.title).toBe(bookData.title);
      expect(response.body.data.author).toBe(bookData.author);
      expect(response.body.data.publishedYear).toBe(bookData.publishedYear);
      expect(typeof response.body.data.id).toBe('string');
    });

    it('should return 400 if title is missing', async () => {
      const bookData = {
        author: 'Test Author',
        publishedYear: 2023,
      };

      const response = await request(app)
        .post('/books')
        .send(bookData)
        .expect(400);

      expect(response.body.error).toBeDefined();
      expect(response.body.error.message).toContain('Title');
    });

    it('should return 400 if author is missing', async () => {
      const bookData = {
        title: 'Test Book',
        publishedYear: 2023,
      };

      const response = await request(app)
        .post('/books')
        .send(bookData)
        .expect(400);

      expect(response.body.error).toBeDefined();
      expect(response.body.error.message).toContain('Author');
    });

    it('should return 400 if publishedYear is invalid', async () => {
      const bookData = {
        title: 'Test Book',
        author: 'Test Author',
        publishedYear: 'invalid',
      };

      const response = await request(app)
        .post('/books')
        .send(bookData)
        .expect(400);

      expect(response.body.error).toBeDefined();
    });
  });

  describe('GET /books', () => {
    it('should get all books', async () => {
      // First, create a book
      const bookData = {
        title: 'Test Book',
        author: 'Test Author',
        publishedYear: 2023,
      };

      await request(app).post('/books').send(bookData);

      // Then get all books
      const response = await request(app)
        .get('/books')
        .expect(200);

      expect(response.body).toHaveProperty('books');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('page');
      expect(response.body).toHaveProperty('limit');
      expect(response.body).toHaveProperty('totalPages');
      expect(Array.isArray(response.body.books)).toBe(true);
      expect(response.body.books.length).toBeGreaterThan(0);
    });
  });

  describe('GET /books/:id', () => {
    it('should get a book by id', async () => {
      // First, create a book
      const bookData = {
        title: 'Test Book',
        author: 'Test Author',
        publishedYear: 2023,
      };

      const createResponse = await request(app)
        .post('/books')
        .send(bookData)
        .expect(200);

      const bookId = createResponse.body.data.id;

      // Then get the book by id
      const response = await request(app)
        .get(`/books/${bookId}`)
        .expect(200);

      expect(response.body.id).toBe(bookId);
      expect(response.body.title).toBe(bookData.title);
    });

    it('should return 404 if book not found', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .get(`/books/${fakeId}`)
        .expect(404);

      expect(response.body.error).toBeDefined();
      expect(response.body.error.message).toBe('Book not found');
    });
  });

  describe('PUT /books/:id', () => {
    it('should update a book', async () => {
      // First, create a book
      const bookData = {
        title: 'Test Book',
        author: 'Test Author',
        publishedYear: 2023,
      };

      const createResponse = await request(app)
        .post('/books')
        .send(bookData)
        .expect(200);

      const bookId = createResponse.body.data.id;

      // Then update the book
      const updateData = {
        title: 'Updated Book',
        publishedYear: 2024,
      };

      const response = await request(app)
        .put(`/books/${bookId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.id).toBe(bookId);
      expect(response.body.title).toBe(updateData.title);
      expect(response.body.publishedYear).toBe(updateData.publishedYear);
      expect(response.body.author).toBe(bookData.author); // Should remain unchanged
    });

    it('should return 404 if book not found', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const updateData = {
        title: 'Updated Book',
      };

      const response = await request(app)
        .put(`/books/${fakeId}`)
        .send(updateData)
        .expect(404);

      expect(response.body.error).toBeDefined();
      expect(response.body.error.message).toBe('Book not found');
    });
  });

  describe('DELETE /books/:id', () => {
    it('should delete a book', async () => {
      // First, create a book
      const bookData = {
        title: 'Test Book',
        author: 'Test Author',
        publishedYear: 2023,
      };

      const createResponse = await request(app)
        .post('/books')
        .send(bookData)
        .expect(200);

      const bookId = createResponse.body.data.id;

      // Then delete the book
      await request(app)
        .delete(`/books/${bookId}`)
        .expect(204);

      // Verify it's deleted
      await request(app)
        .get(`/books/${bookId}`)
        .expect(404);
    });

    it('should return 404 if book not found', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .delete(`/books/${fakeId}`)
        .expect(404);

      expect(response.body.error).toBeDefined();
      expect(response.body.error.message).toBe('Book not found');
    });
  });
});
