# Pizza Palace Management System

## Overview

Pizza Palace is a comprehensive restaurant management system built for pizza restaurants. The application provides a complete solution for managing menu items, customer relationships, orders, deliveries, and business analytics. It features a modern web interface with a dashboard-style layout, allowing restaurant staff to efficiently handle all aspects of their operations from a single platform.

The system is designed to handle the specific needs of pizza restaurants, including pizza customization with multiple sizes and ingredients, drink management, customer tracking, order fulfillment, delivery coordination, and promotional campaigns.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui component library built on Radix UI primitives for accessibility and consistency
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **Forms**: React Hook Form with Zod validation for robust form handling
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API development
- **Language**: TypeScript for type safety across the entire stack
- **API Design**: RESTful endpoints with consistent error handling and response formatting
- **Request Processing**: Express middleware for JSON parsing, CORS handling, and request logging
- **Error Handling**: Centralized error handling with proper HTTP status codes and error messages

### Data Storage Solutions
- **Database**: PostgreSQL configured through Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL for cloud-native data storage
- **Schema Management**: Drizzle Kit for database migrations and schema evolution
- **Data Modeling**: Strongly typed schema definitions with proper relationships between entities

### Database Schema Design
The system uses a comprehensive relational schema including:
- **Pizzas**: Menu items with categories, ingredients, multiple sizes, and pricing
- **Drinks**: Beverage catalog with types, packaging, and availability
- **Customers**: Customer profiles with contact information and addresses
- **Orders**: Complete order tracking with items, totals, status, and delivery information
- **Delivery Staff**: Personnel management for delivery operations
- **Promotions**: Marketing campaigns and special offers
- **Users**: Authentication and user management system

### Authentication and Authorization
- Session-based authentication system with PostgreSQL session storage
- User management with role-based access control for restaurant staff
- Secure session handling with connect-pg-simple for session persistence

### UI/UX Design System
- **Component Library**: Comprehensive set of reusable UI components following design system principles
- **Theming**: CSS custom properties for consistent branding and dark/light mode support
- **Responsive Design**: Mobile-first approach with breakpoint-based layouts
- **Accessibility**: ARIA-compliant components with keyboard navigation support
- **Icons**: Lucide React for consistent iconography throughout the application

### Development Environment
- **Hot Module Replacement**: Vite development server with instant updates
- **Type Checking**: TypeScript strict mode for compile-time error detection
- **Code Organization**: Modular architecture with clear separation of concerns
- **Path Aliases**: Absolute imports for cleaner code organization

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting for production data storage
- **Drizzle ORM**: TypeScript-first ORM for database operations and migrations
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### UI and Styling Libraries
- **Radix UI**: Headless UI components for accessibility and functionality
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for consistent visual elements
- **Class Variance Authority**: Dynamic className generation for component variants

### Development and Build Tools
- **Vite**: Build tool and development server with optimized bundling
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration
- **TypeScript**: Static type checking and modern JavaScript features

### Form and Validation
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: Schema validation for runtime type checking and form validation
- **Hookform Resolvers**: Integration between React Hook Form and Zod

### State Management and Data Fetching
- **TanStack Query**: Server state management with caching and synchronization
- **React Router**: Client-side routing for single-page application navigation

### Date and Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **clsx**: Conditional className utility for dynamic styling
- **nanoid**: Unique ID generation for client-side operations

### Development Experience
- **Replit Integration**: Development environment optimizations for Replit platform
- **Runtime Error Overlay**: Enhanced error reporting during development
- **Cartographer**: Development tooling for better debugging experience