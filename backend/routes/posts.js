const express = require("express");
const Post = require("../models/Post");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

// Saare posts, saath me likhne wale ka naam aur photo
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).lean();
    const usernames = [...new Set(posts.map((p) => p.username))];
    const users = await User.find({ username: { $in: usernames } })
      .select("username name profilePic")
      .lean();
    const byUsername = {};
    users.forEach((u) => { byUsername[u.username] = u; });
    const result = posts.map((p) => ({
      ...p,
      authorName: byUsername[p.username]?.name || p.username,
      authorPic: byUsername[p.username]?.profilePic || "",
      views: p.viewedBy ? p.viewedBy.length : 0,
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Naya post
router.post("/", auth, async (req, res) => {
  try {
    const { text, image } = req.body;
    if (!text?.trim() && !image) {
      return res.status(400).json({ message: "Please add some text or a photo" });
    }
    const post = await Post.create({ username: req.user.username, text, image });
    const me = await User.findById(req.user.id).select("name profilePic");
    res.status(201).json({
      ...post.toObject(),
      authorName: me.name || req.user.username,
      authorPic: me.profilePic || "",
      views: 0,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Like / unlike
router.post("/:id/like", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    const username = req.user.username;
    if (post.likes.includes(username)) {
      post.likes = post.likes.filter((u) => u !== username);
    } else {
      post.likes.push(username);
    }
    await post.save();
    res.json({ ...post.toObject(), views: post.viewedBy.length });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Save / unsave (bookmark)
router.post("/:id/save", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    const username = req.user.username;
    if (post.savedBy.includes(username)) {
      post.savedBy = post.savedBy.filter((u) => u !== username);
    } else {
      post.savedBy.push(username);
    }
    await post.save();
    res.json({ ...post.toObject(), views: post.viewedBy.length });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Comment
router.post("/:id/comment", auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({ message: "Comment cannot be empty" });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    post.comments.push({ username: req.user.username, text });
    await post.save();
    res.json({ ...post.toObject(), views: post.viewedBy.length });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// View ginna — apni post par nahi, ek banda ek hi baar
router.post("/:id/view", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    const username = req.user.username;
    if (post.username !== username && !post.viewedBy.includes(username)) {
      post.viewedBy.push(username);
      await post.save();
    }
    res.json({ views: post.viewedBy.length });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Comment like / unlike
router.post("/:id/comment/:index/like", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    const comment = post.comments[Number(req.params.index)];
    if (!comment) return res.status(404).json({ message: "Comment not found" });
    const username = req.user.username;
    if (comment.likes.includes(username)) {
      comment.likes = comment.likes.filter((u) => u !== username);
    } else {
      comment.likes.push(username);
    }
    await post.save();
    res.json({ ...post.toObject(), views: post.viewedBy.length });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
