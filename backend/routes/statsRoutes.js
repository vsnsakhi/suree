const express = require("express");
const router = express.Router();
const generateInsights = require("../ml/generateInsights");
const ShopStats = require("../models/ShopStats");

/**
 * GET /api/stats/insights
 * Query: name, address
 * Generates ML insights for a shop.
 */
router.get("/insights", async (req, res) => {
  const { name, address } = req.query;

  if (!name || !address) {
    return res.status(400).json({ error: "⚠️ Missing shop name or address." });
  }

  try {
    const data = await generateInsights(name, address);
    return res.json(data);
  } catch (err) {
    console.error("❌ Insight generation error:", err.message);
    return res.status(500).json({ error: "❌ Failed to generate insights." });
  }
});

/**
 * POST /api/stats/submit
 * Body: { name, address, data: [ { product, sold, wasted, costPrice, date } ] }
 * Saves new sold/wasted stats.
 */
router.post("/submit", async (req, res) => {
  const { name, address, data } = req.body;

  if (!name || !address || !Array.isArray(data) || data.length === 0) {
    return res.status(400).json({ error: "⚠️ Invalid or incomplete data." });
  }

  try {
    const savePromises = data.map(item => {
      if (
        !item.product ||
        typeof item.sold !== "number" ||
        typeof item.wasted !== "number" ||
        typeof item.costPrice !== "number"
      ) {
        throw new Error("⚠️ Invalid item in data array.");
      }

      return ShopStats.create({
        name,
        address,
        product: item.product,
        sold: item.sold,
        wasted: item.wasted,
        costPrice: item.costPrice,
        date: item.date || new Date()
      });
    });

    await Promise.all(savePromises);

    return res.status(200).json({ message: "✅ Stats submitted successfully." });
  } catch (err) {
    console.error("❌ Stats save error:", err.message);
    return res.status(500).json({ error: "❌ Failed to save stats." });
  }
});

module.exports = router;
