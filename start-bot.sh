#!/bin/bash

# ╔════════════════════════════════════════╗
# ║ TELEGRAM BOT - Linux/Mac Auto-Restart  ║
# ║ Foydalanish:                           ║
# ║   chmod +x start-bot.sh                ║
# ║   ./start-bot.sh                       ║
# ╚════════════════════════════════════════╝

clear

echo ""
echo "╔════════════════════════════════════════╗"
echo "║ 🤖 TELEGRAM BOT STARTING...             ║"
echo "╚════════════════════════════════════════╝"
echo ""

# Rang'li output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Node.js tekshirish
if ! command -v node &> /dev/null
then
    echo -e "${RED}❌ Node.js o'rnatilmagan!${NC}"
    echo "O'rnatish: brew install node (Mac) yoki apt install nodejs (Linux)"
    exit 1
fi

# npm tekshirish
if ! command -v npm &> /dev/null
then
    echo -e "${RED}❌ npm o'rnatilmagan!${NC}"
    exit 1
fi

# .env tekshirish
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env fayli topilmadi!${NC}"
    echo "1. .env.example'dan .env yarating"
    echo "2. BOT_TOKEN qo'ying"
    exit 1
fi

# npm dependencies tekshirish
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 npm dependencies o'rnatilmoqda...${NC}"
    npm install
fi

# Bot'ni infinite loopda ishga tushirish
while true
do
    echo -e "${GREEN}[$(date '+%Y-%m-%d %H:%M:%S')] Bot ishga tushmoqda...${NC}"
    node index.js
    
    echo ""
    echo -e "${RED}⚠️  Bot to'xtadi!${NC}"
    echo -e "${YELLOW}5 soniyadan keyin qayta ishga tushadii...${NC}"
    echo ""
    
    sleep 5
done

# Interrupt signal'da graceful shutdown
trap 'echo "Bot to'xtatildi"; exit 0' SIGINT
