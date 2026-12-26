const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  username: { type: String, required: true },
  text: { type: String, default: "" },
  image: { type: String, default: "" },
  likes: [{ type: String }],
  savedBy: [{ type: String }],
  viewedBy: [{ type: String }],
  comments: [
    {
      username: { type: String, required: true },
      text: { type: String, required: true },
      likes: [{ type: String }],
      createdAt: { type: Date, default: Date.now },
    },
  ],
}, { timestamps: true });

module.exports = mongoose.model("Post", postSchema);
