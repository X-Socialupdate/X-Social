export async function onRequestPost(context) {
  try {
    const data = await context.request.json();
    const age = data.age?.toString().trim();
    const region = data.region?.toString().trim();

    if (!age || !region) {
      return new Response(JSON.stringify({ error: "البيانات ناقصة" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const BOT_TOKEN = context.env.TELEGRAM_BOT_TOKEN;
    const CHAT_ID = context.env.TELEGRAM_CHAT_ID;

    if (!BOT_TOKEN || !CHAT_ID) {
      return new Response(JSON.stringify({ error: "إعدادات البوت ناقصة" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const text = `تسجيل جديد\nالعمر: ${age}\nالمنطقة: ${region}`;

    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CHAT_ID, text })
    });

    if (!response.ok) {
      return new Response(JSON.stringify({ error: "فشل الإرسال إلى تليجرام" }), {
        status: 502,
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "حدث خطأ" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
