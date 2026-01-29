import Channel from "../models/channel.js";
import Subscription from "../models/Subscription.js";


/**
 * @desc    Create a channel (One channel per user)
 * @route   POST /api/channel
 * @access  Private
 */
export const createChannel = async (req, res) => {
  try {
    const { channelName, description, channelBanner } = req.body;

    if (!channelName) {
      return res.status(400).json({
        message: "Channel name is required",
      });
    }

    // Check if user already has a channel
    const existingChannel = await Channel.findOne({ owner: req.user.id });
    if (existingChannel) {
      return res.status(400).json({
        message: "You already have a channel",
      });
    }

    const channel = await Channel.create({
      channelName,
      description,
      channelBanner,
      owner: req.user.id,
    });

    res.status(201).json({
      message: "Channel created successfully",
      channel,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

/**
 * @desc    Get logged-in user's channel
 * @route   GET /api/channel/me
 * @access  Private
 */
export const getMyChannel = async (req, res) => {
  try {
    const channel = await Channel.findOne({ owner: req.user.id }).populate(
      "owner",
      "username email"
    );

    if (!channel) {
      return res.status(404).json({
        message: "Channel not found",
      });
    }

    res.status(200).json(channel);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

/**
 * @desc    Get channel by ID (Public)
 * @route   GET /api/channel/:id
 * @access  Public
 */
export const getChannelById = async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id).populate(
      "owner",
      "username email"
    );

    if (!channel) {
      return res.status(404).json({
        message: "Channel not found",
      });
    }

    res.status(200).json(channel);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

/**
 * @desc    Update channel details
 * @route   PUT /api/channel/update
 * @access  Private
 */
export const updateChannel = async (req, res) => {
  try {
    const { channelName, description, channelBanner } = req.body;

    // Find channel of logged-in user
    const channel = await Channel.findOne({ owner: req.user.id });

    if (!channel) {
      return res.status(404).json({
        message: "Channel not found",
      });
    }

    // Update only if values are provided
    if (channelName) channel.channelName = channelName;
    if (description) channel.description = description;
    if (channelBanner) channel.channelBanner = channelBanner;

    await channel.save();

    res.status(200).json({
      message: "Channel updated successfully",
      channel,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

/**
 * @desc    Subscribe / Unsubscribe channel
 * @route   POST /api/channel/subscribe/:id
 * @access  Private
 */
export const toggleSubscribe = async (req, res) => {
  try {
    const channelId = req.params.id;
    const userId = req.user.id;

    // Prevent subscribing to own channel
    const channel = await Channel.findById(channelId);
    if (!channel) {
      return res.status(404).json({ message: "Channel not found" });
    }

    if (channel.owner.toString() === userId) {
      return res
        .status(400)
        .json({ message: "You cannot subscribe to your own channel" });
    }

    const existingSubscription = await Subscription.findOne({
      subscriber: userId,
      channel: channelId,
    });

    // UNSUBSCRIBE
    if (existingSubscription) {
      await existingSubscription.deleteOne();
      channel.subscribers -= 1;
      await channel.save();

      return res.status(200).json({
        message: "Unsubscribed successfully",
        subscribers: channel.subscribers,
      });
    }

    // SUBSCRIBE
    await Subscription.create({
      subscriber: userId,
      channel: channelId,
    });

    channel.subscribers += 1;
    await channel.save();

    res.status(200).json({
      message: "Subscribed successfully",
      subscribers: channel.subscribers,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


