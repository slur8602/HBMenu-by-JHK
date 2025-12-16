@echo off
echo Starting local web server...
echo.
echo Open this URL on your mobile device:
echo http://192.168.1.143:8000
echo.
echo Make sure your mobile device is on the same Wi-Fi network!
echo.
echo Press Ctrl+C to stop the server
echo.
python -m http.server 8000

