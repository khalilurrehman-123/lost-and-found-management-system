import mongoose from "mongoose"

const claimSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },

    claimant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    proofDescription: {
      type: String,
      required: true,
    },

    proofDocument: {
      type: String,
    },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    reviewedAt: {
      type: Date,
    },

    adminNotes: {
      type: String,
    },
  },
  { timestamps: true }
);

const Claim = mongoose.model("Claim", claimSchema)
export default Claim;
