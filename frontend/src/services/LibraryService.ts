import { Book, BookWithId, PagedBooksResponse } from '../types/Book';

export class LibraryService {
  private baseUrl = 'http://localhost:5208/api';
  
  private getHeaders() {
    return {
      'Content-Type': 'application/json',
      // 'X-Api-Token': this.apiKey
    };
  }
  
  async getBooks(search: string = '', page?: number, pageSize?: number): Promise<BookWithId[] | PagedBooksResponse> {
    try {
      let url = `${this.baseUrl}/books`;
      const params = new URLSearchParams();
      
      if (search) params.append('search', search);
      if (page !== undefined) params.append('page', page.toString());
      if (pageSize !== undefined) params.append('pageSize', pageSize.toString());
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await fetch(url, {
        headers: this.getHeaders()
      });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching books:', error);
      return this.getMockData(search, page, pageSize);
    }
  }
  
  async createBook(book: Omit<Book, 'isAvailable' | 'borrowedBy' | 'borrowedDate'>): Promise<BookWithId> {
    try {
      const response = await fetch(`${this.baseUrl}/books`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(book)
      });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error creating book:', error);
      throw error;
    }
  }
  
  async borrowBook(id: number, borrowerName: string): Promise<BookWithId> {
    try {
      const response = await fetch(`${this.baseUrl}/books/${id}/borrow`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ borrowerName })
      });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error borrowing book:', error);
      throw error;
    }
  }
  
  async returnBook(id: number): Promise<BookWithId> {
    try {
      const response = await fetch(`${this.baseUrl}/books/${id}/return`, {
        method: 'POST',
        headers: this.getHeaders()
      });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error returning book:', error);
      throw error;
    }
  }
  
  async deleteBook(id: number): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/books/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders()
      });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
    } catch (error) {
      console.error('Error deleting book:', error);
      throw error;
    }
  }
  
  private getMockData(search: string = '', page?: number, pageSize?: number): BookWithId[] | PagedBooksResponse {
    const mockBooks: BookWithId[] = [
      {
        id: 1,
        title: "The Two Towers",
        author: "J.R. Tolkien",
        isbn: "978-0132350884",
        publishedDate: "2008-08-01",
        owner: "Bilbo Baggins",
        isAvailable: true
      },
      {
        id: 2,
        title: "The Fellowship of the Ring",
        author: "J.R. Tolkien",
        isbn: "978-0201633610",
        publishedDate: "1994-10-31",
        owner: "Samwise Gamgee",
        isAvailable: false,
        borrowedBy: "Bob Wilson",
        borrowedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 3,
        title: "The Pragmatic Programmer",
        author: "David Thomas",
        isbn: "978-0201616224",
        publishedDate: "1999-10-30",
        owner: "Alice Johnson",
        isAvailable: true
      },
      {
        id: 4,
        title: "Refactoring",
        author: "Martin Fowler",
        isbn: "978-0201485677",
        publishedDate: "1999-07-08",
        owner: "Mike Brown",
        isAvailable: true
      },
      {
        id: 5,
        title: "Domain-Driven Design",
        author: "Eric Evans",
        isbn: "978-0321125217",
        publishedDate: "2003-08-30",
        owner: "Sarah Davis",
        isAvailable: false,
        borrowedBy: "Carol White",
        borrowedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
    
    let filteredBooks = mockBooks;
    if (search) {
      const searchLower = search.toLowerCase();
      filteredBooks = mockBooks.filter(book => 
        book.title?.toLowerCase().includes(searchLower) ||
        book.author?.toLowerCase().includes(searchLower) ||
        book.owner.toLowerCase().includes(searchLower) ||
        book.borrowedBy?.toLowerCase().includes(searchLower)
      );
    }
    
    if (page !== undefined && pageSize !== undefined) {
      const startIndex = (page - 1) * pageSize;
      const paginatedBooks = filteredBooks.slice(startIndex, startIndex + pageSize);
      
      return {
        books: paginatedBooks,
        totalCount: filteredBooks.length,
        page,
        pageSize,
        totalPages: Math.ceil(filteredBooks.length / pageSize)
      };
    }
    
    return filteredBooks;
  }
}