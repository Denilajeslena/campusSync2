@echo off
echo Clearing TypeScript and Vite cache...

cd frontend

echo [1/4] Stopping frontend...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5173') do taskkill /F /PID %%a 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5174') do taskkill /F /PID %%a 2>nul
timeout /t 2 /nobreak >nul

echo [2/4] Clearing cache...
if exist .vite rmdir /s /q .vite
if exist node_modules\.vite rmdir /s /q node_modules\.vite
if exist dist rmdir /s /q dist
if exist tsconfig.tsbuildinfo del tsconfig.tsbuildinfo

echo [3/4] Reinstalling dependencies...
npm install

echo [4/4] Starting frontend...
npm run dev
