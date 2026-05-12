@echo off
echo Konfigurowanie Git...
git init
git config user.email "montemr@gmail.com"
git config user.name "CryptGodSon"

echo Zmiana galezi na main...
git branch -M main

echo Dodawanie plikow...
git add .

echo Tworzenie commita...
git commit -m "Initial commit: XEONAI Multimodal Assistant"

echo Dodawanie repozytorium zdalnego...
git remote remove origin 2>nul
git remote add origin https://github.com/CryptGodSon/xeonai.git

echo Wysylanie na GitHub...
echo (Prawdopodobnie otworzy sie okienko w przegladarce do logowania GitHuba)
git push -u origin main

echo.
pause
