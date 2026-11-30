import { products } from "./products.js";

const KEY = "fourtune_cart_v1";

export function readCart() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem(KEY, JSON.stringify(cart));
}

export function addBox(counts) {
  const cart = readCart();

  for (const [id, qty] of Object.entries(counts)) {
    const p = products.find(x => x.id === id);

    if (p && qty > 0) {
      const old = cart.find(x => x.id === id);

      if (old) {
        old.qty += qty;
      } else {
        cart.push({
          id,
          name: p.name,
          price: p.price,
          qty
        });
      }
    }
  }

  saveCart(cart);
}

export function clearCart() {
  localStorage.removeItem(KEY);
}

export function total(cart = readCart()) {
  return cart.reduce(
    (s, x) => s + x.price * x.qty,
    0
  );
}