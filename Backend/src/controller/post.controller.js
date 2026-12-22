const mongoose = require("mongoose");
const postModel = require("../models/post.model");
const { uploadFile, deleteFile } = require("../services/storage.service");

async function safeDeleteRemoteFile(fileId) {
  if (!fileId) return;
  try {
    await deleteFile(fileId);
  } catch (err) {
    console.warn("ImageKit delete warning:", err.message);
  }
}

async function createPost(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Image file is required" });
    }

    if (!req.body?.caption?.trim()) {
      return res.status(400).json({ message: "Caption is required" });
    }

    const result = await uploadFile(req.file.buffer, req.file.originalname);

    const post = await postModel.create({
      image: result.url,
      imageFileId: result.fileId || null,
      caption: req.body.caption.trim(),
      user: req.user.id,
    });
    await post.populate("user", "username email");

    return res.status(201).json({
      message: "Post created successfully",
      post,
    });
  } catch (error) {
    console.error("Create post error:", error);
    return res.status(500).json({
      message: "Something went wrong while creating post",
      error: error.message,
    });
  }
}

async function getAllPosts(req, res) {
  try {
    const posts = await postModel
      .find()
      .populate("user", "username email")
      .sort({ _id: -1 });
    return res.status(200).json({
      message: "Posts fetched successfully",
      posts,
    });
  } catch (error) {
    console.error("Fetch posts error:", error);
    return res.status(500).json({
      message: "Something went wrong while fetching posts",
      error: error.message,
    });
  }
}

async function updatePost(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await postModel.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.user.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You can only edit your own posts" });
    }

    const hasCaption =
      typeof req.body?.caption === "string" && req.body.caption.trim().length > 0;
    const hasFile = Boolean(req.file);

    if (!hasCaption && !hasFile) {
      return res
        .status(400)
        .json({ message: "Provide a new caption or image to update" });
    }

    const oldFileId = post.imageFileId;

    if (hasFile) {
      const result = await uploadFile(req.file.buffer, req.file.originalname);
      post.image = result.url;
      post.imageFileId = result.fileId || null;
    }

    if (hasCaption) {
      post.caption = req.body.caption.trim();
    }

    await post.save();
    await post.populate("user", "username email");

    if (hasFile && oldFileId) {
      await safeDeleteRemoteFile(oldFileId);
    }

    return res.status(200).json({
      message: "Post updated successfully",
      post,
    });
  } catch (error) {
    console.error("Update post error:", error);
    return res.status(500).json({
      message: "Something went wrong while updating post",
      error: error.message,
    });
  }
}

async function deletePost(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await postModel.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.user.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You can only delete your own posts" });
    }

    const oldFileId = post.imageFileId;
    await postModel.findByIdAndDelete(id);

    if (oldFileId) {
      await safeDeleteRemoteFile(oldFileId);
    }

    return res.status(200).json({
      message: "Post deleted successfully",
      deletedId: id,
    });
  } catch (error) {
    console.error("Delete post error:", error);
    return res.status(500).json({
      message: "Something went wrong while deleting post",
      error: error.message,
    });
  }
}

module.exports = {
  createPost,
  getAllPosts,
  updatePost,
  deletePost,
};
