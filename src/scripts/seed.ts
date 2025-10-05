import mongoose from "mongoose";
import bcrypt from "bcrypt";
import config from "../app/config";
import User from "../app/modules/users/user.model";
import Category from "../app/modules/categories/category.model";
import Product from "../app/modules/products/product.model";
import Cart from "../app/modules/cart/cart.model";
import Order from "../app/modules/orders/order.model";
import Payment from "../app/modules/payments/payment.model";
import Review from "../app/modules/reviews/review.model";
import Notification from "../app/modules/notifications/notification.model";

/* eslint-disable @typescript-eslint/no-explicit-any */

const seedData = {
  users: [
    {
      name: "Super Admin",
      email: "admin@ecommerce.com",
      password: "Admin123!",
      role: "admin",
      phone: "1234567890",
      address: {
        street: "123 Admin Street",
        city: "New York",
        state: "NY",
        zipCode: "10001",
        country: "USA",
      },
      isEmailVerified: true,
      isActive: true,
    },
    {
      name: "John Vendor",
      email: "vendor@ecommerce.com",
      password: "Vendor123!",
      role: "vendor",
      phone: "1234567891",
      address: {
        street: "456 Vendor Avenue",
        city: "Los Angeles",
        state: "CA",
        zipCode: "90001",
        country: "USA",
      },
      isEmailVerified: true,
      isActive: true,
    },
    {
      name: "Jane Customer",
      email: "customer@ecommerce.com",
      password: "Customer123!",
      role: "customer",
      phone: "1234567892",
      address: {
        street: "789 Customer Boulevard",
        city: "Chicago",
        state: "IL",
        zipCode: "60001",
        country: "USA",
      },
      isEmailVerified: true,
      isActive: true,
    },
    {
      name: "Mike Tech Vendor",
      email: "vendor2@ecommerce.com",
      password: "Vendor123!",
      role: "vendor",
      phone: "1234567893",
      address: {
        street: "321 Tech Street",
        city: "San Francisco",
        state: "CA",
        zipCode: "94101",
        country: "USA",
      },
      isEmailVerified: true,
      isActive: true,
    },
    {
      name: "Alice Customer",
      email: "customer2@ecommerce.com",
      password: "Customer123!",
      role: "customer",
      phone: "1234567894",
      address: {
        street: "654 Customer Lane",
        city: "Miami",
        state: "FL",
        zipCode: "33101",
        country: "USA",
      },
      isEmailVerified: true,
      isActive: true,
    },
  ],
  categories: [
    {
      name: "Electronics",
      description: "Electronic devices, gadgets, and technology products",
      isActive: true,
    },
    {
      name: "Clothing & Fashion",
      description: "Fashion apparel, shoes, and accessories",
      isActive: true,
    },
    {
      name: "Books & Literature",
      description: "Books, e-books, magazines, and educational materials",
      isActive: true,
    },
    {
      name: "Home & Garden",
      description: "Home improvement, furniture, and gardening supplies",
      isActive: true,
    },
    {
      name: "Sports & Outdoors",
      description: "Sports equipment, outdoor gear, and fitness products",
      isActive: true,
    },
    {
      name: "Health & Beauty",
      description: "Health products, cosmetics, and personal care items",
      isActive: true,
    },
  ],
};

class DatabaseSeeder {
  static async connectDB() {
    try {
      await mongoose.connect(config.database_url);
      console.log("📦 Connected to MongoDB for seeding");
    } catch (error) {
      console.error("❌ MongoDB connection failed:", error);
      process.exit(1);
    }
  }

  static async clearDatabase() {
    try {
      await User.deleteMany({});
      await Category.deleteMany({});
      await Product.deleteMany({});
      await Cart.deleteMany({});
      await Order.deleteMany({});
      await Payment.deleteMany({});
      await Review.deleteMany({});
      await Notification.deleteMany({});
      console.log("🧹 Database cleared");
    } catch (error) {
      console.error("❌ Error clearing database:", error);
    }
  }

  static async seedUsers() {
    try {
      console.log("👥 Seeding users...");

      const users = [];
      for (const userData of seedData.users) {
        const hashedPassword = await bcrypt.hash(
          userData.password,
          config.bcrypt_salt_rounds,
        );

        const user = await User.create({
          ...userData,
          password: hashedPassword,
        });

        users.push(user);
        console.log(`✅ Created ${userData.role}: ${userData.email}`);
      }

      console.log("👥 Users seeded successfully");
      return users;
    } catch (error) {
      console.error("❌ Error seeding users:", error);
      return [];
    }
  }

  static async seedCategories(adminUserId: string) {
    try {
      console.log("📂 Seeding categories...");

      const categories = [];
      for (const categoryData of seedData.categories) {
        const category = await Category.create({
          ...categoryData,
          createdBy: adminUserId,
        });

        categories.push(category);
        console.log(`✅ Created category: ${categoryData.name}`);
      }

      console.log("📂 Categories seeded successfully");
      return categories;
    } catch (error) {
      console.error("❌ Error seeding categories:", error);
      return [];
    }
  }

  static async seedProducts(users: any[], categories: any[]) {
    try {
      console.log("🛍️ Seeding products...");

      const vendors = users.filter((user: any) => user.role === "vendor");
      if (vendors.length === 0) {
        console.log("⚠️ No vendors found for product seeding");
        return [];
      }

      const sampleProducts = [
        // Electronics
        {
          name: "iPhone 15 Pro Max",
          description:
            "Latest iPhone with A17 Pro chip, advanced camera system, and titanium design. Perfect for professionals and tech enthusiasts.",
          price: 1199.99,
          category: categories.find((c) => c.name === "Electronics")?._id,
          vendor: vendors[0]._id,
          stock: 50,
          sku: "IPH15PM256NT",
          images: [
            "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500",
            "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=500",
          ],
          specifications: {
            brand: "Apple",
            model: "iPhone 15 Pro Max",
            color: "Natural Titanium",
            storage: "256GB",
            display: "6.7-inch Super Retina XDR",
          },
          tags: ["smartphone", "apple", "premium", "latest"],
          isActive: true,
        },
        {
          name: "Samsung Galaxy S24 Ultra",
          description:
            "Premium Android smartphone with S Pen, exceptional camera, and AI features.",
          price: 1099.99,
          category: categories.find((c) => c.name === "Electronics")?._id,
          vendor: vendors[1]?._id || vendors[0]._id,
          stock: 30,
          sku: "SAM24ULTRA512",
          images: [
            "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500",
          ],
          specifications: {
            brand: "Samsung",
            model: "Galaxy S24 Ultra",
            color: "Titanium Black",
            storage: "512GB",
            display: "6.8-inch Dynamic AMOLED 2X",
          },
          tags: ["smartphone", "samsung", "android", "s-pen"],
          isActive: true,
        },
        {
          name: "MacBook Pro 16-inch",
          description:
            "Powerful laptop with M3 Pro chip, perfect for creative professionals and developers.",
          price: 2499.99,
          category: categories.find((c) => c.name === "Electronics")?._id,
          vendor: vendors[0]._id,
          stock: 25,
          sku: "MBP16M3PRO512",
          images: [
            "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500",
          ],
          specifications: {
            brand: "Apple",
            model: "MacBook Pro 16-inch",
            processor: "M3 Pro",
            memory: "18GB",
            storage: "512GB SSD",
          },
          tags: ["laptop", "apple", "professional", "development"],
          isActive: true,
        },
        {
          name: "Sony WH-1000XM5 Headphones",
          description:
            "Industry-leading noise canceling wireless headphones with premium sound quality.",
          price: 399.99,
          category: categories.find((c) => c.name === "Electronics")?._id,
          vendor: vendors[1]?._id || vendors[0]._id,
          stock: 75,
          sku: "SONYWH1000XM5",
          images: [
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
          ],
          specifications: {
            brand: "Sony",
            model: "WH-1000XM5",
            type: "Over-ear",
            connectivity: "Bluetooth 5.2",
            batteryLife: "30 hours",
          },
          tags: ["headphones", "wireless", "noise-canceling", "premium"],
          isActive: true,
        },

        // Clothing & Fashion
        {
          name: "Premium Cotton T-Shirt",
          description:
            "Comfortable 100% organic cotton t-shirt with modern fit and superior quality.",
          price: 29.99,
          category: categories.find((c) => c.name === "Clothing & Fashion")
            ?._id,
          vendor: vendors[0]._id,
          stock: 200,
          sku: "TSHIRT001",
          images: [
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",
          ],
          specifications: {
            material: "100% Organic Cotton",
            fit: "Modern Regular Fit",
            sizes: ["XS", "S", "M", "L", "XL", "XXL"],
            colors: ["White", "Black", "Navy", "Gray", "Blue"],
          },
          tags: ["t-shirt", "cotton", "casual", "comfortable"],
          isActive: true,
        },
        {
          name: "Classic Denim Jeans",
          description:
            "Timeless straight-fit denim jeans made from premium denim with perfect stretch.",
          price: 79.99,
          category: categories.find((c) => c.name === "Clothing & Fashion")
            ?._id,
          vendor: vendors[1]?._id || vendors[0]._id,
          stock: 150,
          sku: "JEANS001",
          images: [
            "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500",
          ],
          specifications: {
            material: "98% Cotton, 2% Elastane",
            fit: "Straight Fit",
            waistSizes: ["28", "30", "32", "34", "36", "38", "40"],
            colors: ["Dark Blue", "Light Blue", "Black"],
          },
          tags: ["jeans", "denim", "classic", "comfortable"],
          isActive: true,
        },

        // Books
        {
          name: "The Complete JavaScript Guide",
          description:
            "Comprehensive guide to modern JavaScript programming for beginners to advanced developers.",
          price: 49.99,
          category: categories.find((c) => c.name === "Books & Literature")
            ?._id,
          vendor: vendors[0]._id,
          stock: 100,
          sku: "JSGUIDE2024",
          images: [
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500",
          ],
          specifications: {
            author: "Tech Expert",
            pages: "450",
            publisher: "TechBooks Publishing",
            isbn: "978-1234567890",
            language: "English",
          },
          tags: ["programming", "javascript", "web-development", "educational"],
          isActive: true,
        },

        // Home & Garden
        {
          name: "Smart Home Security Camera",
          description:
            "4K wireless security camera with night vision, motion detection, and mobile app control.",
          price: 199.99,
          category: categories.find((c) => c.name === "Home & Garden")?._id,
          vendor: vendors[1]?._id || vendors[0]._id,
          stock: 60,
          sku: "SECURITYCAM4K",
          images: [
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500",
          ],
          specifications: {
            resolution: "4K Ultra HD",
            connectivity: "Wi-Fi 6",
            storage: "Cloud & Local",
            nightVision: "Color Night Vision",
            weatherRating: "IP65",
          },
          tags: ["security", "smart-home", "camera", "surveillance"],
          isActive: true,
        },

        // Sports & Outdoors
        {
          name: "Professional Yoga Mat",
          description:
            "Eco-friendly premium yoga mat with superior grip and cushioning for all yoga practices.",
          price: 59.99,
          category: categories.find((c) => c.name === "Sports & Outdoors")?._id,
          vendor: vendors[0]._id,
          stock: 80,
          sku: "YOGAMAT001",
          images: [
            "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500",
          ],
          specifications: {
            material: "Natural Rubber & Microfiber",
            thickness: "6mm",
            size: "183cm x 61cm",
            weight: "2.5kg",
            colors: ["Purple", "Blue", "Green", "Pink"],
          },
          tags: ["yoga", "fitness", "exercise", "eco-friendly"],
          isActive: true,
        },

        // Health & Beauty
        {
          name: "Organic Face Moisturizer",
          description:
            "Premium organic face moisturizer with hyaluronic acid and natural ingredients for all skin types.",
          price: 34.99,
          category: categories.find((c) => c.name === "Health & Beauty")?._id,
          vendor: vendors[1]?._id || vendors[0]._id,
          stock: 120,
          sku: "MOISTURIZER01",
          images: [
            "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=500",
          ],
          specifications: {
            skinType: "All Skin Types",
            ingredients: "Hyaluronic Acid, Vitamin E, Aloe Vera",
            volume: "50ml",
            certification: "Organic Certified",
            crueltyFree: true,
          },
          tags: ["skincare", "moisturizer", "organic", "beauty"],
          isActive: true,
        },
      ];

      const products = [];
      for (const productData of sampleProducts) {
        console.log(
          `🔍 Processing product: ${productData.name}, Category: ${productData.category}, Vendor: ${productData.vendor}`,
        );
        if (productData.category && productData.vendor) {
          try {
            const product = await Product.create(productData);
            products.push(product);
            console.log(`✅ Created product: ${productData.name}`);
          } catch (error) {
            console.error(
              `❌ Error creating product ${productData.name}:`,
              error,
            );
          }
        } else {
          console.log(
            `⚠️ Skipping product ${productData.name} - missing category or vendor`,
          );
        }
      }

      console.log("🛍️ Products seeded successfully");
      return products;
    } catch (error) {
      console.error("❌ Error seeding products:", error);
      return [];
    }
  }

  static async seedOrders(customers: any[], products: any[]) {
    try {
      console.log("📦 Seeding orders...");

      if (customers.length === 0 || products.length === 0) {
        console.log("⚠️ Missing customers or products for order seeding");
        return [];
      }

      const sampleOrders = [
        {
          orderNumber: "ORD000001",
          customer: customers[0]._id,
          items: [
            {
              product: products[0]._id,
              quantity: 1,
              price: products[0].price,
              vendor: products[0].vendor,
            },
            {
              product: products[3]._id,
              quantity: 1,
              price: products[3].price,
              vendor: products[3].vendor,
            },
          ],
          totalAmount: products[0].price + products[3].price,
          shippingAddress: {
            street: "789 Customer Boulevard",
            city: "Chicago",
            state: "IL",
            zipCode: "60001",
            country: "USA",
          },
          status: "delivered",
          paymentStatus: "paid",
        },
        {
          orderNumber: "ORD000002",
          customer: customers[1]._id,
          items: [
            {
              product: products[1]._id,
              quantity: 1,
              price: products[1].price,
              vendor: products[1].vendor,
            },
          ],
          totalAmount: products[1].price,
          shippingAddress: {
            street: "654 Customer Lane",
            city: "Miami",
            state: "FL",
            zipCode: "33101",
            country: "USA",
          },
          status: "processing",
          paymentStatus: "paid",
        },
      ];

      const orders = [];
      for (const orderData of sampleOrders) {
        const order = await Order.create(orderData);
        orders.push(order);
        console.log(`✅ Created order: ${order._id}`);
      }

      console.log("📦 Orders seeded successfully");
      return orders;
    } catch (error) {
      console.error("❌ Error seeding orders:", error);
      return [];
    }
  }

  static async seedPayments(orders: any[]) {
    try {
      console.log("💳 Seeding payments...");

      if (orders.length === 0) {
        console.log("⚠️ No orders found for payment seeding");
        return [];
      }

      const payments = [];
      for (const order of orders) {
        const payment = await Payment.create({
          order: order._id,
          customer: order.customer,
          amount: order.totalAmount,
          paymentMethod: "card",
          status: order.paymentStatus === "paid" ? "completed" : "pending",
          transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        });
        payments.push(payment);
        console.log(`✅ Created payment: ${payment._id}`);
      }

      console.log("💳 Payments seeded successfully");
      return payments;
    } catch (error) {
      console.error("❌ Error seeding payments:", error);
      return [];
    }
  }

  static async seedReviews(customers: any[], products: any[]) {
    try {
      console.log("⭐ Seeding reviews...");

      if (customers.length === 0 || products.length === 0) {
        console.log("⚠️ Missing customers or products for review seeding");
        return [];
      }

      const sampleReviews = [
        {
          product: products[0]._id,
          customer: customers[0]._id,
          rating: 5,
          title: "Excellent Phone!",
          comment:
            "Amazing phone with great camera quality and performance. Highly recommended!",
          isApproved: true,
        },
        {
          product: products[1]._id,
          customer: customers[1]._id,
          rating: 4,
          title: "Great Android Alternative",
          comment:
            "Solid phone with good features. The S Pen is really useful for productivity.",
          isApproved: true,
        },
        {
          product: products[3]._id,
          customer: customers[0]._id,
          rating: 5,
          title: "Best Headphones Ever",
          comment:
            "Incredible sound quality and noise cancellation. Perfect for work and travel.",
          isApproved: true,
        },
        {
          product: products[4]._id,
          customer: customers[1]._id,
          rating: 4,
          title: "Good Quality T-Shirt",
          comment: "Comfortable and well-made. The organic cotton feels great.",
          isApproved: true,
        },
      ];

      const reviews = [];
      for (const reviewData of sampleReviews) {
        const review = await Review.create(reviewData);
        reviews.push(review);
        console.log(`✅ Created review for product: ${review.product}`);
      }

      console.log("⭐ Reviews seeded successfully");
      return reviews;
    } catch (error) {
      console.error("❌ Error seeding reviews:", error);
      return [];
    }
  }

  static async seedNotifications(users: any[]) {
    try {
      console.log("🔔 Seeding notifications...");

      if (users.length === 0) {
        console.log("⚠️ No users found for notification seeding");
        return [];
      }

      const customers = users.filter((user) => user.role === "customer");
      const vendors = users.filter((user) => user.role === "vendor");

      const sampleNotifications = [
        {
          recipient: customers[0]._id,
          title: "Order Delivered",
          message:
            "Your order has been successfully delivered. Thank you for shopping with us!",
          type: "order",
          isRead: false,
        },
        {
          recipient: customers[0]._id,
          title: "Welcome to Our Store",
          message:
            "Welcome to our ecommerce platform! Explore our wide range of products.",
          type: "general",
          isRead: true,
        },
        {
          recipient: customers[1]._id,
          title: "Order Confirmed",
          message: "Your order has been confirmed and is being processed.",
          type: "order",
          isRead: false,
        },
        {
          recipient: vendors[0]._id,
          title: "New Order Received",
          message: "You have received a new order for iPhone 15 Pro Max.",
          type: "order",
          isRead: false,
        },
        {
          recipient: vendors[1]._id,
          title: "Product Review",
          message:
            "Your product Samsung Galaxy S24 Ultra received a new review.",
          type: "product",
          isRead: false,
        },
      ];

      const notifications = [];
      for (const notificationData of sampleNotifications) {
        const notification = await Notification.create(notificationData);
        notifications.push(notification);
        console.log(`✅ Created notification: ${notification.title}`);
      }

      console.log("🔔 Notifications seeded successfully");
      return notifications;
    } catch (error) {
      console.error("❌ Error seeding notifications:", error);
      return [];
    }
  }

  static async seedCarts(customers: any[], products: any[]) {
    try {
      console.log("🛒 Seeding shopping carts...");

      if (customers.length === 0 || products.length === 0) {
        console.log("⚠️ Missing customers or products for cart seeding");
        return [];
      }

      const sampleCarts = [
        {
          user: customers[1]._id, // Alice Customer
          items: [
            {
              product: products[2]._id, // MacBook Pro
              quantity: 1,
              price: products[2].price,
            },
            {
              product: products[4]._id, // T-Shirt
              quantity: 2,
              price: products[4].price,
            },
          ],
        },
      ];

      const carts = [];
      for (const cartData of sampleCarts) {
        const totalAmount = cartData.items.reduce(
          (total, item) => total + item.price * item.quantity,
          0,
        );
        const cart = await Cart.create({
          ...cartData,
          totalAmount,
        });
        carts.push(cart);
        console.log(`✅ Created cart for customer: ${cart.user}`);
      }

      console.log("🛒 Shopping carts seeded successfully");
      return carts;
    } catch (error) {
      console.error("❌ Error seeding carts:", error);
      return [];
    }
  }

  static async updateProductRatings(reviews: any[]) {
    try {
      console.log("📊 Updating product ratings...");

      // Group reviews by product
      const productReviews = reviews.reduce(
        (acc: Record<string, any[]>, review: any) => {
          const productId = review.product.toString();
          if (!acc[productId]) {
            acc[productId] = [];
          }
          acc[productId].push(review);
          return acc;
        },
        {},
      );

      // Update each product's rating
      for (const [productId, productReviewList] of Object.entries(
        productReviews,
      )) {
        const totalRating = (productReviewList as any[]).reduce(
          (sum: number, review: any) => sum + review.rating,
          0,
        );
        const averageRating = totalRating / (productReviewList as any[]).length;

        await Product.findByIdAndUpdate(productId, {
          "ratings.average": Math.round(averageRating * 10) / 10, // Round to 1 decimal place
          "ratings.count": (productReviewList as any[]).length,
        });

        console.log(`✅ Updated ratings for product: ${productId}`);
      }

      console.log("📊 Product ratings updated successfully");
    } catch (error) {
      console.error("❌ Error updating product ratings:", error);
    }
  }

  static async run(clearFirst = false) {
    try {
      console.log("🚀 Starting database seeding...\n");
      await this.connectDB();

      if (clearFirst) {
        await this.clearDatabase();
        console.log("");
      }

      // Seed data in order of dependencies
      const users = await this.seedUsers();
      console.log("");

      const adminUser = users.find((user) => user.role === "admin");
      if (!adminUser) {
        throw new Error("Admin user not found");
      }
      const categories = await this.seedCategories(adminUser._id);
      console.log("");

      const products = await this.seedProducts(users, categories);
      console.log("");

      const customers = users.filter((user) => user.role === "customer");
      const orders = await this.seedOrders(customers, products);
      console.log("");

      const payments = await this.seedPayments(orders);
      console.log("");

      const reviews = await this.seedReviews(customers, products);
      console.log("");

      await this.updateProductRatings(reviews);
      console.log("");

      const notifications = await this.seedNotifications(users);
      console.log("");

      const carts = await this.seedCarts(customers, products);
      console.log("");

      console.log("🎉 Database seeding completed successfully!\n");
      console.log("📋 Test Accounts Created:");
      console.log("👑 Admin: admin@ecommerce.com | Password: Admin123!");
      console.log("🏪 Vendor 1: vendor@ecommerce.com | Password: Vendor123!");
      console.log("🏪 Vendor 2: vendor2@ecommerce.com | Password: Vendor123!");
      console.log(
        "🛒 Customer 1: customer@ecommerce.com | Password: Customer123!",
      );
      console.log(
        "🛒 Customer 2: customer2@ecommerce.com | Password: Customer123!\n",
      );

      console.log("📊 Data Summary:");
      console.log(`👥 Users: ${users.length}`);
      console.log(`📂 Categories: ${categories.length}`);
      console.log(`🛍️ Products: ${products.length}`);
      console.log(`📦 Orders: ${orders.length}`);
      console.log(`💳 Payments: ${payments.length}`);
      console.log(`⭐ Reviews: ${reviews.length}`);
      console.log(`🔔 Notifications: ${notifications.length}`);
      console.log(`🛒 Carts: ${carts.length}\n`);
    } catch (error) {
      console.error("❌ Seeding failed:", error);
    } finally {
      await mongoose.connection.close();
      console.log("📦 Database connection closed");
      process.exit(0);
    }
  }
}

// Run seeder
const shouldClear = process.argv.includes("--clear");
DatabaseSeeder.run(shouldClear);
