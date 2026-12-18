@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || goto :nonode
where npm >nul 2>&1 || goto :nonode
node -e "const [a,b]=process.versions.node.split('.').map(Number);if(a<22||(a===22&&b<12))process.exit(1)" || goto :nonode
set "ROOT=%~dp0"
set "PORT=5013"
set "CORS_ORIGIN=http://localhost:5183"
set "VITE_API_URL=/api"
node "%ROOT%Kiem_Tra_Server.cjs" ports || goto :portsbusy
echo [1/4] Kiem tra MySQL XAMPP...
if exist "C:\xampp\mysql_start.bat" (
  netstat -ano | findstr /C:":3306 " | findstr /C:"LISTENING" >nul || start "MySQL" "C:\xampp\mysql_start.bat"
)
cd /d "%ROOT%backend"
if not exist ".env" (
  node -e "const fs=require('fs'),crypto=require('crypto');fs.writeFileSync('.env',fs.readFileSync('.env.example','utf8').replace('replace_with_random_secret',crypto.randomBytes(32).toString('hex')))" || goto :failed
)
echo [2/4] Cai dat backend...
if not exist "node_modules\express\package.json" (call npm ci || goto :failed)
cd /d "%ROOT%frontend"
echo [3/4] Cai dat frontend...
if not exist "node_modules\vite\package.json" (call npm ci || goto :failed)
echo [4/4] Khoi dong website...
cd /d "%ROOT%backend"
start "Nihongo MySQL V5 - API 5013" cmd /k "npm start"
cd /d "%ROOT%frontend"
start "Nihongo MySQL V5 - Web 5183" cmd /k "npm run dev -- --strictPort"
node "%ROOT%Kiem_Tra_Server.cjs" ready || goto :notready
start "" "http://localhost:5183/#home"
echo Web: http://localhost:5183 - API: http://localhost:5183/api/health
pause
exit /b 0
:nonode
echo Can cai Node.js 22.12 tro len va npm. Sau do mo lai file nay.
pause
exit /b 1
:failed
echo Cai dat that bai. Kiem tra mang, Node.js va thong bao npm o tren.
pause
exit /b 1

:portsbusy
echo Cong 5183 hoac 5013 dang bi chiem. Dong server tuong ung roi chay lai.
pause
exit /b 1
:notready
echo Khong xac nhan duoc ban MySQL V5. Kiem tra hai cua so server.
echo Khong mo website cu.
pause
exit /b 1
