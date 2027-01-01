export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json();
    const text = body.message || body.text;

    if (!text) {
      return new Response(JSON.stringify({ ok: false, error: "النص فارغ" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const tgRes = await fetch(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text,
          parse_mode: "HTML",
        }),
      }
    );

    const data = await tgRes.json();
    return new Response(JSON.stringify(data), {
      status: tgRes.ok ? 200 : 500,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: "طلب غير صالح" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}
