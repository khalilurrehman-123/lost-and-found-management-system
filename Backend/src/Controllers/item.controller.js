import Item          from "../models/item.model.js";
import asyncHandler  from "../utils/asyncHandler.js";
import apiResponse   from "../utils/apiResponse.js";
import apiError      from "../utils/apiError.js";
import { deleteImages } from "../utils/cloudinaryHelper.js";
import { findMatches }  from "../utils/matchItems.js";


// ─────────────────────────────────────────────
//  CREATE ITEM
// ─────────────────────────────────────────────
const createItem = asyncHandler(async (req, res) => {
  const { title, description, category, status, location } = req.body;

  if (!title || !description || !status) {
    throw new apiError(400, "Title, description and status are required");
  }

  let images = [];
  if (req.files && Array.isArray(req.files)) {
    images = req.files.map((f) => f.path || f.secure_url);
  }

  const item = await Item.create({
    title,
    description,
    category,
    status,
    location: location
      ? typeof location === "string"
        ? JSON.parse(location)
        : location
      : undefined,
    images,
    user: req.user._id,
  });

  findMatches(item).catch((err) =>
    console.error("Background match error:", err.message)
  );

  return res
    .status(201)
    .json(new apiResponse(201, item, "Item created successfully"));
});


// ─────────────────────────────────────────────
//  GET ALL ITEMS  (paginated)
// ─────────────────────────────────────────────
const getItems = asyncHandler(async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip  = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Item.find()
      .populate("user", "_id username email")        // ✅ FIXED: added _id
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    Item.countDocuments(),
  ]);

  return res.status(200).json(
    new apiResponse(200, {
      items,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    }, "Items fetched successfully")
  );
});


// ─────────────────────────────────────────────
//  GET SINGLE ITEM BY ID
// ─────────────────────────────────────────────
const getItemById = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id)
    .populate("user", "_id username email")          // ✅ FIXED: added _id
    .populate("category", "name");

  if (!item) {
    throw new apiError(404, "Item not found");
  }

  return res
    .status(200)
    .json(new apiResponse(200, item, "Item fetched successfully"));
});


// ─────────────────────────────────────────────
//  UPDATE ITEM
// ─────────────────────────────────────────────
const updateItem = asyncHandler(async (req, res) => {
  let item = await Item.findById(req.params.id);

  if (!item) throw new apiError(404, "Item not found");

  if (
    item.user.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    throw new apiError(403, "You are not authorized to update this item");
  }

  const { title, description, category, status, location } = req.body;

  let images = item.images;

  if (req.files && req.files.length > 0) {
    await deleteImages(item.images);
    images = req.files.map((file) => file.path);
  }

  let parsedLocation = item.location;
  if (location) {
    parsedLocation =
      typeof location === "string" ? JSON.parse(location) : location;
  }

  item = await Item.findByIdAndUpdate(
    req.params.id,
    {
      title,
      description,
      category,
      status,
      images,
      location: parsedLocation,
    },
    { new: true, runValidators: true }
  )
    .populate("user", "_id username email")          // ✅ FIXED: added _id
    .populate("category", "name");

  return res
    .status(200)
    .json(new apiResponse(200, item, "Item updated successfully"));
});


// ─────────────────────────────────────────────
//  DELETE ITEM
// ─────────────────────────────────────────────
const deleteItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) throw new apiError(404, "Item not found");

  if (
    item.user.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    throw new apiError(403, "You are not authorized to delete this item");
  }

  if (item.images.length > 0) {
    await deleteImages(item.images);
  }

  await item.deleteOne();

  return res
    .status(200)
    .json(new apiResponse(200, null, "Item deleted successfully"));
});


// ─────────────────────────────────────────────
//  SEARCH ITEMS
// ─────────────────────────────────────────────
const searchItems = asyncHandler(async (req, res) => {
  const { lat, lng, radius, category, status } = req.query;

  const limit = parseInt(req.query.limit) || 50;
  const page  = parseInt(req.query.page)  || 1;
  const skip  = (page - 1) * limit;

  const query = {};

  if (lat && lng) {
    const radiusInMeters = Number(radius) || 5000;

    query.location = {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [parseFloat(lng), parseFloat(lat)],
        },
        $maxDistance: radiusInMeters,
      },
    };
  }

  if (category) {
    query.category = category;
  }

  if (status && ["lost", "found"].includes(status)) {
    query.status = status;
  }

  const [items, total] = await Promise.all([
    Item.find(query)
      .populate("user", "_id username email")        // ✅ FIXED: added _id
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    Item.countDocuments(query),
  ]);

  if (!items || items.length === 0) {
    throw new apiError(404, "No items found");
  }

  return res.status(200).json(
    new apiResponse(200, {
      items,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    }, "Items fetched successfully")
  );
});


export { createItem, getItems, getItemById, updateItem, deleteItem, searchItems };