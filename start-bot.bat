@echo off
REM ╔════════════════════════════════════════╗
REM ║ TELEGRAM BOT - Windows Auto-Restart    ║
REM ║ Faylni .bat deb saqlang va o'zini    ║
REM ║ 2 marta click qiling                  ║
REM ╚════════════════════════════════════════╝

color 0A
echo.
echo ╔════════════════════════════════════════╗
echo ║ 🤖 TELEGRAM BOT STARTING...             ║
echo ╚════════════════════════════════════════╝
echo.

:loop
echo [%date% %time%] Bot ishga tushmoqda...
node index.js

echo.
echo ⚠️  Bot to'xtadi! 5 soniyadan keyin qayta ishga tushadii...
echo.
timeout /t 5

goto loop

REM Bot muammosi bo'lsa:
REM - Node.js o'rnatilganiga tekshiring: node --version
REM - package.json/node_modules mavjudligini tekshiring
REM - .env fayli to'g'ri ekaniga tekshiring
