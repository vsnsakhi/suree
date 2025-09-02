const express = require("express");
const router = express.Router();
const Feedback = require("../models/Feedback");

// ✅ POST feedback
router.post("/", async (req, res) => {
  try {
    const feedback = new Feedback(req.body);
    await feedback.save();
    res.status(201).json({ message: "Feedback submitted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Error saving feedback" });
  }
});

// ✅ GET all feedback (optional, for admin)
router.get("/", async (req, res) => {
  try {
    const feedbacks = await Feedback.find();
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ error: "Error retrieving feedbacks" });
  }
});

// ✅ NEW: GET feedbacks for a specific shop
router.get("/shop", async (req, res) => {
  const { name, address } = req.query;
  if (!name || !address) {
    return res.status(400).json({ error: "Missing shop name or address" });
  }

  try {
    const feedbacks = await Feedback.find({ shopName: name, shopAddress: address }).sort({ submittedAt: -1 });
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ error: "Error retrieving shop feedbacks" });
  }
});

module.exports = router;
