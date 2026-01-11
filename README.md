# Book Management REST API

A RESTful API for managing books, built with Node.js, TypeScript, and Express. This API provides CRUD operations for books and supports bulk import via CSV files.

## Features

- ✅ Full CRUD operations (Create, Read, Update, Delete) for books
- ✅ Bulk import books from CSV files with validation
- ✅ TypeScript for type safety
- ✅ Morgan logging middleware
- ✅ Centralized error handling
- ✅ Unit tests with Jest
- ✅ Environment variable configuration
- ✅ Service-based architecture (MVC pattern)

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/books` | Get list of all books |
| GET | `/books/:id` | Get details of a specific book |
| POST | `/books` | Add a new book |
| PUT | `/books/:id` | Update an existing book |
| DELETE | `/books/:id` | Delete a book |
| POST | `/books/import` | Import books from CSV file |

## Book Schema

```typescript
{
  id: string;           // UUID (auto-generated)
  title: string;        // Required
  author: string;       // Required
  publishedYear: number; // Required (must be a valid year)
}
```

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MongoDB (v4.4 or higher) - Make sure MongoDB is installed and running

## Installation

1. Clone the repository:
```bash
git clone https://github.com/himanshuDevGupta/book-management-api.git
cd book-management-api
```

2. Install dependencies:
```bash
npm install
```

3. Make sure MongoDB is running on your system:
   - If using local MongoDB: Start MongoDB service (usually runs on `mongodb://localhost:27017`)
   - If using MongoDB Atlas: Get your connection string from Atlas dashboard

4. Create a `.env` file:
```bash
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/book-management
```


## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

## Testing

Run the test suite:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Run tests with coverage:
```bash
npm run test:coverage
```

## API Usage Examples

### Create a Book
```bash
POST /books
Content-Type: application/json

{
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "publishedYear": 1925
}
```

### Get All Books
```bash
GET /books
```

### Get a Book by ID
```bash
GET /books/{book-id}
```

### Update a Book
```bash
PUT /books/{book-id}
Content-Type: application/json

{
  "title": "Updated Title",
  "publishedYear": 2024
}
```

### Delete a Book
```bash
DELETE /books/{book-id}
```

### Import Books from CSV
```bash
POST /books/import
Content-Type: multipart/form-data

file: [CSV file]
```

**CSV Format:**
```csv
title,author,publishedYear
The Great Gatsby,F. Scott Fitzgerald,1925
1984,George Orwell,1949
To Kill a Mockingbird,Harper Lee,1960
```

The import endpoint returns:
```json
{
  "added": 3,
  "errors": [
    {
      "row": 5,
      "message": "Published year must be a valid number"
    }
  ]
}
```

## Project Structure

```
book-management-api/
├── src/
│   ├── config/           # Configuration (database connection)
│   ├── controllers/      # Request handlers
│   ├── models/           # Mongoose models
│   ├── services/         # Business logic
│   ├── routes/           # Route definitions
│   ├── middleware/       # Express middleware
│   ├── types/            # TypeScript interfaces
│   ├── utils/            # Utility functions (CSV parser)
│   ├── __tests__/        # Test files
│   └── index.ts          # Application entry point
├── dist/                 # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
├── nodemon.json
└── README.md
```

## Technologies Used

- **Node.js** - Runtime environment
- **TypeScript** - Programming language
- **Express** - Web framework
- **Morgan** - HTTP request logger
- **Multer** - File upload handling
- **Mongoose** - MongoDB object modeling
- **MongoDB** - NoSQL database
- **Jest** - Testing framework
- **UUID** - UUID generation

## Error Handling

The API uses centralized error handling middleware. All errors are returned in the following format:

```json
{
  "error": {
    "message": "Error description",
    "statusCode": 400
  }
}
```

## Database

- The API uses MongoDB for data persistence.
- The database connection is configured via the `MONGODB_URI` environment variable.
- Default database name: `book-management`
- All data is persisted and will remain after server restarts.

## Notes

- CSV parsing is implemented manually (no third-party CSV validation libraries).
- The API validates all input data and returns descriptive error messages.
- Make sure MongoDB is running before starting the server.
 

## Author

Himanshu Gupta
