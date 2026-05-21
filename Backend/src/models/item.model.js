import mongoose from "mongoose";

// ─────────────────────────────────────────────
// Location Schema
// ─────────────────────────────────────────────
const locationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: undefined,
      validate: {
        validator: (arr) =>
          !arr || arr.length === 0 || arr.length === 2,
        message: "Coordinates must be [longitude, latitude]",
      },
    },
  },
  { _id: false }
);

// ─────────────────────────────────────────────
// Item Schema
// ─────────────────────────────────────────────
const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: ["lost", "found"],
      required: true,
      lowercase: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },

    images: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: "Max 5 images allowed",
      },
    },

    location: {
      type: locationSchema,
      default: undefined,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─────────────────────────────────────────────
// Indexes
// ─────────────────────────────────────────────
itemSchema.index({ location: "2dsphere" }, { sparse: true });
itemSchema.index({ status: 1, category: 1 });
itemSchema.index({ user: 1, createdAt: -1 });
itemSchema.index({ createdAt: -1 });
itemSchema.index({ title: "text", description: "text" });

// ─────────────────────────────────────────────
// Safe Validation Hook (NO next() USED)
// ─────────────────────────────────────────────
itemSchema.pre("save", function () {
  if (!this.location?.coordinates) return;

  const [lng, lat] = this.location.coordinates;

  if (lng < -180 || lng > 180) {
    throw new Error("Longitude must be between -180 and 180");
  }

  if (lat < -90 || lat > 90) {
    throw new Error("Latitude must be between -90 and 90");
  }
});

// ─────────────────────────────────────────────
// Virtuals
// ─────────────────────────────────────────────
itemSchema.virtual("isLost").get(function () {
  return this.status === "lost";
});

itemSchema.virtual("isFound").get(function () {
  return this.status === "found";
});

// ─────────────────────────────────────────────
// Instance Methods
// ─────────────────────────────────────────────
itemSchema.methods.addImage = async function (url) {
  if (this.images.length >= 5) {
    throw new Error("Maximum 5 images allowed");
  }

  this.images.push(url);
  return this.save();
};

// ─────────────────────────────────────────────
// Static Methods
// ─────────────────────────────────────────────
itemSchema.statics.findNear = function (coordinates, maxDistance = 5000) {
  return this.find({
    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates,
        },
        $maxDistance: maxDistance,
      },
    },
  });
};

itemSchema.statics.findByStatus = function (status, category = null) {
  const query = { status };
  if (category) query.category = category;

  return this.find(query).sort({ createdAt: -1 });
};

itemSchema.statics.textSearch = function (searchTerm) {
  return this.find(
    { $text: { $search: searchTerm } },
    { score: { $meta: "textScore" } }
  ).sort({ score: { $meta: "textScore" } });
};

// ─────────────────────────────────────────────
// Model Export
// ─────────────────────────────────────────────
const Item = mongoose.model("Item", itemSchema);

export default Item;