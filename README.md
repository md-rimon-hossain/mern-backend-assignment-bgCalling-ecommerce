# E-commerce Backend API

A comprehensive full-stack e-commerce backend built with TypeScript, Node.js, Express, and MongoDB. This API provides complete functionality for users, products, categories, orders, cart management, notifications, reviews, and payments.

## 🚀 Features

### Core Modules

- **👥 User Management** - Registration, authentication, profile management with role-based access
- **🛍️ Product Management** - CRUD operations, inventory tracking, product variants
- **📂 Category Management** - Hierarchical categories, product organization
- **🛒 Shopping Cart** - Add/remove items, quantity management, persistent cart
- **📦 Order Management** - Order creation, status tracking, order history
- **💳 Payment Processing** - Payment integration, transaction management
- **⭐ Review System** - Product reviews, ratings, review moderation
- **🔔 Notifications** - Real-time notifications, user alerts

### Technical Features

- **🔐 JWT Authentication** - Secure token-based authentication
- **🛡️ Role-Based Authorization** - Admin, Vendor, Customer roles
- **✅ Input Validation** - Comprehensive data validation with Mongoose
- **🏗️ TypeScript** - Full type safety and modern JavaScript features
- **📊 MongoDB** - NoSQL database with Mongoose ODM
- **🔧 Express.js** - Fast and minimal web framework
- **📋 ESLint** - Code quality and consistency
- **🧪 Development Tools** - Hot reload, TypeScript compilation

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn package manager

## 🛠️ Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd assignment-1-backend-mern
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:

   ```env
   NODE_ENV=development
   PORT=5000
   DATABASE_URL=mongodb://localhost:27017/ecommerce-api
   JWT_ACCESS_SECRET=your-super-secret-jwt-access-key
   JWT_ACCESS_EXPIRES_IN=1d
   JWT_REFRESH_SECRET=your-super-secret-jwt-refresh-key
   JWT_REFRESH_EXPIRES_IN=30d
   BCRYPT_SALT_ROUNDS=12
   ```

4. **Database Setup**

   **Option 1: Quick Setup (Recommended)**

   ```bash
   npm run seed:quick
   ```

   **Option 2: Comprehensive Setup**

   ```bash
   npm run seed
   ```

   **Clear Database**

   ```bash
   npm run seed:clear
   ```

## 🏃‍♂️ Running the Application

### Development Mode

```bash
npm run start:dev
```

### Production Mode

```bash
npm run build
npm run start:prod
```

### Available Scripts

- `npm run start:dev` - Start development server with hot reload
- `npm run start:prod` - Start production server
- `npm run build` - Build TypeScript to JavaScript
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues
- `npm run seed:quick` - Quick database seeding (essential data)
- `npm run seed` - Comprehensive database seeding
- `npm run seed:clear` - Clear and reseed database

## 🧪 Test Accounts

After running the seed script, you can use these test accounts:

| Role            | Email                  | Password  | Access Level       |
| --------------- | ---------------------- | --------- | ------------------ |
| 👑 **Admin**    | admin@ecommerce.com    | Admin123! | Full system access |
| 🏪 **Vendor**   | vendor@ecommerce.com   | Admin123! | Product management |
| 🛒 **Customer** | customer@ecommerce.com | Admin123! | Shopping features  |

## 📚 API Documentation

### Base URL

```
http://localhost:5000/api/v1
```

### Authentication

All protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Core Endpoints

#### 🔐 Authentication

```http
POST /auth/register          # User registration
POST /auth/login             # User login
POST /auth/refresh-token     # Refresh JWT token
POST /auth/logout            # User logout
```

#### 👥 Users

```http
GET    /users                # Get all users (Admin only)
GET    /users/me             # Get current user profile
PUT    /users/me             # Update user profile
DELETE /users/:id            # Delete user (Admin only)
```

#### 📂 Categories

```http
GET    /categories           # Get all categories
POST   /categories           # Create category (Admin/Vendor)
GET    /categories/:id       # Get category by ID
PUT    /categories/:id       # Update category (Admin/Vendor)
DELETE /categories/:id       # Delete category (Admin)
```

#### 🛍️ Products

```http
GET    /products             # Get all products (with filters)
POST   /products             # Create product (Admin/Vendor)
GET    /products/:id         # Get product by ID
PUT    /products/:id         # Update product (Admin/Vendor)
DELETE /products/:id         # Delete product (Admin/Vendor)
```

#### 🛒 Cart

```http
GET    /cart                 # Get user's cart
POST   /cart/add             # Add item to cart
PUT    /cart/update          # Update cart item quantity
DELETE /cart/remove/:id      # Remove item from cart
DELETE /cart/clear           # Clear entire cart
```

#### 📦 Orders

```http
GET    /orders               # Get user's orders
POST   /orders               # Create new order
GET    /orders/:id           # Get order by ID
PUT    /orders/:id/status    # Update order status (Admin/Vendor)
DELETE /orders/:id           # Cancel order
```

#### 💳 Payments

```http
GET    /payments             # Get user's payments
POST   /payments             # Process payment
GET    /payments/:id         # Get payment by ID
PUT    /payments/:id/refund  # Process refund (Admin)
```

#### ⭐ Reviews

```http
GET    /reviews              # Get all reviews
POST   /reviews              # Create review
GET    /reviews/product/:id  # Get product reviews
PUT    /reviews/:id          # Update own review
DELETE /reviews/:id          # Delete review (Owner/Admin)
```

#### 🔔 Notifications

```http
GET    /notifications        # Get user notifications
PUT    /notifications/:id/read # Mark notification as read
DELETE /notifications/:id    # Delete notification
POST   /notifications/mark-all-read # Mark all as read
```

## 🏗️ Project Structure

```
src/
├── app/
│   ├── config/          # Configuration files
│   │   └── index.ts     # Database and environment config
│   └── modules/         # Feature modules
│       ├── auth/        # Authentication
│       ├── users/       # User management
│       ├── categories/  # Category management
│       ├── products/    # Product management
│       ├── cart/        # Shopping cart
│       ├── orders/      # Order management
│       ├── payments/    # Payment processing
│       ├── reviews/     # Review system
│       └── notifications/ # Notification system
├── scripts/             # Database seeding scripts
│   ├── seed.ts         # Comprehensive seeding
│   └── quickSeed.ts    # Quick seeding
├── app.ts              # Express app configuration
└── server.ts           # Server entry point
```

### Module Structure

Each module follows a consistent structure:

```
module/
├── model.ts            # Mongoose model and schema
├── interface.ts        # TypeScript interfaces
├── controller.ts       # Request handlers
├── service.ts          # Business logic
├── route.ts           # Express routes
└── validation.ts      # Input validation schemas
```

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt with configurable salt rounds
- **Input Validation** - Comprehensive validation using Zod/Mongoose
- **Role-Based Access** - Three-tier permission system
- **CORS Protection** - Cross-origin request protection
- **Rate Limiting** - API rate limiting (can be configured)
- **Environment Variables** - Sensitive data protection

## 🎉 Quick Start Guide

1. **Install & Setup**

   ```bash
   npm install
   # Create .env file with your configurations
   ```

2. **Seed Database**

   ```bash
   npm run seed:quick
   ```

3. **Start Development**

   ```bash
   npm run start:dev
   ```

4. **Test API**
   - Login with test account: `admin@ecommerce.com` / `Admin123!`
   - Use the JWT token for protected routes
   - Explore all the endpoints listed above

Your e-commerce backend is now ready! 🚀

## 📊 Current Status

All core modules have been fully implemented and are ready for use:

- ✅ **Project Setup & Configuration** - Complete TypeScript/Node.js/Express setup
- ✅ **Authentication & Authorization** - JWT-based auth with role-based access
- ✅ **User Management** - Complete CRUD operations for all user roles
- ✅ **Category Management** - Full category lifecycle management
- ✅ **Product Management** - Complete product CRUD with inventory tracking
- ✅ **Shopping Cart** - Full cart functionality with persistence
- ✅ **Order Management** - Order creation, tracking, and status management
- ✅ **Payment Processing** - Payment handling and transaction management
- ✅ **Review System** - Product reviews with ratings and moderation
- ✅ **Notification System** - Real-time notifications and alerts
- ✅ **Database Seeding** - Comprehensive test data generation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License - see the LICENSE file for details.
