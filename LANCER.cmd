@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Installez Node.js 22 ou 24 puis relancez ce fichier.
 pause
 exit /b 1
)
echo MadrassaOS - Prototype SMS-Antigravity
echo Ouvrez http://127.0.0.1:8080
echo Si le port est occupe, arretez d'abord l'ancien serveur Antigravity.
echo Ctrl+C pour arreter. Aucune donnee Supabase n'est utilisee.
node serveur.cjs
pause
