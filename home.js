import { products, peso } from "./products.js";

const el = document.querySelector("#featured-products");

el.innerHTML = products.map(p => `
  <article class="product-card">
    <div class="cookie-art">☘</div>

    <div>
      <h3>${p.name}</h3>
      <p class="muted">${p.detail}</p>
      <p class="price">${peso(p.price)}</p>

      <a class="text-link" href="menu.html">
        Order this →
      </a>
    </div>
  </article>
`).join("");