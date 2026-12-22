const express = require("express");
const PostController = require("../controller/post.controller");
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });
const authMiddleware = require("../middleware/auth.middleware");
const router = express.Router();

// Route for creating a new post with image upload
router.post(
  "/create-post",
  authMiddleware.authCreator,
  upload.single("image"),
  PostController.createPost,
);
router.get("/all-post", authMiddleware.authCreator, PostController.getAllPosts);
router.put(
  "/update-post/:id",
  authMiddleware.authCreator,
  upload.single("image"),
  PostController.updatePost,
);
router.delete(
  "/delete-post/:id",
  authMiddleware.authCreator,
  PostController.deletePost,
);

module.exports = router;
