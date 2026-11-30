import { products, peso } from "./products.js";
import { addBox } from "./cart.js";

const menu = document.querySelector("#menu-products");

menu.innerHTML = products.map(p => `
  <article class="product-card">
    <div class="cookie-art">☘</div>

    <div>
      <h3>${p.name}</h3>
      <p class="muted">${p.detail}</p>
      <p class="price">${peso(p.price)} / cookie</p>
    </div>
  </article>
`).join("");

const size = document.querySelector("#box-size");
const choices = document.querySelector("#flavor-choices");
const count = document.querySelector("#box-count");

function draw() {
  choices.innerHTML = products.map(p => `
    <label class="flavor-row">
      ${p.name}

      <span class="muted">
        ${peso(p.price)} each
      </span>

      <input
        type="number"
        min="0"
        max="${size.value}"
        value="0"
        data-id="${p.id}"
        aria-label="${p.name} quantity"
      >
    </label>
  `).join("");

  update();
}

function update() {
  const sum = [
    ...choices.querySelectorAll("input")
  ].reduce(
    (n, x) => n + Math.max(0, Number(x.value) || 0),
    0
  );

  count.textContent = `${sum} of ${size.value} selected`;

  document.querySelector("#add-box").disabled =
    sum !== Number(size.value);
}

size.addEventListener("change", draw);
choices.addEventListener("input", update);

draw();

document.querySelector("#add-box").addEventListener("click", () => {
  const counts = {};

  choices.querySelectorAll("input").forEach(x => {
    counts[x.dataset.id] = Number(x.value) || 0;
  });

  addBox(counts);

  document.querySelector("#box-message").textContent =
    "Your box has been added. Continue to checkout!";
});