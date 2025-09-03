import React, { useState } from 'react';
import { BookWithId } from '../types/Book';

interface BorrowModalProps {
  isOpen: boolean;
  book?: BookWithId;
  onClose: () => void;
  onSubmit: (borrowerName: string) => void;
}

export const BorrowModal: React.FC<BorrowModalProps> = ({ isOpen, book, onClose, onSubmit }) => {
  const [borrowerName, setBorrowerName] = useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (borrowerName.trim()) {
      onSubmit(borrowerName.trim());
      setBorrowerName('');
      onClose();
    }
  };
  
  if (!isOpen || !book) return null;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h2 className="text-lg font-semibold mb-4">Borrow Book</h2>
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium">{book.title}</h3>
          {book.author && <p className="text-sm text-gray-600">by {book.author}</p>}
          <p className="text-sm text-gray-600">Owner: {book.owner}</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Name
            </label>
            <input
              type="text"
              value={borrowerName}
              onChange={(e) => setBorrowerName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="Enter your name"
              required
            />
          </div>
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Borrow Book
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};