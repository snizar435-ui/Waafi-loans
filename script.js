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
// --- ADMIN ---
const loadBtn = document.getElementById("loadInquiries");
const adminList = document.getElementById("adminList");

if (loadBtn) {
  loadBtn.addEventListener("click", loadInquiries);
}

async function loadInquiries() {
  const res = await fetch("/api/admin/inquiries");
  const list = await res.json();
  adminList.innerHTML = "";

  if (list.length === 0) {
    adminList.innerHTML = "<p>No inquiries yet.</p>";
    return;
  }

  list.forEach(item => {
    const div = document.createElement("div");
    div.style.border = "1px solid #ccc";
    div.style.padding = "12px";
    div.style.marginTop = "12px";
    div.style.borderRadius = "8px";
    div.innerHTML =
      "<b>#" + item.id + " - " + item.name + "</b><br>" +
      "Phone: " + item.phone + "<br>" +
      "Amount: KES " + item.amount + "<br>" +
      "Message: " + item.message + "<br>" +
      "<b>Status: " + item.status + "</b><br><br>" +
      "<button onclick=\"decide(" + item.id + ",'approve')\" style='background:green'>Approve</button> " +
      "<button onclick=\"decide(" + item.id + ",'decline')\" style='background:red'>Decline</button>";
    adminList.appendChild(div);
  });
}

async function decide(id, action) {
  await fetch("/api/admin/inquiries/" + id + "/" + action, { method: "POST" });
  loadInquiries();
}
