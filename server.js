const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

// --- SAVE INQUIRIES HERE ---
let inquiries = [];
let nextId = 1;

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Customer sends inquiry
app.post("/api/inquiry", async (req, res) => {
  try {
    const { name, phone, amount, message, consent } = req.body;

    if (!name || !phone || !amount || !message || consent !== "yes") {
      return res.status(400).json({ message: "Please complete all fields." });
    }

    const inquiry = {
      id: nextId++,
      name, phone, amount, message,
      status: "pending",
      date: new Date().toLocaleString()
    };
    inquiries.push(inquiry);

    const token = process.env.BOT_TOKEN;
    const chatId = process.env.CHAT_ID;

    if (token && chatId) {
      const escapeHTML = (v) => String(v).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      })[c]));
      const text =
        "<b>New Inquiry #" + inquiry.id + "</b>\n\n" +
        "<b>Name:</b> " + escapeHTML(name) + "\n" +
        "<b>Phone:</b> " + escapeHTML(phone) + "\n" +
        "<b>Amount:</b> KES " + escapeHTML(amount) + "\n" +
        "<b>Message:</b> " + escapeHTML(message);
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" })
      });
    }

    res.json({ message: "Your inquiry was sent successfully. Waiting for approval." });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Unable to send inquiry." });
  }
});

// --- ADMIN: SEE ALL INQUIRIES ---
app.get("/api/admin/inquiries", (req, res) => {
  res.json(inquiries);
});

// --- ADMIN: APPROVE ---
app.post("/api/admin/inquiries/:id/approve", (req, res) => {
  const item = inquiries.find(i => i.id == req.params.id);
  if (!item) return res.status(404).json({ message: "Not found" });
  item.status = "approved";
  res.json({ message: "Inquiry #" + item.id + " Approved" });
});

// --- ADMIN: DECLINE ---
app.post("/api/admin/inquiries/:id/decline", (req, res) => {
  const item = inquiries.find(i => i.id == req.params.id);
  if (!item) return res.status(404).json({ message: "Not found" });
  item.status = "declined";
  res.json({ message: "Inquiry #" + item.id + " Declined" });
});

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
