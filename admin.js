import {
  auth,
  db,
  firebaseConfigured
} from "./firebase.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

import { peso } from "./products.js";

const loginPanel = document.querySelector("#login-panel");
const dash = document.querySelector("#dashboard");
const loginMsg = document.querySelector("#login-message");

if (!firebaseConfigured) {
  loginMsg.textContent =
    "Owner: connect your Firebase project first by editing js/firebase.js.";
}

document.querySelector("#login-form").addEventListener("submit", async e => {
  e.preventDefault();

  const f = new FormData(e.currentTarget);

  try {
    await signInWithEmailAndPassword(
      auth,
      f.get("email"),
      f.get("password")
    );
  } catch (err) {
    loginMsg.textContent =
      "Sign-in failed. Check the email and password.";

    console.error(err);
  }
});

document.querySelector("#logout").addEventListener("click", () => {
  signOut(auth);
});

onAuthStateChanged(auth, user => {
  loginPanel.hidden = !!user;
  dash.hidden = !user;

  if (user) {
    document.querySelector("#owner-email").textContent =
      `Signed in as ${user.email}`;

    watchOrders();
  }
});

let stopWatching;

function watchOrders() {
  if (stopWatching) stopWatching();

  const q = query(
    collection(db, "orders"),
    orderBy("createdAt", "desc")
  );

  stopWatching = onSnapshot(q, snap => {
    const host = document.querySelector("#orders-list");

    if (snap.empty) {
      host.innerHTML = "<p>No orders yet.</p>";
      return;
    }

    host.innerHTML = snap.docs.map(d => {
      const o = d.data();

      const items = (o.items || [])
        .map(x => `${x.qty} × ${x.name}`)
        .join(", ");

      return `
        <article class="order-card">
          <h2>Order ${d.id.slice(0, 8)}</h2>

          <p>
            <strong>${o.customerName || "Customer"}</strong>
            · ${o.phone || ""}
          </p>

          <p>${o.address || ""}</p>
          <p>${items}</p>

          <p>
            <strong>Total: ${peso(o.total || 0)}</strong>
            · ${o.paymentMethod || ""}
          </p>

          <p>
            Placed:
            ${o.createdAt?.toDate?.().toLocaleString?.() || "Just now"}
          </p>

          <label>
            Payment status

            <select data-id="${d.id}" data-field="paymentStatus">
              <option ${o.paymentStatus === "Pending" ? "selected" : ""}>Pending</option>
              <option ${o.paymentStatus === "Paid" ? "selected" : ""}>Paid</option>
              <option ${o.paymentStatus === "Rejected" ? "selected" : ""}>Rejected</option>
            </select>
          </label>

          <label>
            Order status

            <select data-id="${d.id}" data-field="orderStatus">
              <option ${o.orderStatus === "New" ? "selected" : ""}>New</option>
              <option ${o.orderStatus === "Preparing" ? "selected" : ""}>Preparing</option>
              <option ${o.orderStatus === "Ready" ? "selected" : ""}>Ready</option>
              <option ${o.orderStatus === "Completed" ? "selected" : ""}>Completed</option>
              <option ${o.orderStatus === "Cancelled" ? "selected" : ""}>Cancelled</option>
            </select>
          </label>
        </article>
      `;
    }).join("");

    host.querySelectorAll("select").forEach(sel => {
      sel.addEventListener("change", async () => {
        try {
          await updateDoc(
            doc(db, "orders", sel.dataset.id),
            { [sel.dataset.field]: sel.value }
          );
        } catch (e) {
          alert("Could not update. Check your Firestore security rules.");
          console.error(e);
        }
      });
    });

  }, err => {
    document.querySelector("#orders-list").textContent =
      "Could not load orders. Check Firestore rules and owner access.";

    console.error(err);
  });
}