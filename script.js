let selectedCategory = "All";
let cart = JSON.parse(localStorage.getItem("novacart")) || [];

function setCategory(category, btn) {
  selectedCategory = category;
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderProducts();
}

function renderProducts() {
  const query = document.getElementById("search-input").value.toLowerCase();
  const grid = document.getElementById("product-grid");

  const filtered = products.filter(p => {
    const matchesCat = selectedCategory === "All" || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="empty-msg">No products match your search.</p>`;
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <div class="card">
      <img src="${p.image}" alt="${p.name}" class="card-img" />
      <div class="card-body">
        <span class="badge">${p.category}</span>
        <h3 class="card-title">${p.name}</h3>
        <div class="card-price">Rs.${p.price.toFixed(2)}</div>
        <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
      </div>
    </div>
  `).join("");
}

function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    const product = products.find(p => p.id === id);
    cart.push({ ...product, qty: 1 });
  }
  updateCart();
  showToast("Added to cart!");
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }
  updateCart();
}

function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  updateCart();
}

function updateCart() {
  localStorage.setItem("novacart", JSON.stringify(cart));
  const itemsContainer = document.getElementById("cart-items");
  const countEl = document.getElementById("cart-count");
  const totalEl = document.getElementById("cart-total");
  const checkoutBtn = document.getElementById("checkout-btn");

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  countEl.textContent = totalQty;
  totalEl.textContent = `Rs.${totalPrice.toFixed(2)}`;
  checkoutBtn.disabled = cart.length === 0;

  if (cart.length === 0) {
    itemsContainer.innerHTML = `<p style="color: var(--muted);">Your cart is empty.</p>`;
    return;
  }

  itemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <strong>${item.name}</strong>
        <div class="cart-item-price">Rs.${item.price.toFixed(2)} each</div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
          <button class="remove-btn" onclick="removeItem(${item.id})">Remove</button>
        </div>
      </div>
      <strong>Rs.${(item.price * item.qty).toFixed(2)}</strong>
    </div>
  `).join("");
}

function toggleCart(open) {
  document.getElementById("cart-overlay").classList.toggle("open", open);
}

function handleCheckout(e) {
  e.preventDefault();
  const name = document.getElementById("cust-name").value;
  alert(`Thank you, ${name}! Your order has been placed successfully.`);
  cart = [];
  updateCart();
  e.target.reset();
  toggleCart(false);
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.style.display = "block";
  setTimeout(() => {
    toast.style.display = "none";
  }, 2000);
}

// Initial render on page load
renderProducts();
updateCart();
