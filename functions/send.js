export async function onRequestPost(context) {
  try {
    const data = await context.request.json();

    const username = data.username?.toString().trim();
    const loginStatus = data.loginStatus?.toString().trim();

    if (!username || !loginStatus) {
      return Response.json(
        { error: "البيانات ناقصة" },
        { status: 400 }
      );
    }

    const BOT_TOKEN = context.env.TELEGRAM_BOT_TOKEN;
    const CHAT_ID = context.env.TELEGRAM_CHAT_ID;

    if (!BOT_TOKEN || !CHAT_ID) {
      return Response.json(
        { error: "إعدادات البوت ناقصة" },
        { status: 500 }
      );
    }

    const message =
      `إشعار تسجيل دخول\nاسم المستخدم: ${username}\nالحالة: ${loginStatus}`;

    const response = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: message
        })
      }
    );

    if (!response.ok) {
      return Response.json(
        { error: "فشل الإرسال" },
        { status: 502 }
      );
    }

    return Response.json({ success: true });

  } catch {
    return Response.json(
      { error: "حدث خطأ" },
      { status: 500 }
    );
  }
}
