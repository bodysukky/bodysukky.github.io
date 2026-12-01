/**
 * Cloudflare Worker: secure proxy between the website form and a Telegram bot.
 *
 * Why: a bot token in front-end JS is public — anyone could read it and spam the chat.
 * The worker keeps the token secret and only accepts requests from the site's own domain.
 *
 * Setup (free tier is enough):
 *   1. Create a bot with @BotFather, copy the token.
 *   2. Send any message to the bot, then open
 *      https://api.telegram.org/bot<TOKEN>/getUpdates to find your chat id.
 *   3. Create a Worker at dash.cloudflare.com, paste this file.
 *   4. In Worker settings add secrets: BOT_TOKEN, CHAT_ID, and variable ALLOWED_ORIGIN
 *      (e.g. https://your-site.com).
 *   5. Put the Worker URL into TELEGRAM_ENDPOINT in script.js.
 */
export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'POST' || request.headers.get('Origin') !== env.ALLOWED_ORIGIN) {
      return new Response('Forbidden', { status: 403, headers: cors });
    }

    let text;
    try {
      ({ text } = await request.json());
    } catch {
      return new Response('Bad request', { status: 400, headers: cors });
    }
    if (typeof text !== 'string' || !text.trim() || text.length > 1500) {
      return new Response('Bad request', { status: 400, headers: cors });
    }

    const tg = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.CHAT_ID, text }),
    });

    return new Response(tg.ok ? 'ok' : 'error', { status: tg.ok ? 200 : 502, headers: cors });
  },
};
