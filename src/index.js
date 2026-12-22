const TELEGRAM_CHANNEL = "@captian_hook1";

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          ...cors,
          "Content-Type": "application/json"
        }
      });

    const url = new URL(request.url);

    if (url.pathname !== "/api/verify") {
      return json({ error: "Not found" }, 404);
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    try {
      const { id } = await request.json();

      if (!id || !env.BOT_TOKEN) {
        return json({ error: "Missing information" }, 400);
      }

      const telegram = await fetch(
        `https://api.telegram.org/bot${env.BOT_TOKEN}/getChatMember?chat_id=${TELEGRAM_CHANNEL}&user_id=${id}`
      );

      const result = await telegram.json();

      if (!result.ok) {
        return json({ error: "Could not verify membership" }, 400);
      }

      const status = result.result.status;

      if (!["member", "administrator", "creator"].includes(status)) {
        return json({ error: "ابتدا عضو کانال شوید." }, 403);
      }

      const key = "CAPTAIN-" +
        crypto.randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase();

      return json({
        success: true,
        key
      });

    } catch (error) {
      return json({ error: "Server error" }, 500);
    }
  }
};
