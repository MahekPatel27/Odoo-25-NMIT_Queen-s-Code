@echo off
echo Starting SynergySphere MVP Servers...

echo.
echo Starting Backend Server...
start "Backend Server" cmd /k "cd ai-meeting-backend && node server.mjs"

echo.
echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd . && npx @angular/cli@latest serve --port 4200"

echo.
echo Both servers are starting...
echo Frontend: http://localhost:4200
echo Backend: http://localhost:3000
echo.
echo Press any key to exit...
pause
