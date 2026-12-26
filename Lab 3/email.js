const emailInput = document.getElementById("email-input");
const feedback = document.getElementById("feedback");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

emailInput.addEventListener("input", () => {
  const value = emailInput.value.trim();

  if (value === "") {
    feedback.textContent = "";
    feedback.className = "feedback";
    emailInput.className = "";
    return;
  }

  if (emailRegex.test(value)) {
    feedback.textContent = "✓ Valid email address";
    feedback.className = "feedback valid";
    emailInput.className = "input-valid";
  } else {
    feedback.textContent = "✕ Please enter a valid email address";
    feedback.className = "feedback invalid";
    emailInput.className = "input-invalid";
  }
});
