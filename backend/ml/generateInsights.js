const tf = require("@tensorflow/tfjs");
const ShopStats = require("../models/ShopStats");

/**
 * Generates advanced ML insights for a shop.
 * @param {string} name - Shop name.
 * @param {string} address - Shop address.
 * @returns {Promise<Object>} Insights data.
 */
module.exports = async function generateInsights(name, address) {
  console.log("🔍 Generating insights for:", name, address);

  // 1️⃣ Get shop stats
  const stats = await ShopStats.find({ name, address }).sort({ date: 1 });
  console.log(`📦 Stats found: ${stats.length}`);

  if (stats.length < 2) {
    throw new Error("Not enough data to generate insights.");
  }

  // 2️⃣ Group by product
  const productsMap = {};
  stats.forEach((record) => {
    const product = record.product;
    if (!productsMap[product]) {
      productsMap[product] = [];
    }
    productsMap[product].push({
      date: record.date,
      sold: record.sold,
      wasted: record.wasted,
      costPrice: record.costPrice
    });
  });

  const insights = {
    trends: [],
    priceSuggestions: []
  };

  for (const product in productsMap) {
    const records = productsMap[product];
    console.log(`\n📊 Processing product: ${product}, records: ${records.length}`);

    const baseDate = new Date(records[0].date).getTime();
    const x = records.map(r => (new Date(r.date).getTime() - baseDate) / (1000 * 60 * 60 * 24));
    const y = records.map(r => r.sold);

    if (x.length < 2) {
      console.log(`⚠️ Skipping ${product} - not enough data`);
      continue;
    }

    await tf.tidy(() => {
      const xs = tf.tensor1d(x);
      const ys = tf.tensor1d(y);

      let m = tf.variable(tf.scalar(Math.random()));
      let b = tf.variable(tf.scalar(Math.random()));

      const learningRate = 0.01;
      const optimizer = tf.train.sgd(learningRate);

      function predict(x) {
        return m.mul(x).add(b);
      }

      function loss(pred, labels) {
        return pred.sub(labels).square().mean();
      }

      for (let i = 0; i < 300; i++) {
        optimizer.minimize(() => loss(predict(xs), ys));
      }

      const mVal = m.dataSync()[0];
      const bVal = b.dataSync()[0];

      console.log(`   ➡️ m=${mVal.toFixed(4)}, b=${bVal.toFixed(4)}`);

      // Basic sanity check
      if (isNaN(mVal) || isNaN(bVal)) {
        console.log(`⚠️ Skipping ${product} - model coefficients invalid`);
        return;
      }

      const lastX = x[x.length - 1];
      const nextX = lastX + 7;
      const predictedSold = mVal * nextX + bVal;

      const totalSold = y.reduce((a, b) => a + b, 0);
      const totalWasted = records.reduce((a, b) => a + b.wasted, 0);
      const wastageRate = (totalWasted / (totalSold + totalWasted)) * 100;

      let suggestedPrice = records[records.length - 1].costPrice;
      if (wastageRate > 20) {
        suggestedPrice *= 0.9;
      } else {
        suggestedPrice *= 1.05;
      }

      const estimatedProfit = predictedSold * (suggestedPrice - records[records.length - 1].costPrice);

      insights.trends.push({
        product,
        lastSold: y[y.length - 1],
        predictedNextWeekSold: Math.max(0, Math.round(predictedSold)),
        wastageRate: wastageRate.toFixed(2),
        estimatedProfit: Math.round(estimatedProfit)
      });

      insights.priceSuggestions.push({
        product,
        currentPrice: records[records.length - 1].costPrice,
        suggestedPrice: suggestedPrice.toFixed(2)
      });

      xs.dispose();
      ys.dispose();
      m.dispose();
      b.dispose();
    }); // tidy
  }

  console.log("✅ Insights generated:", insights);

  return insights;
};
