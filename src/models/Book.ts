import mongoose, { Document, Schema } from 'mongoose';
import { Book } from '../types/Book';

export interface BookDocument extends Book, Document {}

const BookSchema = new Schema<BookDocument>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },
    publishedYear: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const BookModel = mongoose.model<BookDocument>('Book', BookSchema);
