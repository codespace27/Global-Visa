@echo off
cd /d "%~dp0"
where node >nul 2>&1
if not errorlevel 1 (node server.js & exit /b)
for /d %%D in ("%LOCALAPPDATA%\OpenAI\Codex\runtimes\cua_node\*") do if exist "%%D\bin\node.exe" ("%%D\bin\node.exe" server.js & exit /b)
