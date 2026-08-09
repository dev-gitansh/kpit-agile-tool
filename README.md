# Manage Pro - Agile Management Tool

Manage Pro is a full-stack project management application designed for agile teams. It provides a hierarchical structure for tracking work items, an intuitive Kanban board, and automated background reporting.

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher recommended)
- npm (Node Package Manager)

### Installation

1. Install backend dependencies:
```bash
cd backend
npm install
```

2. Install frontend dependencies:
```bash
cd frontend
npm install
```

### Database Configuration

Initialize the SQLite database by running the Prisma migration from the backend directory:
```bash
cd backend
npx prisma db push
```

### Running the Application

Start both the backend and frontend servers in separate terminal windows.

Backend Terminal:
```bash
cd backend
npm run dev
```

Frontend Terminal:
```bash
cd frontend
npm run dev
```

The application will be accessible at http://localhost:5173.

## Documentation Index

Detailed documentation for this project has been separated into the following files for clarity:

- [Project Overview and Architecture](docs/PROJECT_OVERVIEW.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Design Decisions and Tradeoffs](docs/DESIGN_DECISIONS.md)
- [Security Considerations](docs/SECURITY.md)
- [AI Usage](docs/AI_USAGE.md)
- [Future Improvements](docs/FUTURE_IMPROVEMENTS.md)
