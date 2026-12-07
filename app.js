const itemsGrid = document.getElementById("itemsGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const postForm = document.getElementById("postForm");

let allItems = [];

async function loadItems() {
  const res = await fetch("/api/items");
  allItems = await res.json();
  renderItems(allItems);
}

function renderItems(items) {
  itemsGrid.innerHTML = items.map(item => `
    <div class="card">
      <span class="badge">${item.category}</span>
      <h3>${item.title}</h3>
      <p class="price">${item.price}</p>
      <p>${item.description}</p>
      <button onclick="alert('Contact seller at: ${item.seller}')">Contact Bear</button>
    </div>
  `).join("");
}

function filterItems() {
  const query = searchInput.value.toLowerCase();
  const cat = categoryFilter.value;
  const filtered = allItems.filter(item =>
    (cat === "All" || item.category === cat) &&
    (item.title.toLowerCase().includes(query) || item.description.toLowerCase().includes(query))
  );
  renderItems(filtered);
}

searchInput.addEventListener("input", filterItems);
categoryFilter.addEventListener("change", filterItems);

postForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const newItem = {
    title: document.getElementById("title").value,
    price: document.getElementById("price").value,
    category: document.getElementById("category").value,
    seller: document.getElementById("seller").value,
    description: document.getElementById("description").value,
  };
  await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newItem),
  });
  postForm.reset();
  loadItems();
});

loadItems();
