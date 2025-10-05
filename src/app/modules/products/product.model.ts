import mongoose, { Schema, Model } from "mongoose";
import { IProduct } from "../../interfaces";

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [200, "Product name cannot be more than 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      maxlength: [2000, "Description cannot be more than 2000 characters"],
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    discountPrice: {
      type: Number,
      min: [0, "Discount price cannot be negative"],
      validate: {
        validator: function (this: IProduct, value: number) {
          return !value || value < this.price;
        },
        message: "Discount price must be less than regular price",
      },
    },
    category: {
      type: String,
      required: [true, "Product category is required"],
    },
    vendor: {
      type: String,
      required: [true, "Product vendor is required"],
    },
    images: {
      type: [String],
      required: [true, "At least one product image is required"],
      validate: {
        validator: function (value: string[]) {
          return value && value.length > 0;
        },
        message: "At least one product image is required",
      },
    },
    stock: {
      type: Number,
      required: [true, "Product stock is required"],
      min: [0, "Stock cannot be negative"],
    },
    sku: {
      type: String,
      required: [true, "Product SKU is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    specifications: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
    },
    tags: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be negative"],
      max: [5, "Rating cannot be more than 5"],
    },
    totalReviews: {
      type: Number,
      default: 0,
      min: [0, "Total reviews cannot be negative"],
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for performance
productSchema.index({ name: "text", description: "text", tags: "text" });
productSchema.index({ category: 1 });
productSchema.index({ vendor: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ price: 1 });
productSchema.index({ averageRating: -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ sku: 1 });

// Virtual for effective price (considering discount)
productSchema.virtual("effectivePrice").get(function () {
  return this.discountPrice && this.discountPrice > 0
    ? this.discountPrice
    : this.price;
});

// Virtual for discount percentage
productSchema.virtual("discountPercentage").get(function () {
  if (!this.discountPrice || this.discountPrice <= 0) return 0;
  return Math.round(((this.price - this.discountPrice) / this.price) * 100);
});

// Virtual for stock status
productSchema.virtual("stockStatus").get(function () {
  if (this.stock === 0) return "out_of_stock";
  if (this.stock <= 5) return "low_stock";
  return "in_stock";
});

// Ensure virtuals are included in JSON output
productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

const Product: Model<IProduct> = mongoose.model<IProduct>(
  "Product",
  productSchema,
);

export default Product;
