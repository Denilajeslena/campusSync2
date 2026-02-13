@echo off
echo ========================================
echo CLEARING CACHE AND RESTARTING
echo ========================================
echo.

echo [1/5] Stopping all servers...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5000') do taskkill /F /PID %%a 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5173') do taskkill /F /PID %%a 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5174') do taskkill /F /PID %%a 2>nul
timeout /t 2 /nobreak >nul
echo Done!
echo.

echo [2/5] Clearing frontend cache...
cd frontend
if exist .vite rmdir /s /q .vite
if exist node_modules\.vite rmdir /s /q node_modules\.vite
if exist dist rmdir /s /q dist
echo Done!
echo.

echo [3/5] Clearing browser cache instructions...
echo MANUAL STEP: In your browser, press Ctrl+Shift+Delete
echo Then clear: Cached images and files
echo.
pause

echo [4/5] Starting Backend...
cd ..
start "Backend" cmd /k "cd backend && npm run dev"
timeout /t 5 /nobreak >nul
echo.

echo [5/5] Starting Frontend...
start "Frontend" cmd /k "cd frontend && npm run dev"
echo.

echo ========================================
echo DONE! Servers are starting...
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173 or 5174
echo ========================================
echo.
echo If backend still not working:
echo 1. Check backend terminal for errors
echo 2. Verify MongoDB connection in backend/.env
echo 3. Make sure MONGO_URI is correct
echo.
pause
