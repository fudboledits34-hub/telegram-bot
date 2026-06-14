const TelegramBot = require('node-telegram-bot-api');
const db = require('./db');

const BOT_TOKEN = process.env.BOT_TOKEN || '8913078893:AAFGn7803AiHKiK2SlFhrWJJgtRvXy9hk8k';
const ADMIN_IDS = (process.env.ADMIN_IDS || '6106707076').split(',').map(id => parseInt(id)).filter(Boolean);

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// ========== MAJBURIY OBUNA KANALLARI ==========
const CHANNELS = (process.env.CHANNELS || '@kinobot42').split(',').map(c => c.trim());

// Subscription cache - vaqti bilan birga xotirada saqlash
const subscriptionCache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minut

// Cache qilish
function setCacheEntry(userId, isSubscribed) {
  subscriptionCache.set(userId, {
    subscribed: isSubscribed,
    timestamp: Date.now()
  });
}

// Cache'dan o'qish
function getCachedSubscription(userId) {
  const cached = subscriptionCache.get(userId);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.subscribed;
  }
  // Eski cache'ni o'chirish
  subscriptionCache.delete(userId);
  return null;
}

// Foydalanuvchi obuna bo'lmagan kanallarni qaytaradi
async function getUnsubscribedChannels(userId, forceRefresh = false) {
  // Cache'ni tekshirish
  if (!forceRefresh) {
    const cached = getCachedSubscription(userId);
    if (cached !== null) {
      return cached ? [] : CHANNELS;
    }
  }

  const unsubscribed = [];
  
  for (const channel of CHANNELS) {
    try {
      const member = await bot.getChatMember(channel, userId);
      const validStatuses = ['member', 'administrator', 'creator', 'restricted'];
      
      if (!validStatuses.includes(member.status)) {
        unsubscribed.push(channel);
      }
    } catch (error) {
      console.error(`Kanal tekshirish xatosi (${channel}):`, error.message);
      // Hato bo'lsa kanal ro'yxatiga qo'shamiz
      unsubscribed.push(channel);
    }
  }
  
  // Cache'ga saqlash
  setCacheEntry(userId, unsubscribed.length === 0);
  
  return unsubscribed;
}

// Obuna tekshirish — barcha kanallarga a'zo bo'lsa true
async function checkSubscription(userId, forceRefresh = false) {
  const unsubscribed = await getUnsubscribedChannels(userId, forceRefresh);
  return unsubscribed.length === 0;
}

// Obuna bo'lish xabarini yuborish
async function sendSubscribeMessage(chatId, unsubscribed) {
  const buttons = unsubscribed.map(channel => ([
    { 
      text: `➕ ${channel}ga obuna bo'lish`, 
      url: `https://t.me/${channel.replace('@', '')}` 
    }
  ]));

  // Tekshirish tugmasi qo'shish
  buttons.push([{ text: '✅ Tekshirish', callback_data: 'check_subscription' }]);

  await bot.sendMessage(
    chatId,
    `❌ <b>Botdan foydalanish uchun quyidagi kanallarga obuna bo'ling:</b>\n\n` +
    unsubscribed.map((ch, i) => `${i + 1}. <code>${ch}</code>`).join('\n') +
    `\n\n✅ Obuna bo'lgach, <b>Tekshirish</b> tugmasini bosing.`,
    {
      parse_mode: 'HTML',
      reply_markup: { inline_keyboard: buttons }
    }
  );
}

// Admin tekshirish
function isAdmin(userId) {
  return ADMIN_IDS.includes(userId);
}

// /start komandasi
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  const name = msg.from.first_name || 'Foydalanuvchi';
  const userId = msg.from.id;

  try {
    const isSubscribed = await checkSubscription(userId, true); // Yangi tekshirish
    
    if (!isSubscribed) {
      const unsubscribed = await getUnsubscribedChannels(userId, true);
      return sendSubscribeMessage(chatId, unsubscribed);
    }

    bot.sendMessage(chatId,
      `🎬 Salom, <b>${name}</b>! 👋\n\n` +
      `Kino kodini yuboring va kinoni oling!\n\n` +
      `Masalan: <code>1001</code>`,
      { parse_mode: 'HTML' }
    );
  } catch (error) {
    console.error('/start xatosi:', error);
    bot.sendMessage(chatId, '❌ Xatolik yuz berdi. Keyinroq qayta harakat qiling.');
  }
});

// ✅ Tekshirish tugmasi bosilganda
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const userId = query.from.id;
  const name = query.from.first_name || 'Foydalanuvchi';
  const messageId = query.message.message_id;

  if (query.data === 'check_subscription') {
    try {
      // Cache'ni yuborish va yangi tekshirish
      subscriptionCache.delete(userId);
      
      // 2 soniya kutish (Telegram API update bo'lsin)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const unsubscribed = await getUnsubscribedChannels(userId, true);

      if (unsubscribed.length > 0) {
        // Hali obuna bo'lmagan kanallar bor
        await bot.answerCallbackQuery(query.id, {
          text: `⏳ Iltimos ${unsubscribed.length} ta kanalni tekshirib ko'ring...`,
          show_alert: false
        });

        // Xabarni yangilash
        const buttons = unsubscribed.map(channel => ([
          { text: `➕ ${channel}ga obuna bo'lish`, url: `https://t.me/${channel.replace('@', '')}` }
        ]));
        buttons.push([{ text: '✅ Qayta tekshirish', callback_data: 'check_subscription' }]);

        await bot.editMessageText(
          `❌ <b>Hali obuna bo'lmagan kanallar:</b>\n\n` +
          unsubscribed.map((ch, i) => `${i + 1}. <code>${ch}</code>`).join('\n') +
          `\n\n✅ Barcha kanallarga obuna bo'lgach, <b>Qayta tekshirish</b> tugmasini bosing.`,
          {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: 'HTML',
            reply_markup: { inline_keyboard: buttons }
          }
        );
      } else {
        // Barcha kanallarga obuna bo'lgan ✅
        await bot.answerCallbackQuery(query.id, {
          text: `✅ Tabriklaymiz! Obuna tasdiqlandi.`,
          show_alert: false
        });

        // Eski xabarni o'chirish
        try {
          await bot.deleteMessage(chatId, messageId);
        } catch (e) {
          // O'chirishning joyi yoq bo'lsa ignore qiling
        }

        // Yangi karsilash xabarini yuborish
        bot.sendMessage(chatId,
          `✅ <b>Obuna tasdiqlandi!</b>\n\n` +
          `🎬 Salom, <b>${name}</b>! 👋\n\n` +
          `Kino kodini yuboring va kinoni oling!\n\n` +
          `Masalan: <code>1001</code>`,
          { parse_mode: 'HTML' }
        );
      }
    } catch (error) {
      console.error('Callback xatosi:', error);
      await bot.answerCallbackQuery(query.id, {
        text: '❌ Xatolik yuz berdi. Keyinroq qayta harakat qiling.',
        show_alert: true
      });
    }
  }
});

// /help komandasi
bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  let helpText = `📖 <b>Yordam</b>\n\n` +
    `🎬 Kino olish: Kino kodini yuboring\n` +
    `Masalan: <code>1001</code>\n\n`;

  if (isAdmin(userId)) {
    helpText += `⚙️ <b>Admin buyruqlari:</b>\n` +
      `/add - Kino qo'shish\n` +
      `/list - Barcha kinolar\n` +
      `/delete [kod] - Kino o'chirish\n` +
      `/stats - Statistika\n` +
      `/channels - Kanallar ro'yxati\n` +
      `/clearcache - Cache'ni tozalash\n`;
  }

  bot.sendMessage(chatId, helpText, { parse_mode: 'HTML' });
});

// Cache tozalash (admin uchun)
bot.onText(/\/clearcache/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, '❌ Siz admin emassiz!');
  }

  const size = subscriptionCache.size;
  subscriptionCache.clear();
  
  bot.sendMessage(chatId, 
    `✅ Cache tozalandi! (${size} ta yozuv o'chirildi)`,
    { parse_mode: 'HTML' }
  );
});

// ========== ADMIN PANELI ==========

const addState = {};

bot.onText(/\/add/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, '❌ Siz admin emassiz!');
  }

  addState[userId] = { step: 'code' };
  bot.sendMessage(chatId, '🎬 Kino kodini kiriting (masalan: 1001):');
});

bot.onText(/\/list/, async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, '❌ Siz admin emassiz!');
  }

  const movies = db.getAllMovies();

  if (movies.length === 0) {
    return bot.sendMessage(chatId, "📭 Hozircha kino yo'q.");
  }

  let text = `🎬 <b>Barcha kinolar (${movies.length} ta):</b>\n\n`;
  movies.forEach(m => {
    text += `🔢 Kod: <code>${m.code}</code> — ${m.title}\n`;
  });

  bot.sendMessage(chatId, text, { parse_mode: 'HTML' });
});

bot.onText(/\/delete (.+)/, (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, '❌ Siz admin emassiz!');
  }

  const code = match[1].trim();
  const success = db.deleteMovie(code);

  if (success) {
    bot.sendMessage(chatId, `✅ <code>${code}</code> kodli kino o'chirildi.`, { parse_mode: 'HTML' });
  } else {
    bot.sendMessage(chatId, `❌ <code>${code}</code> kodli kino topilmadi.`, { parse_mode: 'HTML' });
  }
});

bot.onText(/\/stats/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, '❌ Siz admin emassiz!');
  }

  const stats = db.getStats();
  bot.sendMessage(chatId,
    `📊 <b>Statistika:</b>\n\n` +
    `🎬 Kinolar soni: ${stats.totalMovies}\n` +
    `👁 Jami ko'rishlar: ${stats.totalViews}\n`,
    { parse_mode: 'HTML' }
  );
});

// Kanallar ro'yxati (admin uchun)
bot.onText(/\/channels/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!isAdmin(userId)) {
    return bot.sendMessage(chatId, '❌ Siz admin emassiz!');
  }

  bot.sendMessage(chatId,
    `📢 <b>Majburiy obuna kanallari:</b>\n\n` +
    CHANNELS.map((ch, i) => `${i + 1}. <code>${ch}</code>`).join('\n') +
    `\n\n💡 Kanallarni o'zgartirish uchun .env faylida CHANNELS ni tahrirlang.`,
    { parse_mode: 'HTML' }
  );
});

// ========== XABAR QABUL QILISH ==========
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const text = msg.text;

  if (!text || text.startsWith('/')) return;

  try {
    // Admin holatini tekshirish
    if (isAdmin(userId) && addState[userId]) {
      const state = addState[userId];

      if (state.step === 'code') {
        state.code = text.trim();
        state.step = 'title';
        return bot.sendMessage(chatId, '📝 Kino nomini kiriting:');
      }

      if (state.step === 'title') {
        state.title = text.trim();
        state.step = 'file';
        return bot.sendMessage(chatId, '📁 Endi kino faylini yuboring (video):');
      }

      return;
    }

    // Majburiy obuna tekshirish
    const isSubscribed = await checkSubscription(userId);
    if (!isSubscribed) {
      const unsubscribed = await getUnsubscribedChannels(userId);
      return sendSubscribeMessage(chatId, unsubscribed);
    }

    // Kino kodi
    const movie = db.getMovie(text.trim());

    if (movie) {
      db.incrementViews(text.trim());
      bot.sendMessage(chatId, `🎬 <b>${movie.title}</b> topildi, yuklanmoqda...`, { parse_mode: 'HTML' });

      bot.sendVideo(chatId, movie.fileId, {
        caption: `🎬 <b>${movie.title}</b>\n🔢 Kod: <code>${movie.code}</code>`,
        parse_mode: 'HTML'
      });
    } else {
      bot.sendMessage(chatId,
        `❌ <code>${text.trim()}</code> kodli kino topilmadi.\n\nTo'g'ri kodni kiriting.`,
        { parse_mode: 'HTML' }
      );
    }
  } catch (error) {
    console.error('Xabar olish xatosi:', error);
  }
});

// Video qabul qilish (admin kino qo'shadi)
bot.on('video', async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!isAdmin(userId) || !addState[userId]) return;

  const state = addState[userId];

  if (state.step === 'file') {
    const fileId = msg.video.file_id;
    const code = state.code;
    const title = state.title;

    if (db.getMovie(code)) {
      delete addState[userId];
      return bot.sendMessage(chatId, `❌ <code>${code}</code> kodi allaqachon mavjud! Boshqa kod tanlang.`, { parse_mode: 'HTML' });
    }

    db.addMovie({ code, title, fileId });
    delete addState[userId];

    bot.sendMessage(chatId,
      `✅ Kino qo'shildi!\n\n` +
      `🔢 Kod: <code>${code}</code>\n` +
      `🎬 Nomi: ${title}`,
      { parse_mode: 'HTML' }
    );
  }
});

// ========== YOPIQ KANAL: JOIN REQUEST HANDLER ==========
// Foydalanuvchi yopiq kanalga "Qo'shilish so'rovi" yuborganda bot avtomatik tasdiqlaydi
bot.on('chat_join_request', async (joinRequest) => {
  const chatId = joinRequest.chat.id;
  const userId = joinRequest.from.id;
  const name = joinRequest.from.first_name || 'Foydalanuvchi';

  try {
    // Majburiy obuna kanallariga a'zo bo'lganini tekshirish
    const isSubscribed = await checkSubscription(userId, true);

    if (isSubscribed) {
      // A'zo bo'lgan — so'rovni tasdiqlash
      await bot.approveChatJoinRequest(chatId, userId);
      
      // Foydalanuvchiga xabar yuborish
      try {
        await bot.sendMessage(userId,
          `✅ <b>Tabriklaymiz, ${name}!</b>\n\n` +
          `Yopiq kanalga qo'shildingiz! 🎉\n\n` +
          `🎬 Kino kodini yuboring va kinoni oling!`,
          { parse_mode: 'HTML' }
        );
      } catch (e) {
        // Foydalanuvchi botni bloklaganda xato chiqishi mumkin
      }

      console.log(`✅ Join request tasdiqlandi: ${userId} (${name})`);
    } else {
      // A'zo bo'lmagan — so'rovni rad etish
      await bot.declineChatJoinRequest(chatId, userId);

      // Foydalanuvchiga obuna bo'lishni taklif qilish
      try {
        const unsubscribed = await getUnsubscribedChannels(userId, true);
        await bot.sendMessage(userId,
          `❌ <b>${name}</b>, yopiq kanalga kirish uchun avval majburiy kanallarga obuna bo'lishingiz kerak!\n\n`,
          { parse_mode: 'HTML' }
        );
        await sendSubscribeMessage(userId, unsubscribed);
      } catch (e) {
        // Ignore
      }

      console.log(`❌ Join request rad etildi: ${userId} (${name}) — obuna bo'lmagan`);
    }
  } catch (error) {
    console.error('Join request xatosi:', error.message);
  }
});

console.log('✅ 🤖 Bot ishga tushdi...');
console.log('📢 Majburiy obuna kanallari:', CHANNELS.join(', '));
console.log('⏰ Subscription cache vaqti: 5 minut');
