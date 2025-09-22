# VitiGenLabs Frontend

A modern web application for genetic analysis of grape varieties using VCF file processing and gene search functionality.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [API Integration](#api-integration)
- [Development](#development)
- [Build and Deployment](#build-and-deployment)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

## Overview

VitiGenLabs Frontend is a React-based web application that provides an intuitive interface for genetic researchers and wine industry professionals to analyze grape variety genetics through VCF (Variant Call Format) file processing. The application offers comprehensive user management, file upload capabilities, and advanced gene search functionality.

## Features

### Core Functionality
- **User Authentication**: Secure registration, login, and email verification system
- **File Management**: VCF file upload with validation and processing
- **Gene Search**: Advanced search capabilities with filtering and pagination
- **Data Visualization**: Comprehensive gene variant display and analysis
- **User Dashboard**: Personalized workspace with file management and statistics

### User Experience
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Real-time Feedback**: Live validation and status updates
- **Intuitive Navigation**: Clean, modern interface with sidebar navigation
- **Loading States**: Smooth loading indicators and error handling

## Technology Stack

### Frontend Framework
- **React 18**: Modern React with functional components and hooks
- **TypeScript**: Type-safe development with comprehensive type definitions
- **Vite**: Fast build tool and development server

### Styling and UI
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Modern icon library for consistent iconography

### State Management
- **React Context API**: Global state management for authentication and user data
- **React Hooks**: Local state management with useState and useReducer

### HTTP Client
- **Axios**: Promise-based HTTP client with interceptors for API communication

### Development Tools
- **ESLint**: Code linting for consistent code quality
- **PostCSS**: CSS post-processing for enhanced styling capabilities

## Prerequisites

Before running this application, ensure you have the following installed:

- **Node.js** (version 18.0 or higher)
- **npm** (version 8.0 or higher) or **yarn** (version 1.22 or higher)
- **Git** for version control

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/JhonierSerna14/VitiGenLabs-Frontend.git
   cd VitiGenLabs-Frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Verify installation**
   ```bash
   npm run dev
   ```

## Configuration

### Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# API Configuration
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
VITE_API_TIMEOUT=30000

# Application Configuration
VITE_APP_NAME=VitiGenLabs
VITE_APP_VERSION=1.0.0
```

### API Configuration

The application communicates with the VitiGenLabs backend API. Ensure the backend server is running on the configured URL (default: `http://127.0.0.1:8000`).

## Usage

### Development Server

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173/`

### User Workflow

1. **Registration**: Create a new account with email verification
2. **Authentication**: Login with secure JWT token-based authentication
3. **File Upload**: Upload VCF files for genetic analysis
4. **Gene Search**: Search through uploaded genetic data with advanced filters
5. **Data Management**: View, organize, and manage uploaded files and results

### Key Features Usage

#### Authentication Flow
- Navigate to the login page
- Register a new account or login with existing credentials
- Verify your email with the security code sent to your inbox
- Access the main dashboard upon successful verification

#### File Upload
- Navigate to the Upload section
- Drag and drop VCF files or use the file selector
- Monitor upload progress and validation status
- View uploaded files in the Files section

#### Gene Search
- Select a VCF file from your uploaded files
- Enter search criteria (gene names, positions, etc.)
- Apply filters for refined results
- Navigate through paginated results

## Project Structure

```
src/
├── components/           # React components
│   ├── auth/            # Authentication components
│   ├── dashboard/       # Dashboard and navigation
│   ├── file/            # File management components
│   └── search/          # Gene search components
├── contexts/            # React Context providers
│   └── AuthContext.tsx  # Authentication state management
├── services/            # API and external services
│   └── api.ts           # Centralized API service
├── types/               # TypeScript type definitions
│   ├── auth.ts          # Authentication types
│   └── index.ts         # General application types
├── App.tsx              # Main application component
├── main.tsx             # Application entry point
└── index.css            # Global styles
```

## API Integration

The frontend integrates with the VitiGenLabs backend API through a centralized service layer:

### Authentication Endpoints
- `POST /users/register` - User registration
- `POST /users/login` - User authentication
- `POST /users/verify-security-key` - Email verification

### File Management Endpoints
- `POST /upload/upload` - VCF file upload
- `GET /files/list` - User file listing
- `DELETE /files/{file_id}` - File deletion

### Gene Search Endpoints
- `GET /search/` - Gene search with pagination and filtering

## Development

### Code Quality

The project maintains high code quality through:

- **TypeScript**: Comprehensive type checking
- **ESLint**: Code linting and formatting
- **Component Architecture**: Modular, reusable components
- **API Abstraction**: Centralized service layer

### Development Guidelines

1. **Component Structure**: Use functional components with TypeScript
2. **State Management**: Prefer hooks and context for state management
3. **Error Handling**: Implement comprehensive error boundaries
4. **Performance**: Optimize with React.memo and useMemo where appropriate
5. **Accessibility**: Follow WCAG guidelines for inclusive design

### Testing

Run development tests:

```bash
npm run test
```

### Linting

Check code quality:

```bash
npm run lint
```

Fix linting issues:

```bash
npm run lint:fix
```

## Build and Deployment

### Production Build

Create an optimized production build:

```bash
npm run build
```

### Preview Production Build

Preview the production build locally:

```bash
npm run preview
```

### Deployment

The application can be deployed to various platforms:

- **Vercel**: Automatic deployment with Git integration
- **Netlify**: Static site hosting with CI/CD
- **AWS S3**: Static website hosting with CloudFront
- **Custom Server**: Serve the built files with any web server

## Contributing

We welcome contributions to VitiGenLabs Frontend. Please follow these guidelines:

### Development Process

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Standards

- Follow existing code style and conventions
- Write comprehensive TypeScript types
- Include JSDoc documentation for complex functions
- Add tests for new functionality
- Update documentation as needed

### Pull Request Process

1. Ensure your code follows the project's coding standards
2. Update documentation for any new features
3. Add tests for new functionality
4. Ensure all tests pass
5. Request review from project maintainers

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Contact

**Developer**: Jhonier Serna  
**Email**: jhonierserna14@gmail.com  
**GitHub**: [@JhonierSerna14](https://github.com/JhonierSerna14)  
**Project Repository**: [VitiGenLabs Frontend](https://github.com/JhonierSerna14/VitiGenLabs-Frontend)

---

**VitiGenLabs** - Advancing genetic analysis in viticulture through modern web technology.


