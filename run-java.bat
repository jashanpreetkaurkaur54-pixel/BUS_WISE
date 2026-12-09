@echo off
setlocal
cd /d "%~dp0"
if not exist "java\classes" mkdir "java\classes"
javac -d java\classes java\src\com\buswise\*.java
if errorlevel 1 exit /b %errorlevel%
java -cp java\classes com.buswise.BusWiseServer "%~dp0" 8080
