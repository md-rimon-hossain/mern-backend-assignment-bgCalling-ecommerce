@echo off
REM Ecommerce Backend Setup Script for Windows

echo.
echo 🚀 Starting Ecommerce Backend Setup...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v16 or higher.
    pause
    exit /b 1
)

echo ✅ Node.js is installed
node --version

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed. Please install npm.
    pause
    exit /b 1
)

echo ✅ npm is installed
npm --version

echo.
echo ℹ️  Installing dependencies...
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully
echo.

REM Create .env file if it doesn't exist
if not exist .env (
    echo ℹ️  Creating .env file...
    (
        echo NODE_ENV=development
        echo PORT=5000
        echo MONGODB_URI=mongodb://localhost:27017/ecommerce
        echo JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-complex-at-least-32-characters
        echo JWT_REFRESH_SECRET=your-super-secret-refresh-key-here-different-from-access-key-32-chars
        echo JWT_EXPIRES_IN=1d
        echo JWT_REFRESH_EXPIRES_IN=30d
        echo BCRYPT_SALT_ROUNDS=12
    ) > .env
    echo ✅ .env file created
    echo.
    echo ⚠️  Please update the .env file with your actual values, especially:
    echo   - MONGODB_URI ^(if using MongoDB Atlas^)
    echo   - JWT_SECRET and JWT_REFRESH_SECRET ^(use strong, unique keys^)
    echo.
) else (
    echo ✅ .env file already exists
)

echo ℹ️  Building the project...
npm run build
if %errorlevel% neq 0 (
    echo ❌ Build failed
    pause
    exit /b 1
)

echo ✅ Project built successfully
echo.
echo 🎉 Setup completed successfully!
echo.
echo ℹ️  Next steps:
echo 1. Update your .env file with proper values
echo 2. Make sure MongoDB is running
echo 3. Start the development server: npm run start:dev
echo 4. Test the API: http://localhost:5000/api/v1/health
echo.
echo ℹ️  For detailed testing instructions, see:
echo 📖 COMPLETE_TESTING_GUIDE.md
echo 📋 Ecommerce_API_Collection.postman_collection.json ^(import to Postman^)
echo.
pause