# Lost & Found Management System - Frontend Authentication

A complete authentication system frontend built with React 18, Vite, Redux Toolkit, and Tailwind CSS that integrates with the existing backend API.

## 🚀 Features

- **User Registration & Login**: Complete authentication flow with JWT tokens
- **Protected Routes**: Route protection with role-based access control
- **Persistent Authentication**: Automatic login on page refresh
- **Token Management**: Automatic token attachment and expiry handling
- **Global State Management**: Redux Toolkit for authentication state
- **Responsive UI**: Modern, mobile-friendly design with Tailwind CSS
- **Error Handling**: Comprehensive error handling with toast notifications
- **Loading States**: Proper loading indicators throughout the app

## 🏗️ Architecture

### Folder Structure

```
src/
├── components/
│   ├── Auth/
│   │   └── ProtectedRoute.jsx      # Route protection component
│   └── UI/
│       ├── Button.jsx              # Reusable button component
│       ├── Input.jsx               # Reusable input component
│       ├── Card.jsx                # Reusable card component
│       └── Loading.jsx             # Loading spinner component
├── pages/
│   ├── Auth/
│   │   ├── Login.jsx               # Login page
│   │   └── Register.jsx            # Registration page
│   ├── Dashboard/
│   │   └── Dashboard.jsx           # Main dashboard
│   └── Profile/
│       └── Profile.jsx             # User profile page
├── features/
│   └── auth/
│       └── authSlice.js            # Redux auth slice
├── layouts/
│   └── MainLayout.jsx              # Main app layout with navigation
├── services/
│   └── api/
│       ├── apiClient.js            # Axios instance with interceptors
│       └── authService.js          # Authentication API calls
├── utils/
│   └── localStorage.js             # localStorage utility functions
├── app/
│   └── store.js                    # Redux store configuration
└── main.jsx                        # App entry point
```

## 🔧 Technologies Used

- **React 18**: Latest React with hooks and concurrent features
- **Vite**: Fast build tool and development server
- **Redux Toolkit**: State management with async thunks
- **React Router DOM**: Client-side routing
- **Axios**: HTTP client with interceptors
- **Tailwind CSS**: Utility-first CSS framework
- **React Hot Toast**: Toast notifications

## 🔐 Authentication Flow

### 1. Registration Process

1. User fills registration form (username, email, password, role)
2. Form validation on frontend
3. API call to `/api/v1/users/register`
4. JWT token and user data returned
5. Token stored in localStorage
6. User redirected to dashboard

### 2. Login Process

1. User enters email and password
2. API call to `/api/v1/users/login`
3. JWT token and user data returned
4. Token stored in localStorage
5. User redirected to dashboard

### 3. Token Persistence

- Token stored in localStorage on successful auth
- `initializeAuth` action called on app start
- Token automatically attached to API requests via Axios interceptor
- Token expiry handled by response interceptor

### 4. Protected Routes

- `ProtectedRoute` component checks authentication status
- Redirects to login if not authenticated
- Supports admin-only routes
- Shows loading state during auth check

## 🎯 Key Concepts Explained

### Why Redux Toolkit for Global State?

Redux Toolkit provides:

- **Predictable state updates** with immutable patterns
- **Async thunk support** for API calls
- **Built-in loading/error states** management
- **DevTools integration** for debugging
- **Type safety** with TypeScript support

### How JWT Flow Works

1. **Login/Register**: Server generates JWT with user ID and role
2. **Storage**: Token stored in localStorage for persistence
3. **Requests**: Axios interceptor adds `Authorization: Bearer <token>` header
4. **Validation**: Server validates token on protected routes
5. **Expiry**: Response interceptor catches 401 errors and clears auth state

### How Protected Routes Work

```jsx
<ProtectedRoute adminOnly={false}>
  <Dashboard />
</ProtectedRoute>
```

- Checks `isAuthenticated` from Redux state
- Redirects to `/login` if not authenticated
- For admin routes, checks `user.role === 'admin'`
- Shows loading spinner during auth initialization

### How Token Persistence Works

- **On Login**: Token saved to localStorage
- **On App Start**: `initializeAuth` reads token and validates user
- **On Logout**: Token removed from localStorage and state cleared
- **On Token Expiry**: Interceptor clears auth state and redirects to login

## 🚀 Getting Started

### Prerequisites

- Node.js 16+
- Backend server running on port 3010

### Installation

```bash
cd Frontend1
npm install
```

### Environment Setup

Create `.env` file:

```env
VITE_API_URL=http://localhost:3010/api/v1
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

## 🔗 API Integration

The frontend integrates with the following backend endpoints:

- `POST /users/register` - User registration
- `POST /users/login` - User login
- `GET /users/me` - Get current user (protected)

### Axios Configuration

- **Base URL**: Set via `VITE_API_URL` environment variable
- **Request Interceptor**: Automatically adds JWT token
- **Response Interceptor**: Handles token expiry and errors
- **Error Handling**: Shows toast notifications for API errors

## 🎨 UI Components

### Reusable Components

- **Button**: Variants (primary, secondary, danger), sizes, loading states
- **Input**: Form inputs with validation, error states
- **Card**: Content containers with optional titles
- **Loading**: Spinner component with size variants

### Responsive Design

- Mobile-first approach with Tailwind CSS
- Responsive navigation with mobile menu
- Adaptive layouts for different screen sizes

## 🔒 Security Features

- **Token-based authentication** with automatic expiry handling
- **Protected routes** preventing unauthorized access
- **Role-based access control** for admin features
- **Secure token storage** in localStorage
- **Automatic logout** on token expiry

## 🧪 Testing the Authentication

1. **Registration**: Create a new account
2. **Login**: Sign in with credentials
3. **Persistence**: Refresh page - should stay logged in
4. **Protection**: Try accessing protected routes without login
5. **Logout**: Sign out and verify redirect to login
6. **Token Expiry**: Wait for token to expire or simulate expiry

## 📝 Notes

- Backend must be running on port 3010
- MongoDB connection required for user data
- JWT secret configured in backend `.env`
- CORS configured in backend for frontend origin

This authentication system provides a solid foundation for the complete Lost & Found Management System with proper security, user experience, and maintainable code architecture.
