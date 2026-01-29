import mongoose from "mongoose";

const channelSchema = new mongoose.Schema(
  {
    channelName: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    subscribers: {
      type: Number,
      default: 0,
    },
    channelBanner: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const Channel =
  mongoose.models.Channel || mongoose.model("Channel", channelSchema);

export default Channel;
