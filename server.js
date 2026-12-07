const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("."));

let items = [
  { id: 1, title: "Data 8 Course Reader", price: "$10", category: "Books", type: "Sell", seller: "oski@berkeley.edu", description: "Lightly highlighted, great condition." },
  { id: 2, title: "IKEA Desk Lamp", price: "Free / Trade", category: "Furniture", type: "Exchange", seller: "gobears@berkeley.edu", description: "Works great, willing to trade for snacks or a binder." },
  { id: 3, title: "TI-84 Plus Calculator", price: "$45", category: "Tech", type: "Sell", seller: "calstudent@berkeley.edu", description: "Comes with fresh batteries." }
];

app.get("/api/items", (req, res) => {
  res.json(items);
});

app.post("/api/items", (req, res) => {
  const newItem = { id: Date.now(), ...req.body };
  items.unshift(newItem);
  res.status(201).json(newItem);
});

app.listen(3000, () => console.log("PawShare running on http://localhost:3000"));
