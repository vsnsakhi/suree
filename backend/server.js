const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

const connectDB = require("./config/db");
const shopRoutes = require("./routes/shopRoutes");
const statsRoutes = require("./routes/statsRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const Shop = require("./models/Shop");

dotenv.config();

const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ Connect to MongoDB & ensure demo shop exists
connectDB()
  .then(() => {
    console.log("✅ MongoDB connected.");
    createInitialShop();
  })
  .catch(err => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });

// ✅ Absolute path to client folder
const clientPath = path.resolve(__dirname, "../client");

// ✅ Serve static frontend
app.use(express.static(clientPath));

// ✅ API routes
app.use("/api/shop", shopRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/feedback", feedbackRoutes);

// ✅ Serve main page
app.get("/", (req, res) => {
  res.sendFile(path.join(clientPath, "index.html"));
});

// ✅ Serve other pages safely
app.get("/:page", (req, res) => {
  const safePage = path.basename(req.params.page); // Prevent directory traversal
  res.sendFile(path.join(clientPath, safePage));
});

// ✅ Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running at: http://localhost:${PORT}`);
});

// ✅ Utility: insert demo shop
async function createInitialShop() {
  try {
    const exists = await Shop.findOne({ name: "Demo Shop" });
    if (!exists) {
      await Shop.create({
        name: "Demo Shop",
        address: "Test Street",
        status: "Open",
        stock: [
          { product: "Apples", quantity: 10, arrival: "Monday" },
          { product: "Rice", quantity: 5, arrival: "Friday" }
        ]
      });
      console.log("✅ Demo shop inserted.");
    } else {
      console.log("ℹ️ Demo shop already exists.");
    }
  } catch (err) {
    console.error("❌ Failed to insert demo shop:", err.message);
  }
}
