async function submitData() {
    const name = document.getElementById("shop-name").value.trim();
    const address = document.getElementById("shop-address").value.trim();
    const product = document.getElementById("product").value.trim();
    const costPrice = parseFloat(document.getElementById("costPrice").value);
    const sold = parseInt(document.getElementById("sold").value);
    const wasted = parseInt(document.getElementById("wasted").value);
  
    if (!name || !address || !product || isNaN(costPrice) || isNaN(sold) || isNaN(wasted)) {
      return alert("⚠️ Fill all fields correctly");
    }
  
    const res = await fetch("/api/stats/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        address,
        data: [{ product, costPrice, sold, wasted, date: new Date() }]
      })
    });
  
    const result = await res.json();
    document.getElementById("status").textContent = result.message || result.error;
  }