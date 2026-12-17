// Loan calculator
document.getElementById("calculate").addEventListener("click", function () {
  const amount = Number(document.getElementById("amount").value);
  const interest = Number(document.getElementById("interest").value);
  const period = Number(document.getElementById("period").value);
  const result = document.getElementById("result");

  if (amount <= 0 || interest < 0 || period <= 0) {
    result.textContent = "Please enter valid loan details.";
    return;
  }

  const total = amount + (amount * interest / 100);
  const monthly = total / period;

  result.textContent =
    "Total repayment: USD " + total.toFixed(2) +
    " | Monthly repayment: USD " + monthly.toFixed(2);
});

// General inquiry form
const inquiryForm = document.getElementById("inquiryForm");

inquiryForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const result = document.getElementById("inquiryResult");
  const data = Object.fromEntries(new FormData(inquiryForm).entries());

  try {
    result.textContent = "Sending inquiry...";

    const response = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const answer = await response.json();

    if (!response.ok) {
      throw new Error(answer.message || "Sending failed.");
    }

    result.textContent = answer.message;
    inquiryForm.reset();

  } catch (error) {
    result.textContent = error.message || "Unable to send inquiry.";
  }
});
