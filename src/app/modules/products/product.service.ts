import Product from "./product.model";
import Category from "../categories/category.model";
import { IProduct } from "../../interfaces";
import { AppError, errorTypes } from "../../utils/errors";

export class ProductService {
  // Create a new product
  static async createProduct(
    productData: Partial<IProduct>,
    vendorId: string,
  ): Promise<IProduct> {
    // Verify category exists
    const categoryExists = await Category.findById(productData.category);
    if (!categoryExists) {
      throw new AppError("Category not found", errorTypes.NOT_FOUND);
    }

    // Check if SKU already exists
    const existingSku = await Product.findOne({ sku: productData.sku });
    if (existingSku) {
      throw new AppError(
        "Product with this SKU already exists",
        errorTypes.CONFLICT,
      );
    }

    const product = await Product.create({
      ...productData,
      vendor: vendorId,
    });

    const populatedProduct = await Product.findById(product._id)
      .populate("category", "name")
      .populate("vendor", "name email");
    if (!populatedProduct) {
      throw new AppError(
        "Failed to create product",
        errorTypes.INTERNAL_SERVER_ERROR,
      );
    }

    return populatedProduct;
  }

  // Get all products with filtering and pagination
  static async getAllProducts(
    page = 1,
    limit = 10,
    search?: string,
    category?: string,
    vendor?: string,
    minPrice?: number,
    maxPrice?: number,
    isActive?: boolean,
    sortBy?: string,
    sortOrder?: "asc" | "desc",
  ): Promise<{
    products: IProduct[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const filter: Record<string, unknown> = {};

    if (typeof isActive === "boolean") {
      filter.isActive = isActive;
    }

    if (category) {
      filter.category = category;
    }

    if (vendor) {
      filter.vendor = vendor;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) {
        (filter.price as Record<string, unknown>).$gte = minPrice;
      }
      if (maxPrice !== undefined) {
        (filter.price as Record<string, unknown>).$lte = maxPrice;
      }
    }

    if (search) {
      filter.$text = { $search: search };
    }

    const skip = (page - 1) * limit;

    // Build sort object
    const sort: Record<string, 1 | -1> = {};
    if (sortBy) {
      sort[sortBy] = sortOrder === "desc" ? -1 : 1;
    } else {
      sort.createdAt = -1; // Default sort by newest
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name")
        .populate("vendor", "name email")
        .skip(skip)
        .limit(limit)
        .sort(sort),
      Product.countDocuments(filter),
    ]);

    return {
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get product by ID
  static async getProductById(productId: string): Promise<IProduct> {
    const product = await Product.findById(productId)
      .populate("category", "name description")
      .populate("vendor", "name email");

    if (!product) {
      throw new AppError("Product not found", errorTypes.NOT_FOUND);
    }

    return product;
  }

  // Update product
  static async updateProduct(
    productId: string,
    updateData: Partial<IProduct>,
    userId: string,
    userRole: string,
  ): Promise<IProduct> {
    const existingProduct = await Product.findById(productId);
    if (!existingProduct) {
      throw new AppError("Product not found", errorTypes.NOT_FOUND);
    }

    // Check if vendor can update this product (vendors can only update their own products)
    if (userRole === "vendor" && existingProduct.vendor !== userId) {
      throw new AppError(
        "You can only update your own products",
        errorTypes.FORBIDDEN,
      );
    }

    // Verify category exists if being updated
    if (updateData.category) {
      const categoryExists = await Category.findById(updateData.category);
      if (!categoryExists) {
        throw new AppError("Category not found", errorTypes.NOT_FOUND);
      }
    }

    // Check SKU uniqueness if being updated
    if (updateData.sku && updateData.sku !== existingProduct.sku) {
      const existingSku = await Product.findOne({
        sku: updateData.sku,
        _id: { $ne: productId },
      });
      if (existingSku) {
        throw new AppError(
          "Product with this SKU already exists",
          errorTypes.CONFLICT,
        );
      }
    }

    const product = await Product.findByIdAndUpdate(
      productId,
      { $set: updateData },
      { new: true, runValidators: true },
    )
      .populate("category", "name")
      .populate("vendor", "name email");

    if (!product) {
      throw new AppError("Product not found", errorTypes.NOT_FOUND);
    }

    return product;
  }

  // Delete product
  static async deleteProduct(
    productId: string,
    userId: string,
    userRole: string,
  ): Promise<void> {
    const existingProduct = await Product.findById(productId);
    if (!existingProduct) {
      throw new AppError("Product not found", errorTypes.NOT_FOUND);
    }

    // Check if vendor can delete this product (vendors can only delete their own products)
    if (userRole === "vendor" && existingProduct.vendor !== userId) {
      throw new AppError(
        "You can only delete your own products",
        errorTypes.FORBIDDEN,
      );
    }

    await Product.findByIdAndDelete(productId);
  }

  // Get products by vendor
  static async getProductsByVendor(
    vendorId: string,
    page = 1,
    limit = 10,
    isActive?: boolean,
  ): Promise<{
    products: IProduct[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const filter: Record<string, unknown> = { vendor: vendorId };

    if (typeof isActive === "boolean") {
      filter.isActive = isActive;
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name")
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Product.countDocuments(filter),
    ]);

    return {
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get products by category
  static async getProductsByCategory(
    categoryId: string,
    page = 1,
    limit = 10,
    isActive = true,
  ): Promise<{
    products: IProduct[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const filter: Record<string, unknown> = {
      category: categoryId,
      isActive,
    };

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("vendor", "name")
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Product.countDocuments(filter),
    ]);

    return {
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Toggle product status
  static async toggleProductStatus(productId: string): Promise<IProduct> {
    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError("Product not found", errorTypes.NOT_FOUND);
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      { isActive: !product.isActive },
      { new: true },
    )
      .populate("category", "name")
      .populate("vendor", "name email");

    return updatedProduct!;
  }

  // Update product rating
  static async updateProductRating(
    productId: string,
    newRating: number,
    reviewCount: number,
  ): Promise<void> {
    await Product.findByIdAndUpdate(productId, {
      averageRating: newRating,
      totalReviews: reviewCount,
    });
  }

  // Reduce stock
  static async reduceStock(productId: string, quantity: number): Promise<void> {
    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError("Product not found", errorTypes.NOT_FOUND);
    }

    if (product.stock < quantity) {
      throw new AppError("Insufficient stock", errorTypes.VALIDATION_ERROR);
    }

    await Product.findByIdAndUpdate(productId, {
      $inc: { stock: -quantity },
    });
  }

  // Increase stock
  static async increaseStock(
    productId: string,
    quantity: number,
  ): Promise<void> {
    await Product.findByIdAndUpdate(productId, {
      $inc: { stock: quantity },
    });
  }
}
