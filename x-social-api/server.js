import express from "express";

const app = express();
app.use(express.json());

// السماح لصفحات الواجهة (مثل GitHub Pages) بالاتصال بالخادم
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.post("/api/submit", async (req, res) => {
  const { name, age, area } = req.body || {};

  if (!name || !age || !area) {
    return res.status(400).json({ error: "يرجى إدخال الاسم والعمر والمنطقة" });
  }

  const token = process.env.BOT_TOKEN;
  const chatId = process.env.CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({ error: "إعدادات البوت غير مكتملة في الخادم" });
  }

  const text =
    `🆕 بيانات جديدة (X-Social)\n` +
    `👤 الاسم: ${name}\n` +
    `🎂 العمر: ${age}\n` +
    `📍 المنطقة: ${area}`;

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });

    if (!tgRes.ok) {
      return res.status(502).json({ error: "فشل الإرسال إلى تيليجرام" });
    }

    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: "خطأ في الاتصال بتيليجرام" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on ${port}`));
