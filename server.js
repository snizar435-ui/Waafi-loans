const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/api/inquiry", async (req, res) => {
  try {
    const { name, phone, amount, message, consent } = req.body;

    if (!name || !phone || !amount || !message || consent !== "yes") {
      return res.status(400).json({
        message: "Please complete all fields."
      });
    }

    const token = process.env.BOT_TOKEN;
    const chatId = process.env.CHAT_ID;

    if (!token || !chatId) {
      return res.status(500).json({
        message: "Telegram is not configured."
      });
    }

    const escapeHTML = (value) =>
      String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[char]);

    const text =
      "<b>New General Inquiry</b>\n\n" +
      "<b>Name:</b> " + escapeHTML(name) + "\n" +
      "<b>Phone:</b> " + escapeHTML(phone) + "\n" +
      "<b>Amount:</b> USD " + escapeHTML(amount) + "\n" +
      "<b>Message:</b> " + escapeHTML(message);

    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML"
        })
      }
    );

    const result = await response.json();

    if (!result.ok) {
      throw new Error("Telegram could not send the message.");
    }

    res.json({ message: "Your inquiry was sent successfully." });

  } catch (error) {
    console.error("Inquiry error:", error.message);
    res.status(500).json({
      message: "Unable to send inquiry. Please try again."
    });
  }
});

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
