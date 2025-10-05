#!/bin/bash

# Ecommerce Backend Setup Script
echo "🚀 Starting Ecommerce Backend Setup..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi

NODE_VERSION=$(node -v)
print_status "Node.js version: $NODE_VERSION"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm."
    exit 1
fi

NPM_VERSION=$(npm -v)
print_status "npm version: $NPM_VERSION"

# Install dependencies
print_info "Installing dependencies..."
npm install
if [ $? -eq 0 ]; then
    print_status "Dependencies installed successfully"
else
    print_error "Failed to install dependencies"
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    print_info "Creating .env file..."
    cat > .env << EOF
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-complex-at-least-32-characters
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here-different-from-access-key-32-chars
JWT_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=30d
BCRYPT_SALT_ROUNDS=12
EOF
    print_status ".env file created"
    print_warning "Please update the .env file with your actual values, especially:"
    print_warning "- MONGODB_URI (if using MongoDB Atlas)"
    print_warning "- JWT_SECRET and JWT_REFRESH_SECRET (use strong, unique keys)"
else
    print_status ".env file already exists"
fi

# Build the project
print_info "Building the project..."
npm run build
if [ $? -eq 0 ]; then
    print_status "Project built successfully"
else
    print_error "Build failed"
    exit 1
fi

print_status "Setup completed successfully! 🎉"
echo
print_info "Next steps:"
echo "1. Update your .env file with proper values"
echo "2. Make sure MongoDB is running"
echo "3. Start the development server: npm run start:dev"
echo "4. Test the API: http://localhost:5000/api/v1/health"
echo
print_info "For detailed testing instructions, see:"
echo "📖 COMPLETE_TESTING_GUIDE.md"
echo "📋 Ecommerce_API_Collection.postman_collection.json (import to Postman)"