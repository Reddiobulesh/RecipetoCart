const Product = require("../models/Product");
const Category = require("../models/Category");

// Create a new product
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      discountPrice,
      category,
      image,
      unit,
      stock,
    } = req.body;

    if (
      !name ||
      typeof name !== "string" ||
      !name.trim() ||
      price === undefined ||
      !category
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, price and category are required",
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid product price",
      });
    }

    if (
      discountPrice !== undefined &&
      discountPrice !== null &&
      discountPrice !== "" &&
      (!Number.isFinite(Number(discountPrice)) ||
        Number(discountPrice) < 0 ||
        Number(discountPrice) >= Number(price))
    ) {
      return res.status(400).json({
        success: false,
        message: "Discount price must be less than the original price",
      });
    }

    const categoryExists = await Category.findOne({
      _id: category,
      isActive: true,
    });

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category not found or inactive",
      });
    }

    const product = await Product.create({
      name: name.trim(),
      description,
      price: Number(price),
      discountPrice:
        discountPrice === undefined || discountPrice === ""
          ? null
          : Number(discountPrice),
      category,
      image,
      unit,
      stock: stock === undefined ? 0 : Number(stock),
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create product",
      error: error.message,
    });
  }
};

// Get all available products (supports search, category, lowStock, includeUnavailable)
const getProducts = async (req, res) => {
  try {
    const { search, category, lowStock, includeUnavailable } = req.query;
    const filter = {};

    if (includeUnavailable !== "true") {
      filter.isAvailable = true;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ name: regex }, { description: regex }];
    }

    if (category && category.trim() && category !== "all") {
      const trimmed = category.trim();
      if (/^[0-9a-fA-F]{24}$/.test(trimmed)) {
        filter.category = trimmed;
      } else {
        const matchedCat = await Category.findOne({
          name: new RegExp(`^${trimmed}$`, "i"),
        });
        if (matchedCat) {
          filter.category = matchedCat._id;
        } else {
          return res.status(200).json({
            success: true,
            count: 0,
            products: [],
          });
        }
      }
    }

    if (lowStock === "true") {
      filter.stock = { $lte: 5 };
    }

    const products = await Product.find(filter)
      .populate("category", "name")
      .populate("owner", "name restaurantName shopName restaurantAddress shopAddress phone role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

// Get single product by ID
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category", "name")
      .populate("owner", "name restaurantName shopName restaurantAddress shopAddress phone role");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
      error: error.message,
    });
  }
};

// Get all registered active partner stores & restaurants
const getActiveStores = async (req, res) => {
  try {
    const User = require("../models/User");
    const partners = await User.find({
      role: { $in: ["restaurant", "shop"] },
      isActive: { $ne: false },
    }).select("name email role restaurantName restaurantAddress shopName shopAddress phone");

    const stores = await Promise.all(
      partners.map(async (p) => {
        const productCount = await Product.countDocuments({
          owner: p._id,
          isAvailable: true,
        });
        const isRestaurant = p.role === "restaurant";
        return {
          id: p._id,
          role: p.role,
          name: isRestaurant
            ? p.restaurantName || p.name
            : p.shopName || p.name,
          address: isRestaurant
            ? p.restaurantAddress || "Silk Board, Bangalore"
            : p.shopAddress || "Silk Board, Bangalore",
          ownerName: p.name,
          email: p.email,
          phone: p.phone,
          productCount,
          isOpen: true,
        };
      })
    );

    return res.status(200).json({
      success: true,
      stores,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch stores",
      error: error.message,
    });
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const updates = { ...req.body };

    // Do not allow direct updates to internal fields
    delete updates._id;
    delete updates.__v;
    delete updates.createdAt;
    delete updates.updatedAt;

    if (updates.name !== undefined) {
      if (typeof updates.name !== "string" || !updates.name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Product name cannot be empty",
        });
      }
      updates.name = updates.name.trim();
    }

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);

      if (!Number.isFinite(updates.price) || updates.price < 0) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid price",
        });
      }
    }

    if (updates.discountPrice !== undefined) {
      updates.discountPrice =
        updates.discountPrice === null || updates.discountPrice === ""
          ? null
          : Number(updates.discountPrice);

      if (
        updates.discountPrice !== null &&
        (!Number.isFinite(updates.discountPrice) || updates.discountPrice < 0)
      ) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid discount price",
        });
      }
    }

    if (updates.stock !== undefined) {
      updates.stock = Number(updates.stock);

      if (!Number.isInteger(updates.stock) || updates.stock < 0) {
        return res.status(400).json({
          success: false,
          message: "Stock must be a non-negative whole number",
        });
      }
    }

    if (updates.category !== undefined) {
      const categoryExists = await Category.findOne({
        _id: updates.category,
        isActive: true,
      });

      if (!categoryExists) {
        return res.status(404).json({
          success: false,
          message: "Category not found or inactive",
        });
      }
    }

    const currentProduct = await Product.findById(id);

    if (!currentProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const finalPrice =
      updates.price !== undefined ? updates.price : currentProduct.price;

    const finalDiscount =
      updates.discountPrice !== undefined
        ? updates.discountPrice
        : currentProduct.discountPrice;

    if (finalDiscount !== null && finalDiscount >= finalPrice) {
      return res.status(400).json({
        success: false,
        message: "Discount price must be less than the original price",
      });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true },
    ).populate("category", "name");

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update product",
      error: error.message,
    });
  }
};

// Delete product (soft delete)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isAvailable: false },
      { new: true },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product removed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
      error: error.message,
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  getActiveStores,
  updateProduct,
  deleteProduct,
};
