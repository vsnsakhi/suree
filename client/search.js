async function searchShop() {
    const query = document.getElementById("search-query").value.trim();
    const resultDiv = document.getElementById("search-results");
    const feedbackDiv = document.getElementById("feedbacks");
  
    if (!query) {
      resultDiv.innerHTML = "<p style='color:red;'>❗ Please enter a shop name or address</p>";
      feedbackDiv.innerHTML = ""; // Clear feedbacks too
      return;
    }
  
    try {
      const res = await fetch(`/api/shop/search?name=${encodeURIComponent(query)}`);
      const data = await res.json();
  
      if (!res.ok) {
        resultDiv.innerHTML = `<p style="color:red;">❌ ${data.error}</p>`;
        feedbackDiv.innerHTML = "";
        return;
      }
  
      const stockHTML = data.stock.map(
        item => `<li>${item.product} - ${item.quantity} units (Arrival: ${item.arrival})</li>`
      ).join("");
  
      resultDiv.innerHTML = `
        <h2>🏪 ${data.name} (${data.status})</h2>
        <p><strong>📍 Address:</strong> ${data.address}</p>
        <h3>📦 Stock:</h3>
        <ul>${stockHTML}</ul>
      `;
  
      // ✅ Load feedbacks for this shop
      loadFeedbacks(data.name, data.address);
  
    } catch (error) {
      console.error(error);
      resultDiv.innerHTML = `<p style='color:red;'>❌ Server error. Please try again later.</p>`;
      feedbackDiv.innerHTML = "";
    }
  }
  
  async function loadFeedbacks(name, address) {
    const feedbackDiv = document.getElementById("feedbacks");
    feedbackDiv.innerHTML = "<p>Loading feedbacks...</p>";
  
    try {
      const res = await fetch(`/api/feedback/shop?name=${encodeURIComponent(name)}&address=${encodeURIComponent(address)}`);
      const feedbacks = await res.json();
  
      if (!res.ok) {
        feedbackDiv.innerHTML = `<p style="color:red;">❌ Failed to load feedbacks</p>`;
        return;
      }
  
      if (!feedbacks.length) {
        feedbackDiv.innerHTML = "<p>No feedback yet for this shop.</p>";
        return;
      }
  
      const list = feedbacks.map(
        fb => `<li>⭐ ${fb.rating}/5 — ${fb.comment} (${new Date(fb.submittedAt).toLocaleDateString()})</li>`
      ).join("");
  
      feedbackDiv.innerHTML = `<h3>🗣️ Customer Feedback</h3><ul>${list}</ul>`;
  
    } catch (err) {
      console.error(err);
      feedbackDiv.innerHTML = `<p style="color:red;">❌ Could not load feedbacks</p>`;
    }
  }
  