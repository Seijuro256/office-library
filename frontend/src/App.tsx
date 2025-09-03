import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';

// Import components
import { SearchBar } from './components/SearchBar';
import { BookTable } from './components/BookTable';
import { Pagination } from './components/Pagination';
import { AddBookModal } from './components/AddBookModal';
import { BorrowModal } from './components/BorrowModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';

// Import services and types
import { LibraryService } from './services/LibraryService';
import { BookWithId, Book } from './types/Book';

const App: React.FC = () => {
  const [books, setBooks] = useState<BookWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState<BookWithId | undefined>();
  const [bookToDelete, setBookToDelete] = useState<BookWithId | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const libraryService = new LibraryService();
  const pageSize = 2; // ← Small page size to see pagination working
  
  // Load books with debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadBooks();
    }, 300);
    
    return () => clearTimeout(timeoutId);
  }, [searchTerm, currentPage]);
  
  const loadBooks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await libraryService.getBooks(searchTerm, currentPage, pageSize);
      
      if (Array.isArray(result)) {
        // Non-paginated response (fallback)
        setBooks(result);
        setTotalCount(result.length);
        setTotalPages(1);
      } else {
        // Paginated response
        setBooks(result.books);
        setTotalCount(result.totalCount);
        setTotalPages(result.totalPages);
      }
    } catch (error) {
      console.error('Error loading books:', error);
      setError('Failed to load books. Using sample data.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddBook = async (bookData: Omit<Book, 'isAvailable' | 'borrowedBy' | 'borrowedDate'>) => {
    try {
      await libraryService.createBook(bookData);
      await loadBooks(); // Refresh the list
      setError(null);
    } catch (error) {
      console.error('Error adding book:', error);
      setError('Failed to add book. Please try again.');
    }
  };
  
  const handleBorrowBook = (book: BookWithId) => {
    setSelectedBook(book);
    setShowBorrowModal(true);
  };
  
  const handleConfirmBorrow = async (borrowerName: string) => {
    if (!selectedBook) return;
    
    try {
      await libraryService.borrowBook(selectedBook.id, borrowerName);
      await loadBooks(); // Refresh the list
      setError(null);
    } catch (error) {
      console.error('Error borrowing book:', error);
      setError('Failed to borrow book. Please try again.');
    }
  };
  
  const handleReturnBook = async (book: BookWithId) => {
    try {
      await libraryService.returnBook(book.id);
      await loadBooks(); // Refresh the list
      setError(null);
    } catch (error) {
      console.error('Error returning book:', error);
      setError('Failed to return book. Please try again.');
    }
  };
  
  // Show delete confirmation modal instead of using confirm()
  const handleDeleteBook = (book: BookWithId) => {
    setBookToDelete(book);
    setShowDeleteModal(true);
  };
  
  // Confirm delete action
  const handleConfirmDelete = async () => {
    if (!bookToDelete) return;
    
    try {
      setIsDeleting(true);
      await libraryService.deleteBook(bookToDelete.id);
      await loadBooks(); // Refresh the list
      setError(null);
      setShowDeleteModal(false);
      setBookToDelete(undefined);
    } catch (error) {
      console.error('Error deleting book:', error);
      setError('Failed to delete book. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };
  
  // Cancel delete action
  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setBookToDelete(undefined);
  };
  
  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1); // Reset to first page when searching
  };
  
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Library</h1>
          <p className="text-gray-600">Manage and share books with your colleagues</p>
        </div>
        
        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800 text-sm">{error}</p>
          </div>
        )}
        
        {/* Search Row with Pagination Info */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4 mb-6">
          <div className="flex-1 min-w-0">
            <SearchBar searchTerm={searchTerm} onSearchChange={handleSearchChange} />
          </div>
          
          {/* pagination info in top-right */}
          {!loading && (
            <div className="text-sm text-gray-600 whitespace-nowrap bg-gray-50 px-3 py-2 rounded-lg border flex-shrink-0">
              {currentPage} of {totalPages}
            </div>
          )}
        </div>
        
        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Loading books...</p>
          </div>
        )}
        
        {/* Books Table */}
        {!loading && (
          <>
            <BookTable 
              books={books}
              onBorrow={handleBorrowBook}
              onReturn={handleReturnBook}
              onDelete={handleDeleteBook}
            />
            
            {/* Add Book Button - positioned under table */}
            <div className="flex justify-end mt-4 mb-4">
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-blue-600 text-white px-4 py-3 rounded-lg shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all duration-200 flex items-center space-x-2"
                title="Add Book"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">Add Book</span>
              </button>
            </div>
            
            {/* Bottom pagination with navigation arrows */}
            <Pagination 
              currentPage={currentPage}
              totalPages={totalPages}
              totalCount={totalCount}
              onPageChange={handlePageChange}
            />
          </>
        )}
        
        {/* Modals */}
        <AddBookModal 
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddBook}
        />
        
        <BorrowModal 
          isOpen={showBorrowModal}
          book={selectedBook}
          onClose={() => {
            setShowBorrowModal(false);
            setSelectedBook(undefined);
          }}
          onSubmit={handleConfirmBorrow}
        />
        
        <DeleteConfirmModal
          isOpen={showDeleteModal}
          itemName={bookToDelete?.title}
          itemType="book"
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          isLoading={isDeleting}
        />
      </div>
    </div>
  );
};

export default App;