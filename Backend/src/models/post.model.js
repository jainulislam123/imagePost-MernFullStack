const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  image: {
    type: String,
    required: true,
  },
  imageFileId: {
    type: String,
    default: null,
  },
  caption: {
    type: String,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
});
const postModel = mongoose.model("post", postSchema); // postModel is the name of the collection in the database
module.exports = postModel;
