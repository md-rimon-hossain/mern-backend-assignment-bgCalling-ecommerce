import { Request, Response } from "express";
import { ProductService } from "./product.service";
import { catchAsync } from "../../utils/errors";
import { IApiResponse } from "../../interfaces";

export class ProductController {
  // Create a new product
  static createProduct = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const result = await ProductService.createProduct(req.body, userId);

    const response: IApiResponse = {
      success: true,
      message: "Product created successfully",
      data: result,
    };

    res.status(201).json(response);
  });

  // Get all products
  static getAllProducts = catchAsync(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const category = req.query.category as string;
    const vendor = req.query.vendor as string;
    const minPrice = req.query.minPrice
      ? parseFloat(req.query.minPrice as string)
      : undefined;
    const maxPrice = req.query.maxPrice
      ? parseFloat(req.query.maxPrice as string)
      : undefined;
    const isActive =
      req.query.isActive === "true"
        ? true
        : req.query.isActive === "false"
          ? false
          : undefined;
    const sortBy = req.query.sortBy as string;
    const sortOrder = (req.query.sortOrder as "asc" | "desc") || "desc";

    const result = await ProductService.getAllProducts(
      page,
      limit,
      search,
      category,
      vendor,
      minPrice,
      maxPrice,
      isActive,
      sortBy,
      sortOrder,
    );

    const response: IApiResponse = {
      success: true,
      message: "Products retrieved successfully",
      data: result.products,
      meta: {
        page: result.page,
        limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };

    res.status(200).json(response);
  });

  // Get product by ID
  static getProductById = catchAsync(async (req: Request, res: Response) => {
    const { productId } = req.params;
    const result = await ProductService.getProductById(productId);

    const response: IApiResponse = {
      success: true,
      message: "Product retrieved successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Update product
  static updateProduct = catchAsync(async (req: Request, res: Response) => {
    const { productId } = req.params;
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    if (!userId || !userRole) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const result = await ProductService.updateProduct(
      productId,
      req.body,
      userId,
      userRole,
    );

    const response: IApiResponse = {
      success: true,
      message: "Product updated successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Delete product
  static deleteProduct = catchAsync(async (req: Request, res: Response) => {
    const { productId } = req.params;
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    if (!userId || !userRole) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    await ProductService.deleteProduct(productId, userId, userRole);

    const response: IApiResponse = {
      success: true,
      message: "Product deleted successfully",
    };

    res.status(200).json(response);
  });

  // Get products by vendor
  static getProductsByVendor = catchAsync(
    async (req: Request, res: Response) => {
      const { vendorId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const isActive =
        req.query.isActive === "true"
          ? true
          : req.query.isActive === "false"
            ? false
            : undefined;

      const result = await ProductService.getProductsByVendor(
        vendorId,
        page,
        limit,
        isActive,
      );

      const response: IApiResponse = {
        success: true,
        message: "Vendor products retrieved successfully",
        data: result.products,
        meta: {
          page: result.page,
          limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      };

      res.status(200).json(response);
    },
  );

  // Get my products (for vendors)
  static getMyProducts = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const isActive =
      req.query.isActive === "true"
        ? true
        : req.query.isActive === "false"
          ? false
          : undefined;

    const result = await ProductService.getProductsByVendor(
      userId,
      page,
      limit,
      isActive,
    );

    const response: IApiResponse = {
      success: true,
      message: "Your products retrieved successfully",
      data: result.products,
      meta: {
        page: result.page,
        limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };

    res.status(200).json(response);
  });

  // Get products by category
  static getProductsByCategory = catchAsync(
    async (req: Request, res: Response) => {
      const { categoryId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const isActive = req.query.isActive !== "false"; // Default to true

      const result = await ProductService.getProductsByCategory(
        categoryId,
        page,
        limit,
        isActive,
      );

      const response: IApiResponse = {
        success: true,
        message: "Category products retrieved successfully",
        data: result.products,
        meta: {
          page: result.page,
          limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      };

      res.status(200).json(response);
    },
  );

  // Toggle product status
  static toggleProductStatus = catchAsync(
    async (req: Request, res: Response) => {
      const { productId } = req.params;
      const result = await ProductService.toggleProductStatus(productId);

      const response: IApiResponse = {
        success: true,
        message: "Product status updated successfully",
        data: result,
      };

      res.status(200).json(response);
    },
  );
}
