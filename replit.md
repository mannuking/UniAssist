# UniAssist - Student Assistant Chatbot

## Overview

UniAssist is a comprehensive university management chatbot system designed to revolutionize how university students interact with academic resources. The application provides intelligent assistance through AI-powered recommendations, result analysis, document management, and conversational interfaces. Built as a full-stack web application with React frontend and Express.js backend, it leverages PostgreSQL for data persistence and implements sophisticated algorithms for academic guidance.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Design System**: Custom design tokens with CSS variables for theming, supporting both light and dark modes

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API architecture with structured route handling
- **Session Management**: PostgreSQL-based session storage using connect-pg-simple
- **Error Handling**: Centralized error handling middleware with structured error responses

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless connection pooling
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema evolution
- **Data Modeling**: Comprehensive schema covering users, subjects, results, documents, chat messages, notifications, and academic calendar events

### Authentication and Authorization
- **Session-based Authentication**: Server-side sessions stored in PostgreSQL
- **User Identification**: Roll number-based user lookup system
- **Data Access Control**: User-scoped data queries ensuring data isolation

### Core Service Architecture

#### Subject Suggester Service
- **Multi-factor Analysis Engine**: Combines historical pass rates, student performance correlation, career path alignment, and prerequisite validation
- **Scoring Algorithm**: Weighted scoring system considering pass rates, performance history, syllabus overlap detection, and senior reviews
- **Compliance Features**: 70% syllabus overlap detection and minor degree requirement tracking

#### Result Analysis Service
- **Trend Analysis**: CGPA/SGPA trend calculation across semesters
- **Performance Pattern Recognition**: Identifies strengths, weaknesses, and improvement areas
- **Batch Comparison**: Comparative analysis against peer performance

#### Document Management Service
- **Content Processing**: PDF parsing and keyword extraction for notices and circulars
- **Search Functionality**: Semantic search capabilities with automated keyword tagging
- **Notification System**: Automatic user notification based on document relevance

#### AI Chat Service
- **Intent Recognition**: Natural language processing for academic queries
- **Context-aware Responses**: Maintains conversation context for personalized assistance
- **Multi-domain Support**: Handles subject suggestions, result queries, document search, and calendar information

### Development and Deployment
- **Build Process**: Vite for frontend bundling, esbuild for backend compilation
- **Development Tools**: TypeScript compilation checking, hot module replacement
- **Environment Configuration**: Separate development and production configurations
- **Asset Management**: Centralized asset handling with path aliasing

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **WebSocket Support**: Real-time database connections using ws library

### UI and Styling
- **Radix UI**: Comprehensive component primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Icon library for consistent iconography
- **FontAwesome**: Additional icon set for enhanced UI elements

### Development Tools
- **Vite**: Modern build tool with hot module replacement
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

### Form Handling and Validation
- **React Hook Form**: Efficient form state management
- **Zod**: Schema validation for type-safe data handling
- **Drizzle-Zod**: Integration between database schema and validation

### Date and Time Management
- **date-fns**: Lightweight date manipulation library for academic calendar features

### Performance and Caching
- **TanStack React Query**: Advanced caching and synchronization for API calls
- **Memoization**: Performance optimization for expensive computations

### Replit Integration
- **Replit-specific Plugins**: Development environment enhancements and error overlays
- **Cartographer**: Code mapping and navigation assistance during development