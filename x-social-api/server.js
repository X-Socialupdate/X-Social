import express from "express";

const app = express();
app.use(express.json());

// السماح لصفحات الواجهة (مثل GitHub Pages) بالاتصال بالخادم
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-owner-key");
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

// --- إضافات المالك والمنشورات واللايك للجميع (بدون حذف أي شيء سابق) ---
const OWNER_KEY = process.env.OWNER_KEY || "";
const ownerPosts = [];

app.post("/api/owner/posts", (req, res) => {
  const ownerKey = req.headers["x-owner-key"];
  if (!OWNER_KEY || ownerKey !== OWNER_KEY) {
    return res.status(403).json({ error: "مسموح للمالك فقط" });
  }

  const { content } = req.body || {};
  if (!content || !String(content).trim()) {
    return res.status(400).json({ error: "اكتب نص المنشور" });
  }

  const post = {
    id: String(Date.now()),
    owner: true,
    content: String(content).trim(),
    createdAt: new Date().toISOString(),
    likes: [],
    guestLikes: 0,
  };
  ownerPosts.unshift(post);
  return res.json({ ok: true, post });
});

app.get("/api/posts", (req, res) => {
  const userId = String(req.query.userId || "");
  const data = ownerPosts.map((p) => ({
    id: p.id,
    content: p.content,
    createdAt: p.createdAt,
    likesCount: p.likes.length + (p.guestLikes || 0),
    likedByMe: userId ? p.likes.includes(userId) : false,
  }));
  return res.json({ posts: data });
});

app.post("/api/posts/:id/like", async (req, res) => {
  const { userId, username } = req.body || {};
  const post = ownerPosts.find((p) => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ error: "المنشور غير موجود" });
  }

  let liked = true;
  if (userId) {
    const idx = post.likes.indexOf(String(userId));
    if (idx === -1) {
      post.likes.push(String(userId));
      liked = true;
    } else {
      post.likes.splice(idx, 1);
      liked = false;
    }
  } else {
    post.guestLikes = (post.guestLikes || 0) + 1;
    liked = true;
  }

  const token = process.env.BOT_TOKEN;
  const chatId = process.env.CHAT_ID;
  if (liked && token && chatId) {
    const likeText = `❤️ لايك جديد على منشورك\n👤 المستخدم: ${username || userId || "زائر"}\n📝 المنشور: ${post.content}`;
    fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: likeText }),
    }).catch(() => {});
  }

  return res.json({
    ok: true,
    liked,
    likesCount: post.likes.length + (post.guestLikes || 0),
  });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on ${port}`));
