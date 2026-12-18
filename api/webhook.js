/**
 * Booniko Uqub - Telegram Bot Webhook Handler (Vercel Serverless Function)
 * Place this file at: api/webhook.js in your Vercel project.
 *
 * Security Tip: For production, store your Bot Token in Vercel Environment Variables
 * as `BOT_TOKEN` instead of hardcoding it in the file.
 */
export default async function handler(req, res) {
  // Health check for GET requests (e.g., opening https://boniko-uqub.vercel.app/api/webhook in browser)
  if (req.method !== 'POST') {
    return res.status(200).send('Booniko Uqub Bot is running!');
  }

  try {
    // Use process.env.BOT_TOKEN if configured on Vercel, otherwise fallback to token
    const TOKEN = process.env.BOT_TOKEN || '9282777913:AAEcmB6hPNd5U4cJISAP-LNSqpigN0aVbbY';
    const APP_URL = 'https://boniko-uqub.vercel.app';
    const TG_API = `https://api.telegram.org/bot${TOKEN}/sendMessage`;

    const message = req.body?.message;

    // Handle /start command
    if (message && message.text && message.text.startsWith('/start')) {
      const chatId = message.chat.id;
      const firstName = message.from?.first_name || 'Maamila';
      const text =
        `👋 Baga gara *Booniko Uqub* nagaan dhuftan, ${firstName}!\n\n` +
        `Tikeetii carraa konkolaataa filachuuf qabduu armaan gadii tuqaa.`;

      await fetch(TG_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: '🚗 Booniko Uqub Bani (Open App)',
                  web_app: { url: APP_URL },
                },
              ],
            ],
          },
        }),
      });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(500).json({ ok: false, error: 'Internal Server Error' });
  }
}
