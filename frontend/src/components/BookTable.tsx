import React from 'react';
import { BookOpen, Trash2 } from 'lucide-react';
import { BookWithId } from '../types/Book';

interface BookTableProps {
  books: BookWithId[];
  onBorrow: (book: BookWithId) => void;
  onReturn: (book: BookWithId) => void;
  onDelete: (book: BookWithId) => void;
}

export const BookTable: React.FC<BookTableProps> = ({ books, onBorrow, onReturn, onDelete }) => {
  const getAvailabilityStatus = (book: BookWithId) => {
    if (book.isAvailable) {
      return (
        <div className="flex items-center">
          <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
          <span className="text-green-700 text-sm">Available</span>
        </div>
      );
    } else {
      return (
        <div className="flex flex-col">
          <div className="flex items-center">
            <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
            <span className="text-red-700 text-sm">Borrowed</span>
          </div>
          <span className="text-xs text-gray-500 ml-4">by {book.borrowedBy}</span>
        </div>
      );
    }
  };
  
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Book
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Owner
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Availability
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {books.map((book) => (
            <tr key={book.id} className="hover:bg-gray-50">
              <td className="px-6 py-4">
                <div className="flex items-center">
                  <BookOpen className="w-5 h-5 text-gray-400 mr-3" />
                  <div>
                    <div className="text-sm font-medium text-gray-900">{book.title || 'Untitled'}</div>
                    {book.author && (
                      <div className="text-sm text-gray-500">by {book.author}</div>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">{book.owner}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getAvailabilityStatus(book)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex justify-end space-x-2">
                  {book.isAvailable ? (
                    <button
                      onClick={() => onBorrow(book)}
                      className="text-blue-600 hover:text-blue-900 px-3 py-1 border border-blue-600 rounded hover:bg-blue-50 text-xs"
                    >
                      Borrow
                    </button>
                  ) : (
                    <button
                      onClick={() => onReturn(book)}
                      className="text-green-600 hover:text-green-900 px-3 py-1 border border-green-600 rounded hover:bg-green-50 text-xs"
                    >
                      Return
                    </button>
                  )}
                  <button
                    onClick={() => onDelete(book)}
                    className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded"
                    title="Delete book"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {books.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No books found</p>
        </div>
      )}
    </div>
  );
};