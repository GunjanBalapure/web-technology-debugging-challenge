// Q1 – Shopping Cart Totals (JavaScript)

const cart = [
  { name: "Pen", price: 10, qty: 3 },
  { name: "Book", price: 250, qty: 1 },
  { name: "Bag", price: 799, qty: 2 },
];

// Correction 1: Return the updated accumulator from reduce() and provide an initial value of 0.
function calculateTotal(items) {
  return items.reduce((sum, item) => {
    return sum + item.price * item.qty;
  }, 0);
}

// Correction 2: Return item.name from the map() callback instead of returning undefined.
function getProductNames(items) {
  return items.map((item) => item.name);
}

// Correction 3 & 4: Remove asynchronous setTimeout and loop/index closure issues.
// Apply the discount synchronously in place so every item's price is updated immediately
// and the exact same array reference is returned.
function applyDiscount(items, discountPercent) {
  const factor = 1 - discountPercent / 100;
  for (let i = 0; i < items.length; i++) {
    items[i].price = Number((items[i].price * factor).toFixed(2));
  }
  return items;
}

// --- Execution & Verification ---
const originalTotal = calculateTotal(cart);
const productNames = getProductNames(cart);

console.log("Original total:", originalTotal); // Expected: 1878
console.log("Product names:", productNames);   // Expected: ["Pen", "Book", "Bag"]

const discountedCart = applyDiscount(cart, 10);

console.log("Same array reference:", discountedCart === cart); // Expected: true
console.log("Discounted prices:");
discountedCart.forEach((item) => {
  console.log(`${item.name}: ${item.price}`);
});
// Expected:
// Pen: 9
// Book: 225
// Bag: 719.1
