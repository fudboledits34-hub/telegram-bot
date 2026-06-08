# 🤖 TELEGRAM KINO BOT - TO'LIQ QO'LLANMA

## 📋 TUZATILGAN MUAMMOLAR

### ✅ TUZATILGAN:
1. **Majburiy obuna tekshirvosining takrorlanish muammosi**
   - Obuna bo'lgan foydalanuvchilar qayta-qayta obuna bo'lishni so'rayotgan
   - Fix: Cache sistem qo'shildi va API delay'ni bartaraf qilish uchun 2 soniya kutish

2. **Telegram API latency muammosi**
   - getChatMember() API'nda 1-2 soniya kechikish bo'ladi
   - Fix: 2 soniya wait qo'shildi + cache system

3. **Xatolarni qayta ishlash**
   - API xatolarida false positive'lar
   - Fix: Xeta handling yaxshi qilindi

4. **Cache qo'shildi**
   - Hamma so'rovda API'ga chiqmaslik
   - 5 minut vaqtida subscription status xotirada saqlanadi

---

## 🚀 KOMPYUTERDA ISHLATISH

### **QADAM 1: Node.js O'rnatish**

**Windows:**
1. https://nodejs.org/en/download/ -> LTS versiyasini yuklab oling
2. O'rnatishni bajaing
3. Terminal'da tekshiring:
```bash
node --version
npm --version
```

**Mac:**
```bash
brew install node
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install nodejs npm
```

---

### **QADAM 2: Bot Fayllarini Tayyorlash**

1. **Yangi folder yarating:**
```bash
mkdir telegram-bot
cd telegram-bot
```

2. **package.json yarating:**
```bash
npm init -y
npm install node-telegram-bot-api
```

3. **index-FIXED.js faylini asosiy joyga ko'chiring** (index.js deb o'zgartiring)

4. **.env faylini yarating:**
```bash
BOT_TOKEN=YOUR_TELEGRAM_BOT_TOKEN_HERE
ADMIN_IDS=123456789,987654321
CHANNELS=@kanal1,@kanal2,-1002355424183
```

**Bot Token Olish:**
- Telegram'da @BotFather'ni topib uni /start qiling
- /newbot komandasini kiriting
- Bot nomini va username'ni qo'ying
- Token'ni olib .env'ga qo'ying

---

### **QADAM 3: Bot Ishlatish**

**BIRINCHI VARIANT - Oddiy ishlatish:**
```bash
node index.js
```

**IKKINCHI VARIANT - Hamesha ishlatish (Windows):**

`start-bot.bat` fayini yarating:
```batch
@echo off
:start
node index.js
timeout /t 5
goto start
```

Bu fayilga 2 marta click qiling - bot auto-restart bo'ladi.

**UCHINCHI VARIANT - Hamesha ishlatish (Linux/Mac):**

`start-bot.sh` fayini yarating:
```bash
#!/bin/bash
while true
do
  node index.js
  sleep 5
done
```

```bash
chmod +x start-bot.sh
./start-bot.sh
```

---

## 🖥️ KOMPYUTERGA XIZMAT SIFATIDA SOZLASH

### **Windows - Task Scheduler orqali:**

1. **PowerShell (Admin) ochib:**
```powershell
$action = New-ScheduledTaskAction -Execute "node.exe" -Argument "C:\path\to\index.js"
$trigger = New-ScheduledTaskTrigger -AtStartup
Register-ScheduledTask -Action $action -Trigger $trigger -TaskName "TelegramBot" -RunLevel Highest
```

2. **Yoki Start -> Task Scheduler -> Create Task:**
   - Name: "TelegramBot"
   - Trigger: "At startup"
   - Action: "node C:\path\to\index.js"

### **Linux - Systemd service:**

`/etc/systemd/system/telegram-bot.service` yarating:
```ini
[Unit]
Description=Telegram Kino Bot
After=network.target

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/telegram-bot
ExecStart=/usr/bin/node /home/pi/telegram-bot/index.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Keyin:
```bash
sudo systemctl daemon-reload
sudo systemctl enable telegram-bot
sudo systemctl start telegram-bot

# Status tekshiring
sudo systemctl status telegram-bot

# Loglarni ko'ring
sudo journalctl -u telegram-bot -f
```

### **Linux - PM2 (Professional):**

```bash
# O'rnatish
npm install -g pm2

# Botni start qilish
pm2 start index.js --name "telegram-bot"

# Auto-start sozlash
pm2 startup
pm2 save

# Status
pm2 list
pm2 logs telegram-bot
```

---

## ☁️ BULUTGA DEPLOY QILISH (24/7)

### **Option 1: Heroku (Bepul)**
1. https://www.heroku.com'ga ro'yxatdan o'ting
2. Procfile yarating:
```
worker: node index.js
```
3. `heroku config:set BOT_TOKEN=xxx`
4. `git push heroku main`

### **Option 2: Railway.app (Bepul)**
1. https://railway.app ga kiriting
2. GitHub repodan deploy qiling
3. Environment variables qo'ying

### **Option 3: VPS (5-10$/oy)**
- Digital Ocean
- Linode
- Vultr
- AWS Free Tier

---

## 🔧 MUAMMOLARNI HAL QILISH

### **Bot javob bermaydi**
```bash
# Token to'g'ri boshlanganiga tekshiring
# Log'ni ko'ring:
node index.js
```

### **Cache xatoligi**
```bash
# Bot'ga admin message yuboring:
/clearcache
```

### **Obuna tekshiruvi noto'g'ri**
```bash
# Kanalda bot admin ekaniga tekshiring
# Bot'ni kanal admin qilish:
  Kanal Settings -> Admins -> Bot'ni qo'shish
```

---

## 📝 .ENV Faylining Tuzilishi

```ini
# MAJBURIY!
BOT_TOKEN=1234567890:ABCDEFGhijklmnopqrstuvwxyz

# Admin Telegram ID'lari (vergul bilan ajrating)
ADMIN_IDS=123456789,987654321

# Majburiy obuna kanallari (@username yoki -100chatid)
CHANNELS=@kanal1,@kanal2,@kanal3
```

**Chat ID Topish:**
- Bot'ga `/start` yuboring
- Xabaringni forward qiling @raw_data_bot'ga
- "chat": {"id": XXXX} - bu sizning ID'ingiz

---

## 🎯 ADMIN KOMANDALAR

```
/start - Botni boshlash
/help - Yordam
/add - Kino qo'shish
/list - Barcha kinolar
/delete [kod] - Kino o'chirish
/stats - Statistika
/channels - Kanallar ro'yxati
/clearcache - Cache tozalash
```

---

## 📊 LOGS VA DEBUG

**Bot fayllarini ko'rish:**
```bash
ls -la

# Bot statusini ko'rish
curl -s https://api.telegram.org/botYOUR_TOKEN/getMe | python -m json.tool
```

**Common Xatolar:**
- `401` - Token xato
- `429` - Spam xudo
- `-401` - Bot kanal memberxona

---

## 🔐 XAVFSIZILIK MASLAHATLAR

1. ✅ BOT_TOKEN'ni hech qacha bagit qilmang
2. ✅ .env faylini .gitignore'ga qo'ying
3. ✅ ADMIN_IDS'ni faqat siz biling
4. ✅ VPS'da SSL/TLS ishlating
5. ✅ Davriy log'larni o'chirib turish

---

## 📞 YORDAM VA MASALALAR

Agar muammo bo'lsa:
1. Bot loglarini ko'ring: `node index.js 2>&1 | tee bot.log`
2. @BotFather'ga savol bering
3. Dev'ga xabar bering

---

**Muvaffaqiyatlar! 🚀**
