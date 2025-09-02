const express = require("express");
const router = express.Router();
const Shop = require("../models/Shop");

// 🟢 POST: Create or update shop
router.post("/update", async (req, res) => {
  console.log("🔥 /api/shop/update called");

  try {
    const { name, address, status, stock } = req.body;

    if (!name || !address) {
      return res.status(400).json({ error: "Missing name or address" });
    }

    let shop = await Shop.findOne({ name, address });

    if (shop) {
      shop.status = status;
      shop.stock = stock;
      await shop.save();
    } else {
      shop = new Shop({ name, address, status, stock });
      await shop.save();
    }

    res.status(200).json({ message: "✅ Shop saved", shop });
  } catch (err) {
    console.error("❌ Error saving:", err.message);
    res.status(500).json({ error: "Save failed" });
  }
});

// 🔍 GET: Search shop by name or address
router.get("/search", async (req, res) => {
  try {
    const name = req.query.name;
    if (!name) {
      return res.status(400).json({ error: "Missing search query" });
    }

    const shop = await Shop.findOne({
      $or: [
        { name: new RegExp(name, "i") },
        { address: new RegExp(name, "i") }
      ]
    });

    if (!shop) {
      return res.status(404).json({ error: "Shop not found" });
    }

    res.status(200).json(shop);
  } catch (err) {
    console.error("❌ Search error:", err.message);
    res.status(500).json({ error: "Search failed" });
  }
});

module.exports = router;
