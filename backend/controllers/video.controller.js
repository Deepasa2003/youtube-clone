import cloudinary from "../config/cloudinary.js";
import Video from "../models/Video.js";
import Channel from "../models/Channel.js";

/**
 * @desc    Upload a video
 * @route   POST /api/video/upload
 * @access  Private
 */
export const uploadVideo = async (req, res) => {
  try {
    const { title, description, channelId } = req.body;

    // 1️⃣ Validate basic fields
    if (!title || !channelId) {
      return res.status(400).json({
        message: "Title and Channel ID are required",
      });
    }

    // 2️⃣ Check files existence (VERY IMPORTANT)
    const videoFile = req.files?.video?.[0];
    const thumbnailFile = req.files?.thumbnail?.[0];

    if (!videoFile || !thumbnailFile) {
      return res.status(400).json({
        message: "Video file and thumbnail file are required",
      });
    }

    // 3️⃣ Check channel ownership
    const channel = await Channel.findById(channelId);
    if (!channel) {
      return res.status(404).json({
        message: "Channel not found",
      });
    }

    if (channel.owner.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not allowed to upload to this channel",
      });
    }

    // 4️⃣ Upload video to Cloudinary
    const videoUpload = await cloudinary.uploader.upload(
      videoFile.path,
      {
        resource_type: "video",
        folder: "youtube_clone/videos",
      }
    );

    // 5️⃣ Upload thumbnail to Cloudinary
    const thumbnailUpload = await cloudinary.uploader.upload(
      thumbnailFile.path,
      {
        folder: "youtube_clone/thumbnails",
      }
    );

    // 6️⃣ Save video in DB
    const video = await Video.create({
      title,
      description,
      videoUrl: videoUpload.secure_url,
      thumbnailUrl: thumbnailUpload.secure_url,
      channel: channelId,
    });

    // 7️⃣ Success response
    res.status(201).json({
      message: "Video uploaded successfully",
      video,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: error.message,
    });
  }
};
