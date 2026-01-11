import { Router } from 'express';
import multer from 'multer';
import { BookController } from '../controllers/BookController';
import { BookService } from '../services/BookService';

const router = Router();
const bookService = new BookService();
const bookController = new BookController(bookService);

// Configure multer for memory storage (to handle CSV files)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  },
});

router.get('/', bookController.getAllBooks);
router.get('/:id', bookController.getBookById);
router.post('/', bookController.createBook);
router.put('/:id', bookController.updateBook);
router.delete('/:id', bookController.deleteBook);
  router.post('/import', upload.single('file'), bookController.importBooks);

export default router;
