"use strict";

// ---------- Filtering (your original code, unchanged) ----------

// SELECT the elements JavaScript needs from the current document.
const filterButtons = document.querySelectorAll(".tab");
const menuItems = document.querySelectorAll(".card");
const filterFeedback = document.querySelector("#filter-feedback");

function filterMenu(category) {
  let visibleCount = 0;

  menuItems.forEach((item) => {
    const shouldShow =
      category === "all" || item.dataset.category === category;

    item.hidden = !shouldShow;

    if (shouldShow) {
      visibleCount += 1;
    }
  });

  filterFeedback.textContent =
    `Showing ${visibleCount} game${visibleCount === 1 ? "" : "s"}.`;
}

function updateActiveButton(selectedButton) {
  filterButtons.forEach((button) => {
    const isSelected = button === selectedButton;

    button.classList.toggle("active", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

// LISTEN for a click on every filter button.
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;

    updateActiveButton(button);
    filterMenu(category);
  });
});

// =====================================================================
// NEW (basket): Everything below this line was added for the basket.
// =====================================================================

// NEW (basket): The array is the DATA MODEL. It holds one object per item,
// for example { name: "Galaxy Racer", price: 14.99 }.
// It's const because we never replace the array. We only change what's inside it.
const basket = [];

// NEW (basket): SELECT the basket elements from games.html.
const addButtons = document.querySelectorAll(".add-to-basket"); // all 4 Add buttons
const basketList = document.querySelector("#basket-list");
const basketEmpty = document.querySelector("#basket-empty");
const basketCount = document.querySelector("#basket-count");     // the number on the Basket tab
const basketTotal = document.querySelector("#basket-total");
const basketFeedback = document.querySelector("#basket-feedback");
const clearBasketButton = document.querySelector("#clear-basket");
const checkoutLink = document.querySelector("#checkout-link");  // NEW (checkout): the Checkout button

// NEW (basket): SELECT the elements that open and close the panel.
const basketToggle = document.querySelector("#basket-toggle"); // the Basket tab
const basketPanel = document.querySelector("#basket-panel");
const basketClose = document.querySelector("#basket-close");   // the × button

// NEW (basket): Turns a number like 14.99 into the text "£14.99".
// toFixed(2) always shows 2 decimal places, so 20 becomes "20.00".
function formatPrice(price) {
  return `£${price.toFixed(2)}`;
}

// NEW (basket): Adds up every price in the array.
// reduce starts the total at 0, then adds each item.price to it.
function calculateBasketTotal() {
  return basket.reduce((total, item) => total + item.price, 0);
}

// NEW (basket): RENDER means "redraw the page from the data".
// Every time the array changes, we call this to update ALL the views at once:
// the list, the count, the total, the empty message and the Clear button.
function renderBasket() {
  basketList.replaceChildren(); // empty the list first, otherwise items would be added twice

  basket.forEach((item) => {
    // Build one <li><span>name</span><span>price</span></li> for each item.
    const listItem = document.createElement("li");
    const itemName = document.createElement("span");
    const itemPrice = document.createElement("span");

    itemName.textContent = item.name;
    itemPrice.textContent = formatPrice(item.price);

    listItem.append(itemName, itemPrice);
    basketList.append(listItem);
  });

  basketCount.textContent = basket.length;                // how many items
  basketTotal.textContent = formatPrice(calculateBasketTotal());
  basketEmpty.hidden = basket.length > 0;                 // hide "empty" message when there are items
  clearBasketButton.disabled = basket.length === 0;       // can't clear an empty basket
  checkoutLink.hidden = basket.length === 0;              // NEW (checkout): no checkout with an empty basket
}

// NEW (basket): Adds one item to the array, then redraws.
// { name, price } is shorthand for { name: name, price: price }.
function addToBasket(name, price) {
  basket.push({ name, price });
  renderBasket();
  basketFeedback.textContent = `${name} added to your basket.`;
}

// NEW (basket): LISTEN for a click on every "Add to basket" button.
addButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const name = button.dataset.name;           // reads data-name
    const price = Number(button.dataset.price); // reads data-price. It's text, so Number() converts it.
    addToBasket(name, price);
  });
});

// NEW (basket): Clear the basket.
// Setting length to 0 empties the array (we can't do basket = [] because it's const).
clearBasketButton.addEventListener("click", () => {
  basket.length = 0;
  renderBasket();
  basketFeedback.textContent = "Your basket has been cleared.";
});

// ---------- NEW (basket): Basket tab opens and closes the panel ----------

// NEW (basket): Adding the "open" class triggers the CSS slide-in.
// aria-expanded tells screen readers the panel is now open.
function openBasket() {
  basketPanel.classList.add("open");
  basketToggle.setAttribute("aria-expanded", "true");
  basketClose.focus(); // move keyboard focus into the panel
}

function closeBasket() {
  basketPanel.classList.remove("open");
  basketToggle.setAttribute("aria-expanded", "false");
  basketToggle.focus(); // send focus back to the tab, so keyboard users aren't lost
}

// NEW (basket): The Basket tab works like a toggle. Click once to open, again to close.
basketToggle.addEventListener("click", () => {
  if (basketPanel.classList.contains("open")) {
    closeBasket();
  } else {
    openBasket();
  }
});

// NEW (basket): The × button closes the panel.
basketClose.addEventListener("click", closeBasket);

// NEW (basket): Pressing Escape also closes it (keyboard accessibility).
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && basketPanel.classList.contains("open")) {
    closeBasket();
  }
});

// NEW (basket): Draw the starting state (empty basket, £0.00, Clear disabled) when the page loads.
renderBasket();
