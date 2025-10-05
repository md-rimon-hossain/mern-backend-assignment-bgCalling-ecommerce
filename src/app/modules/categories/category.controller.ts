import { Request, Response } from "express";
import { CategoryService } from "./category.service";
import { catchAsync } from "../../utils/errors";
import { IApiResponse } from "../../interfaces";

export class CategoryController {
  // Create a new category
  static createCategory = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const result = await CategoryService.createCategory(req.body, userId);

    const response: IApiResponse = {
      success: true,
      message: "Category created successfully",
      data: result,
    };

    res.status(201).json(response);
  });

  // Get all categories
  static getAllCategories = catchAsync(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const isActive =
      req.query.isActive === "true"
        ? true
        : req.query.isActive === "false"
          ? false
          : undefined;

    const result = await CategoryService.getAllCategories(
      page,
      limit,
      search,
      isActive,
    );

    const response: IApiResponse = {
      success: true,
      message: "Categories retrieved successfully",
      data: result.categories,
      meta: {
        page: result.page,
        limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };

    res.status(200).json(response);
  });

  // Get category by ID
  static getCategoryById = catchAsync(async (req: Request, res: Response) => {
    const { categoryId } = req.params;
    const result = await CategoryService.getCategoryById(categoryId);

    const response: IApiResponse = {
      success: true,
      message: "Category retrieved successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Update category
  static updateCategory = catchAsync(async (req: Request, res: Response) => {
    const { categoryId } = req.params;
    const result = await CategoryService.updateCategory(categoryId, req.body);

    const response: IApiResponse = {
      success: true,
      message: "Category updated successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Delete category
  static deleteCategory = catchAsync(async (req: Request, res: Response) => {
    const { categoryId } = req.params;
    await CategoryService.deleteCategory(categoryId);

    const response: IApiResponse = {
      success: true,
      message: "Category deleted successfully",
    };

    res.status(200).json(response);
  });

  // Get categories for dropdown
  static getCategoriesForDropdown = catchAsync(
    async (req: Request, res: Response) => {
      const result = await CategoryService.getCategoriesForDropdown();

      const response: IApiResponse = {
        success: true,
        message: "Categories retrieved successfully",
        data: result,
      };

      res.status(200).json(response);
    },
  );

  // Toggle category status
  static toggleCategoryStatus = catchAsync(
    async (req: Request, res: Response) => {
      const { categoryId } = req.params;
      const result = await CategoryService.toggleCategoryStatus(categoryId);

      const response: IApiResponse = {
        success: true,
        message: "Category status updated successfully",
        data: result,
      };

      res.status(200).json(response);
    },
  );
}
