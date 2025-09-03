# Office Library - Book Lending System

A complete full-stack web application for managing and sharing books among office colleagues.

## 🎯 Project Overview

This project demonstrates:
- **API Analysis** - Extended incomplete API with missing functionality
- **Full-Stack Development** - React frontend + C# backend
- **Professional UI** - Clean, responsive design matching specifications
- **Production Patterns** - Error handling, validation, confirmation flows

## 🏗️ Architecture

office-library/
├── README.md                    # Project overview
├── frontend/
│   ├── public/
│   │   └── index.html          # With Tailwind CDN
│   ├── src/
│   │   ├── components/
│   │   │   ├── SearchBar.tsx
│   │   │   ├── BookTable.tsx
│   │   │   ├── Pagination.tsx
│   │   │   ├── AddBookModal.tsx
│   │   │   ├── BorrowModal.tsx
│   │   │   └── DeleteConfirmModal.tsx
│   │   ├── services/
│   │   │   └── LibraryService.ts
│   │   ├── types/
│   │   │   └── Book.ts
│   │   ├── App.tsx             # Final clean version
│   │   ├── index.tsx
│   │   └── index.css
│   ├── package.json
│   └── .gitignore
└── backend/
    └── LibraryAPI/
        ├── Controllers/
        ├── Program.cs              # Complete API implementation
        ├── LibraryAPI.csproj
        └── .gitignore

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- .NET 8.0 SDK (optional - frontend works standalone)

### Frontend Setup
```bash
cd frontend
npm install
npm start

# Application available at: http://localhost:3000

cd backend/LibraryAPI
dotnet run

# API available at: http://localhost:5208/swagger

