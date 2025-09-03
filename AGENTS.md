# Retail ERP System - Development Guide

## Project Overview
Enterprise-grade retail management ERP system built with Angular 18+ featuring:
- JWT-based authentication with mock services
- Store location management
- Employee assignment and management
- Comprehensive error handling
- Material Design UI components
- Scalable data models

## Architecture
- **Frontend**: Angular 18 with TypeScript
- **UI Library**: Angular Material
- **State Management**: RxJS reactive patterns
- **Authentication**: JWT mock implementation
- **Data Layer**: Mock services with enterprise patterns

## Development Commands
```bash
npm start           # Start development server
npm run build      # Build for production
npm run test       # Run unit tests
npm run lint       # Lint code
```

## Key Features Implemented

### Core Infrastructure ✅
- [x] Enterprise Angular project structure
- [x] Authentication service with JWT mock
- [x] HTTP interceptors for auth and error handling
- [x] Comprehensive error management system
- [x] Scalable data models

### Store Management ✅
- [x] Store listing with search and pagination
- [x] Store detail views
- [x] Store creation and editing forms
- [x] Employee assignment to stores
- [x] Responsive Material Design UI

### Data Models ✅
- User management with roles (Admin, Store Manager, Regional Manager, Employee)
- Store entities with addresses and operational hours
- Employee records with scheduling
- Hierarchical region management

### Security & Error Handling ✅
- JWT token management and refresh
- Role-based access control
- Graceful error handling with user-friendly messages
- Network error recovery

## Component Structure
```
src/app/
├── core/
│   ├── guards/          # Route guards for authentication
│   ├── interceptors/    # HTTP interceptors
│   ├── models/          # TypeScript interfaces and types
│   └── services/        # Business logic services
└── features/
    └── stores/          # Store management feature module
        ├── components/  # UI components
        └── services/    # Feature-specific services
```

## Usage Notes
1. Default login credentials: admin@erp.com / password123
2. The system uses mock data - no backend required
3. All forms include validation and error handling
4. UI is fully responsive for mobile and desktop
