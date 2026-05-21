import mongoose from "mongoose"

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: ["Match Found", "Claim Update", "System Alert", "Reminder"],
      required: true,
    },

    title: { type: String, required: true },
    message: { type: String, required: true },

    isRead: {
      type: Boolean,
      default: false,
    },

    // Optional: Link to the specific item involved
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
    },

    claim: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Claim",
    },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1 });

const Notification = mongoose.model("Notification", notificationSchema)
export default Notification;
