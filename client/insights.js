async function loadInsights() {
    const name = document.getElementById("shop-name").value.trim();
    const address = document.getElementById("shop-address").value.trim();
    const alerts = document.getElementById("alerts");
    const priceSuggestions = document.getElementById("priceSuggestions");
  
    alerts.textContent = "";
    priceSuggestions.innerHTML = "";
  
    if (!name || !address) {
      alerts.textContent = "⚠️ Please enter shop name and address.";
      return;
    }
  
    try {
      const res = await fetch(
        `/api/stats/insights?name=${encodeURIComponent(name)}&address=${encodeURIComponent(address)}`
      );
      const data = await res.json();
  
      console.log("✅ Data received:", data);
  
      if (!res.ok) {
        alerts.textContent = "❌ " + (data.error || "Something went wrong.");
        return;
      }
  
      // Draw Chart
      const ctx = document.getElementById("trendChart").getContext("2d");
  
      const labels = data.trends.map(t => t.product);
      const lastSoldData = data.trends.map(t => t.lastSold);
      const predictedData = data.trends.map(t => t.predictedNextWeekSold);
  
      // ✅ SAFELY DESTROY old chart if it exists AND is valid
      if (window.trendChart && typeof window.trendChart.destroy === "function") {
        window.trendChart.destroy();
      }
  
      window.trendChart = new Chart(ctx, {
        type: "bar",
        data: {
          labels: labels,
          datasets: [
            {
              label: "Last Sold",
              data: lastSoldData,
              borderColor: "#0575e6",
              backgroundColor: "rgba(5, 117, 230, 0.4)"
            },
            {
              label: "Predicted Sold (Next Week)",
              data: predictedData,
              borderColor: "#00f260",
              backgroundColor: "rgba(0, 242, 96, 0.4)"
            }
          ]
        },
        options: {
          responsive: true,
          plugins: {
            title: {
              display: true,
              text: "📈 Product Sold Trends"
            }
          }
        }
      });
  
      // Fill Price Suggestions
      data.priceSuggestions.forEach(suggestion => {
        const li = document.createElement("li");
        li.textContent = `${suggestion.product}: Current ₹${suggestion.currentPrice} → Suggested ₹${suggestion.suggestedPrice}`;
        priceSuggestions.appendChild(li);
      });
  
      alerts.textContent = "✅ Insights generated successfully!";
    } catch (err) {
      console.error(err);
      alerts.textContent = "❌ Failed to load insights. See console.";
    }
  }
  