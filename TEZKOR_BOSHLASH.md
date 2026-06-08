# ⚡ TEZKOR BOSHLANG'ICH (5 MINUT)

## 🎯 Maqsad
Telegram Kino Botni kompyuteringizda ishga tushirish

---

## 1️⃣ NODE.JS O'RNATISH

### Windows:
```
https://nodejs.org/en/download/ → LTS → yuklab oling → o'rnatish
```

### Mac:
```bash
brew install node
```

### Linux:
```bash
sudo apt update && sudo apt install nodejs npm
```

**Tekshirish:**
```bash
node --version
npm --version
```

---

## 2️⃣ PAPKA YARATISH VA SETUP

```bash
# Yangi papka
mkdir telegram-bot
cd telegram-bot

# package.json va dependencies
npm init -y
npm install node-telegram-bot-api

# Fayllarni joylang:
# - index.js (TUZATILGAN VERSIYA)
# - db.js (DATABASE)
```

---

## 3️⃣ .ENV FAYLI YARATISH

`.env` fayli yarating:

```ini
BOT_TOKEN=YOUR_TOKEN_HERE
ADMIN_IDS=YOUR_ID
CHANNELS=@kanal1,@kanal2
```

**Token olish:**
1. Telegram'da `@BotFather` qidiring
2. `/newbot` yuboring
3. Bot nomini qo'ying
4. Token'ni ko'chiring

**ID olish:**
1. Bot'ga `/start` yuboring
2. Sizning xabaringni `@raw_data_bot` ga forward qiling
3. `"id": XXXXX` - bu sizning ID'ingiz

---

## 4️⃣ BOTNI ISHGA TUSHIRISH

### VARIANT A - Oddiy (1 marta):
```bash
node index.js
```

### VARIANT B - Hamesha ishlatish:

**Windows:** `start-bot.bat` ni 2 marta click qiling

**Mac/Linux:**
```bash
chmod +x start-bot.sh
./start-bot.sh
```

---

## 5️⃣ TELEGRAM'DA TEST QILISH

1. Telegram'da botingizni (`@botusername`) qidiring
2. `/start` yuboring
3. Xabar ko'rishingiz kerak ✅

**Agar xabar yo'q bo'lsa:**
- Terminal'da xatolarni ko'ring
- `.env` to'g'ri ekaniga tekshiring
- Token haqiqiyligini tekshiring

---

## 🎥 KINO QO'SHISH (ADMIN UCHUN)

Bot'ga admin message yuboring:

```
/add
> Kino kod: 1001
> Nomi: Titanic
> Video yuboring
```

Foydalanuvchi `/start` yuborganda:
- "1001" yuborsalar → Video oladi ✅

---

## 📋 TUZATILGAN NIMA

| Muammo | Tuzatish |
|--------|----------|
| 🐛 Obuna takrorlanishi | ✅ Cache sistem |
| 🐛 API latency | ✅ 2sec wait |
| 🐛 Xato handling | ✅ Try-catch |
| 🚀 Performance | ✅ Caching |

---

## 🔥 COMMON XATOLAR VA YECHIMLARI

```
❌ "Cannot find module 'node-telegram-bot-api'"
✅ npm install node-telegram-bot-api

❌ "Invalid token"
✅ .env'da BOT_TOKEN tekshiring

❌ "Bot javob bermaydi"
✅ Kanal ro'yxatida bot admin ekaniga tekshiring

❌ "EADDRINUSE"
✅ Boshqa port ko'ring yoki process'ni kill qiling
```

---

## 📞 YORDAM

Agar muammo bo'lsa:
1. Terminal/CMD'ni aching
2. Bot loglarini o'qing
3. Xato ko'rsatayotgan qatorni tekshiring

```bash
# Verbose log
node index.js 2>&1
```

---

## 🎉 TAYYOR!

Shu bo'ldi! Bot 24/7 ishga tushgan 🚀

**Keyingi qadam:** VPS'ga deploy qilish
(Agar 24/7 istaysiz)

---

**Muvaffaqiyatlar! 💪**
