export async function onRequestPost(context) {
  const { request, env } = context;

  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return new Response(
      JSON.stringify({ ok: false, error: "إعدادات تيليجرام غير مكتملة" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const body = await request.json();
    const text = (body.message || body.text || "").toString().trim();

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
          text: text.slice(0, 4000),
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      }
    );

    const data = await tgRes.json();
    return new Response(JSON.stringify(data), {
      status: tgRes.ok ? 200 : 502,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: "طلب غير صالح" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}
