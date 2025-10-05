import Category from "./category.model";
import { ICategory } from "../../interfaces";
import { AppError, errorTypes } from "../../utils/errors";

export class CategoryService {
  // Create a new category
  static async createCategory(
    categoryData: Partial<ICategory>,
    createdBy: string,
  ): Promise<ICategory> {
    const existingCategory = await Category.findOne({
      name: new RegExp(`^${categoryData.name}$`, "i"),
    });

    if (existingCategory) {
      throw new AppError(
        "Category with this name already exists",
        errorTypes.CONFLICT,
      );
    }

    const category = await Category.create({
      ...categoryData,
      createdBy,
    });

    return category;
  }

  // Get all categories
  static async getAllCategories(
    page = 1,
    limit = 10,
    search?: string,
    isActive?: boolean,
  ): Promise<{
    categories: ICategory[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const filter: Record<string, unknown> = {};

    if (typeof isActive === "boolean") {
      filter.isActive = isActive;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [categories, total] = await Promise.all([
      Category.find(filter)
        .populate("createdBy", "name email")
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Category.countDocuments(filter),
    ]);

    return {
      categories,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get category by ID
  static async getCategoryById(categoryId: string): Promise<ICategory> {
    const category = await Category.findById(categoryId).populate(
      "createdBy",
      "name email",
    );

    if (!category) {
      throw new AppError("Category not found", errorTypes.NOT_FOUND);
    }

    return category;
  }

  // Update category
  static async updateCategory(
    categoryId: string,
    updateData: Partial<ICategory>,
  ): Promise<ICategory> {
    // Check if category exists
    const existingCategory = await Category.findById(categoryId);
    if (!existingCategory) {
      throw new AppError("Category not found", errorTypes.NOT_FOUND);
    }

    // Check if name already exists (if updating name)
    if (updateData.name && updateData.name !== existingCategory.name) {
      const nameExists = await Category.findOne({
        name: new RegExp(`^${updateData.name}$`, "i"),
        _id: { $ne: categoryId },
      });

      if (nameExists) {
        throw new AppError(
          "Category with this name already exists",
          errorTypes.CONFLICT,
        );
      }
    }

    const category = await Category.findByIdAndUpdate(
      categoryId,
      { $set: updateData },
      { new: true, runValidators: true },
    ).populate("createdBy", "name email");

    if (!category) {
      throw new AppError("Category not found", errorTypes.NOT_FOUND);
    }

    return category;
  }

  // Delete category
  static async deleteCategory(categoryId: string): Promise<void> {
    // First check if category has any products
    // This will be implemented when we have the Product model
    // For now, we'll just delete the category

    const category = await Category.findByIdAndDelete(categoryId);
    if (!category) {
      throw new AppError("Category not found", errorTypes.NOT_FOUND);
    }
  }

  // Get categories for dropdown (active only)
  static async getCategoriesForDropdown(): Promise<
    Pick<ICategory, "_id" | "name">[]
  > {
    const categories = await Category.find(
      { isActive: true },
      { _id: 1, name: 1 },
    ).sort({ name: 1 });

    return categories;
  }

  // Toggle category status
  static async toggleCategoryStatus(categoryId: string): Promise<ICategory> {
    const category = await Category.findById(categoryId);
    if (!category) {
      throw new AppError("Category not found", errorTypes.NOT_FOUND);
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      categoryId,
      { isActive: !category.isActive },
      { new: true },
    ).populate("createdBy", "name email");

    return updatedCategory!;
  }
}
