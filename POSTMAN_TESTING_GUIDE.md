# 🚀 Postman Collection Testing Guide

This guide provides step-by-step instructions for testing your complete e-commerce backend API using the provided Postman collection.

## 📋 Prerequisites

1. **Backend Server Running**: Ensure your backend is running on `http://localhost:5000`
2. **Database Seeded**: Run the quick seed script first:
   ```bash
   npm run seed:quick
   ```
3. **Postman Installed**: Download and install [Postman](https://www.postman.com/downloads/)

## 🔧 Setup Instructions

### 1. Import the Collection

1. Open Postman
2. Click **Import** button
3. Select the `Ecommerce_API_Collection.postman_collection.json` file
4. Click **Import**

### 2. Set Up Environment (Optional but Recommended)

1. Click **Environments** in the left sidebar
2. Click **Create Environment**
3. Name it `Ecommerce Local`
4. Add the following variables:
   - `baseUrl`: `http://localhost:5000/api/v1`
   - `adminToken`: (leave empty - will be auto-populated)
   - `vendorToken`: (leave empty - will be auto-populated)
   - `customerToken`: (leave empty - will be auto-populated)
   - `categoryId`: (leave empty - will be auto-populated)
   - `productId`: (leave empty - will be auto-populated)
   - `orderId`: (leave empty - will be auto-populated)
   - `paymentId`: (leave empty - will be auto-populated)
   - `reviewId`: (leave empty - will be auto-populated)
   - `notificationId`: (leave empty - will be auto-populated)

## 🧪 Testing Workflow

### Phase 1: Authentication & Setup

#### Step 1: Test User Registration (Optional)

- **Request**: `Authentication → Register User`
- **Purpose**: Create a new user account
- **Expected**: 201 status, user object with JWT tokens

#### Step 2: Login as Admin

- **Request**: `Authentication → Login Admin`
- **Purpose**: Get admin access token
- **Expected**: 200 status, admin token automatically saved to environment
- **Credentials**:
  - Email: `admin@ecommerce.com`
  - Password: `Admin123!`

#### Step 3: Login as Vendor

- **Request**: `Authentication → Login Vendor`
- **Purpose**: Get vendor access token
- **Expected**: 200 status, vendor token automatically saved
- **Credentials**:
  - Email: `vendor@ecommerce.com`
  - Password: `Admin123!`

#### Step 4: Login as Customer

- **Request**: `Authentication → Login Customer`
- **Purpose**: Get customer access token
- **Expected**: 200 status, customer token automatically saved
- **Credentials**:
  - Email: `customer@ecommerce.com`
  - Password: `Admin123!`

### Phase 2: Content Management

#### Step 5: Create Category (Admin)

- **Request**: `Categories → Create Category (Admin)`
- **Purpose**: Create a test category
- **Expected**: 201 status, category ID automatically saved
- **Uses**: Admin token from Step 2

#### Step 6: Get All Categories

- **Request**: `Categories → Get All Categories`
- **Purpose**: Verify category creation
- **Expected**: 200 status, list of categories including the new one

#### Step 7: Create Product (Vendor)

- **Request**: `Products → Create Product (Vendor)`
- **Purpose**: Create a test product
- **Expected**: 201 status, product ID automatically saved
- **Uses**: Vendor token from Step 3, category ID from Step 5

#### Step 8: Get All Products

- **Request**: `Products → Get All Products`
- **Purpose**: Verify product creation
- **Expected**: 200 status, list of products including the new one

### Phase 3: Shopping Flow

#### Step 9: Add to Cart (Customer)

- **Request**: `Cart → Add to Cart`
- **Purpose**: Add the created product to cart
- **Expected**: 201 status, cart item created
- **Uses**: Customer token from Step 4, product ID from Step 7

#### Step 10: Get Cart (Customer)

- **Request**: `Cart → Get Cart`
- **Purpose**: View cart contents
- **Expected**: 200 status, cart with items
- **Uses**: Customer token from Step 4

#### Step 11: Create Order (Customer)

- **Request**: `Orders → Create Order`
- **Purpose**: Convert cart to order
- **Expected**: 201 status, order ID automatically saved
- **Uses**: Customer token from Step 4

#### Step 12: Get My Orders (Customer)

- **Request**: `Orders → Get My Orders`
- **Purpose**: View customer's orders
- **Expected**: 200 status, list of orders
- **Uses**: Customer token from Step 4

### Phase 4: Payment & Reviews

#### Step 13: Create Payment (Customer)

- **Request**: `Payments → Create Payment`
- **Purpose**: Process payment for the order
- **Expected**: 201 status, payment ID automatically saved
- **Uses**: Customer token from Step 4, order ID from Step 11

#### Step 14: Create Review (Customer)

- **Request**: `Reviews → Create Review`
- **Purpose**: Review the purchased product
- **Expected**: 201 status, review ID automatically saved
- **Uses**: Customer token from Step 4, product ID from Step 7

#### Step 15: Get Product Reviews

- **Request**: `Reviews → Get Product Reviews`
- **Purpose**: View reviews for the product
- **Expected**: 200 status, list of reviews
- **Uses**: Product ID from Step 7

### Phase 5: Notifications & Admin

#### Step 16: Get My Notifications (Customer)

- **Request**: `Notifications → Get My Notifications`
- **Purpose**: Check user notifications
- **Expected**: 200 status, list of notifications
- **Uses**: Customer token from Step 4

#### Step 17: Get All Users (Admin)

- **Request**: `Admin Routes → Get All Users (Admin)`
- **Purpose**: Admin view of all users
- **Expected**: 200 status, paginated list of users
- **Uses**: Admin token from Step 2

#### Step 18: Get My Products (Vendor)

- **Request**: `Vendor Routes → Get My Products (Vendor)`
- **Purpose**: Vendor view of their products
- **Expected**: 200 status, list of vendor's products
- **Uses**: Vendor token from Step 3

### Phase 6: Health Check

#### Step 19: API Health Check

- **Request**: `Health Check → API Health Check`
- **Purpose**: Verify API is operational
- **Expected**: 200 status, health status message

## 🔍 Testing Tips

### Automatic Token Management

- The collection automatically saves tokens when you login
- Tokens are reused across requests automatically
- No need to manually copy-paste tokens

### Environment Variables

- IDs are automatically captured and reused (category, product, order, etc.)
- Use `{{variableName}}` syntax in requests
- Check environment variables after each request

### Error Handling

- **400**: Bad request - check request body format
- **401**: Unauthorized - ensure you're logged in with correct role
- **403**: Forbidden - insufficient permissions for the operation
- **404**: Not found - resource doesn't exist
- **500**: Server error - check server logs

### Expected Response Format

All successful responses follow this format:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data here
  }
}
```

### Role-Based Testing

- **Admin**: Can manage users, categories, orders, and view all data
- **Vendor**: Can manage their own products, view their orders
- **Customer**: Can shop, place orders, write reviews, manage cart

## 🚨 Troubleshooting

### Common Issues

1. **Port 5000 in use**:

   - Check if server is running on correct port
   - Update `baseUrl` if using different port

2. **Authentication failing**:

   - Ensure database is seeded with test accounts
   - Check credentials match the seeded data

3. **Missing IDs in requests**:

   - Run requests in order (login → create category → create product → etc.)
   - Check environment variables are being set

4. **CORS errors**:
   - Ensure CORS is properly configured in backend
   - Check if request headers are correct

### Debug Steps

1. Check if backend server is running: `GET /health`
2. Verify database connection: Check server logs
3. Test authentication: Login with test accounts
4. Check environment variables: View current values in Postman

## 📊 Success Criteria

After completing all tests, you should have:

✅ **3 authenticated users** (Admin, Vendor, Customer)  
✅ **1 test category** created by admin  
✅ **1 test product** created by vendor  
✅ **1 cart item** added by customer  
✅ **1 order** placed by customer  
✅ **1 payment** processed  
✅ **1 review** written by customer  
✅ **Admin access** to all resources  
✅ **Vendor access** to their products  
✅ **Customer shopping flow** completed

## 🎉 Next Steps

Once all tests pass:

1. **Customize the requests** with your own data
2. **Add more test scenarios** for edge cases
3. **Set up automated testing** with Postman's test runner
4. **Create additional environments** for staging/production
5. **Export and share** the collection with your team

---

**Happy Testing! 🚀**

Your e-commerce backend is now fully tested and ready for production use!
