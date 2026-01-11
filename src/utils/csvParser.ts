import { CreateBookDTO } from '../types/Book';

export interface CSVRowError {
  row: number;
  message: string;
}

export function parseCSV(csvContent: string): {
  validRows: CreateBookDTO[];
  errors: CSVRowError[];
} {
  const lines = csvContent.split('\n').filter(line => line.trim() !== '');
  const validRows: CreateBookDTO[] = [];
  const errors: CSVRowError[] = [];

  // Skip header row (first line)
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const row = i + 1; // +1 because we start from index 1 (after header)
    const columns = parseCSVLine(line);

    if (columns.length !== 3) {
      errors.push({
        row,
        message: `Expected 3 columns (title, author, publishedYear), got ${columns.length}`,
      });
      continue;
    }

    const [title, author, publishedYearStr] = columns;

    // Validate title
    if (!title || title.trim() === '') {
      errors.push({
        row,
        message: 'Title is required and cannot be empty',
      });
      continue;
    }

    // Validate author
    if (!author || author.trim() === '') {
      errors.push({
        row,
        message: 'Author is required and cannot be empty',
      });
      continue;
    }

    // Validate publishedYear
    const publishedYear = parseInt(publishedYearStr.trim(), 10);
    if (isNaN(publishedYear)) {
      errors.push({
        row,
        message: `Published year must be a valid number, got: ${publishedYearStr}`,
      });
      continue;
    }

    if (publishedYear < 0 || publishedYear > new Date().getFullYear() + 10) {
      errors.push({
        row,
        message: `Published year must be a valid year (0-${new Date().getFullYear() + 10}), got: ${publishedYear}`,
      });
      continue;
    }

    validRows.push({
      title: title.trim(),
      author: author.trim(),
      publishedYear,
    });
  }

  return { validRows, errors };
}

function parseCSVLine(line: string): string[] {
  const columns: string[] = [];
  let currentColumn = '';
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        // Escaped quote
        currentColumn += '"';
        i++; // Skip next quote
      } else {
        // Toggle quote state
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      // End of column
      columns.push(currentColumn);
      currentColumn = '';
    } else {
      currentColumn += char;
    }
  }

  // Add the last column
  columns.push(currentColumn);

  return columns;
}
