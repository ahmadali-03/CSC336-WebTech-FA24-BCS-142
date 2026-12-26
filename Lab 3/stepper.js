const decrementBtn = document.getElementById("decrement-btn");
const incrementBtn = document.getElementById("increment-btn");
const countDisplay = document.getElementById("count");
const statusMsg = document.getElementById("status-msg");

let quantity = 1;

function updateDisplay() {
  countDisplay.textContent = quantity;
  decrementBtn.disabled = quantity <= 1;
  statusMsg.textContent =
    quantity === 1 ? "At minimum quantity (1)" : `${quantity} items selected`;
}

incrementBtn.addEventListener("click", () => {
  quantity += 1;
  updateDisplay();
});

decrementBtn.addEventListener("click", () => {
  if (quantity > 1) {
    quantity -= 1;
    updateDisplay();
  }
});
