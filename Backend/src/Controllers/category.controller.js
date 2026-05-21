import asyncHandler from "../utils/asyncHandler.js";
import apiResponse from "../utils/apiResponse.js";
import apiError from "../utils/apiError.js";
import  Category from "../models/category.model.js";


const createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;

  const exists = await Category.findOne({ name: name.trim() });
  if (exists) {
    throw new apiError(400, "Category already exists");
  }

  const category = await Category.create({
    name,
    createdBy: req.user._id,
  });

  return res
    .status(201)
    .json(new apiResponse(201, category, "Category created successfully"));
});


const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find()
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        { count: categories.length, data: categories },
        "Categories fetched successfully"
      )
    );
});

export { createCategory, getCategories };
