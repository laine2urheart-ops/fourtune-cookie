import { db, firebaseConfigured } from "./firebase.js";

import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

import {
  readCart,
  clearCart,
  total
} from "./cart.js";

import { peso } from "./products.js";

const summary = document.querySelector("#cart-summary");
const form = document.querySelector("#checkout-form");
const msg = document.querySelector("#checkout-message");

function render() {
  const cart = readCart();

  summary.innerHTML = cart.length
    ? cart.map(x => `
        <div class="cart-line">
          <span>${x.qty} × ${x.name}</span>
          <strong>${peso(x.qty * x.price)}</strong>
        </div>
      `).join("") +
      `<h3>Total: ${peso(total(cart))}</h3>`
    : "<p>Your cart is empty. <a class='text-link' href='menu.html'>Choose cookies</a>.</p>";
}

render();

document.querySelector("#clear-cart").addEventListener("click", () => {
  clearCart();
  render();
});

form.addEventListener("submit", async e => {
  e.preventDefault();

  const cart = readCart();

  if (!cart.length) {
    msg.textContent = "Please add cookies to your order first.";
    return;
  }

  if (!firebaseConfigured) {
    msg.textContent =
      "The website owner still needs to connect Firebase. Your order has not been sent.";
    return;
  }

  const f = new FormData(form);

  const order = {
    customerName: String(f.get("name")).trim(),
    phone: String(f.get("phone")).trim(),
    address: String(f.get("address")).trim(),
    notes: String(f.get("notes") || "").trim(),
    paymentMethod: String(f.get("payment")),
    items: cart,
    total: total(cart),
    paymentStatus: "Pending",
    orderStatus: "New",
    createdAt: serverTimestamp()
  };

  try {
    const ref = await addDoc(
      collection(db, "orders"),
      order
    );

    clearCart();
    form.reset();

    summary.innerHTML = `
      <h3>Thank you, lucky charm!</h3>
      <p>Your order reference is <strong>${ref.id}</strong>.</p>
      <p>We will contact you to confirm the order and payment details.</p>
    `;

    msg.textContent = "Order submitted successfully.";

  } catch (err) {
    console.error(err);

    msg.textContent =
      "We couldn't submit your order. Please try again later.";
  }
});