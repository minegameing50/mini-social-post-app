const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

const publicUser = (user) => ({
  username: user.username,
  name: user.name || user.username,
  profilePic: user.profilePic,
  bannerPic: user.bannerPic,
  bio: user.bio || "",
  about: user.about || "",
  followers: user.followers,
  following: user.following,
});

// Signup
router.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
    if (existing) {
      return res.status(400).json({ message: "Email or username already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ username, name: username, email, password: hashedPassword });
    const token = jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, ...publicUser(user), messages: [], sentMessages: [] });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, ...publicUser(user), messages: user.messages, sentMessages: user.sentMessages });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Apni profile + chat
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ ...publicUser(user), messages: user.messages, sentMessages: user.sentMessages });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Kisi aur ki profile
router.get("/user/:username", auth, async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(publicUser(user));
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Profile edit — sirf naam, photo, banner. Username kabhi nahi.
router.put("/profile", auth, async (req, res) => {
  try {
    const { name, profilePic, bannerPic, bio, about } = req.body;
    const user = await User.findById(req.user.id);
    if (name !== undefined) user.name = name.trim() || user.username;
    if (profilePic !== undefined) user.profilePic = profilePic;
    if (bannerPic !== undefined) user.bannerPic = bannerPic;
    if (bio !== undefined) user.bio = bio.trim();
    if (about !== undefined) user.about = about.trim();
    await user.save();
    res.json(publicUser(user));
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Follow / unfollow
router.post("/follow/:username", auth, async (req, res) => {
  try {
    if (req.params.username === req.user.username) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }
    const target = await User.findOne({ username: req.params.username });
    const me = await User.findById(req.user.id);
    if (!target) return res.status(404).json({ message: "User not found" });

    if (target.followers.includes(me.username)) {
      target.followers = target.followers.filter((u) => u !== me.username);
      me.following = me.following.filter((u) => u !== target.username);
    } else {
      target.followers.push(me.username);
      me.following.push(target.username);
    }
    await target.save();
    await me.save();
    res.json({ followers: target.followers, following: me.following });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Chat message bhejna — uske inbox me bhi, mere bheje hue me bhi
router.post("/message/:username", auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({ message: "Message cannot be empty" });
    }
    const target = await User.findOne({ username: req.params.username });
    const me = await User.findById(req.user.id);
    if (!target) return res.status(404).json({ message: "User not found" });

    target.messages.push({ from: me.username, text });
    me.sentMessages.push({ to: target.username, text });
    await target.save();
    await me.save();
    res.json({ messages: me.messages, sentMessages: me.sentMessages });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
