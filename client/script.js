let shopData = {
    name: "",
    address: "",
    status: "Open",
    stock: []
  };
  
  function updateShopInfo() {
    const name = document.getElementById("shop-name").value.trim();
    const address = document.getElementById("shop-address").value.trim();
  
    if (!name || !address) return alert("⚠️ Please fill both name and address");
  
    shopData.name = name;
    shopData.address = address;
  
    alert(`✅ Shop info updated:\nName: ${name}\nAddress: ${address}`);
  }
  
  function updateStatus() {
    const status = document.getElementById("status-select").value;
    shopData.status = status;
    alert(`✅ Shop status set to "${status.toUpperCase()}"`);
  }
  
  function addStock() {
    const product = document.getElementById("product").value.trim();
    const quantity = parseInt(document.getElementById("quantity").value);
    const arrival = document.getElementById("arrival").value.trim();
  
    if (!product || !quantity || !arrival) {
      alert("⚠️ Please fill all stock fields");
      return;
    }
  
    shopData.stock.push({ product, quantity, arrival });
  
    const preview = document.getElementById("stock-preview");
    if (preview) {
      const li = document.createElement("li");
      li.textContent = `${product} - ${quantity} units arriving on ${arrival}`;
      preview.appendChild(li);
    }
  
    document.getElementById("product").value = "";
    document.getElementById("quantity").value = "";
    document.getElementById("arrival").value = "";
  }
  
  async function submitToServer() {
    if (!shopData.name || !shopData.address) {
      return alert("⚠️ Please update shop info first.");
    }
  
    try {
      const response = await fetch("/api/shop/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(shopData)
      });
  
      const result = await response.json();
  
      if (response.ok) {
        alert("✅ Shop data saved to MongoDB!");
  
        shopData = { name: "", address: "", status: "Open", stock: [] };
        document.getElementById("stock-preview").innerHTML = "";
      } else {
        alert("❌ Failed: " + result.error);
      }
    } catch (err) {
      alert("❌ Server error. See console.");
      console.error(err);
    }
  }
  
  // ✅ NEW: Fetch and display feedbacks
  async function fetchShopFeedbacks(name, address) {
    try {
      const res = await fetch(`/api/feedback/shop?name=${encodeURIComponent(name)}&address=${encodeURIComponent(address)}`);
      const feedbacks = await res.json();
  
      const feedbackContainer = document.getElementById("feedbacks");
      if (!feedbackContainer) return; // Only if your page has a div for this
  
      feedbackContainer.innerHTML = "<h3>🗣️ Customer Feedback</h3>";
  
      if (feedbacks.length === 0) {
        feedbackContainer.innerHTML += "<p>No feedback yet for this shop.</p>";
        return;
      }
  
      const ul = document.createElement("ul");
      feedbacks.forEach(fb => {
        const li = document.createElement("li");
        li.textContent = `⭐ ${fb.rating}/5 — ${fb.comment} (${new Date(fb.submittedAt).toLocaleDateString()})`;
        ul.appendChild(li);
      });
  
      feedbackContainer.appendChild(ul);
  
    } catch (err) {
      console.error("❌ Error fetching feedbacks:", err);
    }
  }
  