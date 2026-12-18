/**
 * Booniko Uqub - Telegram Bot Webhook Handler (Vercel Serverless Function)
 * Onboarding flow:
 * 1) /start -> Choose language (Afaan Oromoo, አማርኛ, English)
 * 2) Language selected -> Request phone number (request_contact button)
 * 3) Contact shared -> Welcome message + "Open App" Mini App button
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).send('Booniko Uqub Bot is running!');
  }

  try {
    const TOKEN = process.env.BOT_TOKEN || '9282777913:AAEcmB6hPNd5U4cJISAP-LNSqpigN0aVbbY';
    const APP_URL = 'https://boniko-uqub.vercel.app';
    const TG_API = `https://api.telegram.org/bot${TOKEN}/sendMessage`;
    const TG_ANSWER_CB = `https://api.telegram.org/bot${TOKEN}/answerCallbackQuery`;

    const sendMessage = async (chatId, text, replyMarkup = undefined) => {
      const payload = {
        chat_id: chatId,
        text,
        parse_mode: 'Markdown',
      };
      if (replyMarkup) payload.reply_markup = replyMarkup;

      await fetch(TG_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    };

    const message = req.body?.message;
    const callbackQuery = req.body?.callback_query;

    // 1) Handle /start -> Show Language Selection
    if (message && message.text && message.text.startsWith('/start')) {
      const chatId = message.chat.id;
      const firstName = message.from?.first_name || 'Maamila';

      await sendMessage(
        chatId,
        `👋 Baga nagaan dhuftan, *${firstName}*!\n\n` +
          `Maaloo afaan keessan filadhaa:\n` +
          `እባክዎ ቋንቋዎን ይምረጡ:\n` +
          `Please choose your language:`,
        {
          inline_keyboard: [
            [{ text: '🟢 Afaan Oromoo', callback_data: 'lang_om' }],
            [{ text: '🟡 አማርኛ (Amharic)', callback_data: 'lang_am' }],
            [{ text: '🔵 English', callback_data: 'lang_en' }],
          ],
        }
      );
      return res.status(200).json({ ok: true });
    }

    // 2) Handle Language Selection -> Request Phone Number
    if (callbackQuery) {
      const chatId = callbackQuery.message?.chat?.id;
      const data = callbackQuery.data || '';

      // Acknowledge button press so Telegram stops the loading spinner
      await fetch(TG_ANSWER_CB, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callback_query_id: callbackQuery.id }),
      });

      if (!chatId) return res.status(200).json({ ok: true });

      const prompts = {
        lang_om: {
          text:
            `✅ *Afaan Oromoo* filattaniittu!\n\n` +
            `Itti fufuuf maaloo qabduu armaan gadii tuquun *lakkoofsa bilbilaa* keessan nuuf qoodaa:`,
          btn: '📱 Lakkoofsa Bilbilaa Qoodi',
        },
        lang_am: {
          text:
            `✅ *አማርኛ* መርጠዋል!\n\n` +
            `ለመቀጠል እባክዎ ከታች ያለውን ቁልፍ በመጫን *ስልክ ቁጥርዎን* ያጋሩ:`,
          btn: '📱 ስልክ ቁጥር ያጋሩ',
        },
        lang_en: {
          text:
            `✅ You selected *English*!\n\n` +
            `To continue, please tap the button below to *share your phone number*:`,
          btn: '📱 Share Phone Number',
        },
      };

      const chosen = prompts[data];
      if (chosen) {
        await sendMessage(chatId, chosen.text, {
          keyboard: [[{ text: chosen.btn, request_contact: true }]],
          resize_keyboard: true,
          one_time_keyboard: true,
        });
      }
      return res.status(200).json({ ok: true });
    }

    // 3) Handle Shared Phone Number -> Remove Keyboard & Show "Open App" Button
    if (message && message.contact) {
      const chatId = message.chat.id;
      const firstName = message.from?.first_name || 'Maamila';
      const phone = message.contact.phone_number || '';

      // Remove the custom contact request keyboard
      await sendMessage(
        chatId,
        `✅ Galatoomaa, *${firstName}*! Lakkoofsi bilbilaa keessan (${phone}) fudhatameera.`,
        { remove_keyboard: true }
      );

      // Send the Mini App launch button
      await sendMessage(
        chatId,
        `🚗 *Booniko Uqub* banuuf qabduu armaan gadii tuqaa:`,
        {
          inline_keyboard: [
            [
              {
                text: '🚗 Booniko Uqub Bani (Open App)',
                web_app: { url: APP_URL },
              },
            ],
          ],
        }
      );
      return res.status(200).json({ ok: true });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(500).json({ ok: false, error: 'Internal Server Error' });
  }
}
