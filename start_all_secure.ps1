Start-Process cmd.exe -ArgumentList '/k "title Ferreteria Backend && cd /d d:\Escritorio\ferreteria(1)\ferreteria-backend-main\demo && .\mvnw.cmd spring-boot:run"'
Start-Process cmd.exe -ArgumentList '/k "title Ferreteria Frontend && cd /d d:\Escritorio\ferreteria(1)\ferreteria-frontend-main\ferreteria-frontend && npm run start:lan"'
Start-Process cmd.exe -ArgumentList '/k "title Ngrok && C:\laragon\bin\ngrok\ngrok.exe http 4200 --host-header=rewrite"'
Start-Sleep -Seconds 5
try {
    $tunnels = Invoke-RestMethod -Uri "http://127.0.0.1:4040/api/tunnels"
    $publicUrl = ($tunnels.tunnels | Where-Object { $_.proto -eq 'https' }).public_url
    Write-Output "NGROK_PUBLIC_URL=$publicUrl"
} catch {
    Write-Output "NGROK_FAILED"
}
