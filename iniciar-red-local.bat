@echo off
chcp 65001 >nul
title Ferretería - Despliegue en Red Local
color 0A

echo ╔══════════════════════════════════════════════════════════════╗
echo ║         FERRETERÍA - DESPLIEGUE EN RED LOCAL                ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

:: ============================================================
:: PASO 1: Mostrar la IP local del equipo
:: ============================================================
echo [PASO 1] Descubriendo tu IP local...
echo ─────────────────────────────────────
echo.

for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
    set IP=%%a
)
:: Eliminar espacio inicial
set IP=%IP: =%

echo   Tu dirección IP local es:  %IP%
echo.
echo   Desde tu celular, abre el navegador y ve a:
echo.
echo       http://%IP%:4200
echo.
echo   (Asegúrate de estar conectado a la misma red WiFi)
echo.

:: ============================================================
:: PASO 2: Verificar/Abrir puerto 4200 en el Firewall
:: ============================================================
echo [PASO 2] Configurando Firewall de Windows...
echo ─────────────────────────────────────────────
echo.

:: Verificar si la regla ya existe
netsh advfirewall firewall show rule name="Angular Dev Server (Ferreteria)" >nul 2>&1
if %errorlevel% equ 0 (
    echo   ✓ La regla del firewall ya existe. No se necesitan cambios.
) else (
    echo   Creando regla de firewall para el puerto 4200...
    echo   (Se requieren permisos de administrador)
    echo.
    netsh advfirewall firewall add rule name="Angular Dev Server (Ferreteria)" dir=in action=allow protocol=TCP localport=4200
    if %errorlevel% equ 0 (
        echo   ✓ Regla de firewall creada exitosamente.
    ) else (
        echo   ⚠ No se pudo crear la regla automáticamente.
        echo   Ejecuta este script como Administrador, o crea la regla manualmente:
        echo.
        echo   1. Abre "Firewall de Windows con seguridad avanzada"
        echo   2. Click en "Reglas de entrada" → "Nueva regla..."
        echo   3. Selecciona "Puerto" → "TCP" → Puerto "4200"
        echo   4. Selecciona "Permitir la conexión"
        echo   5. Marca todas las redes (Dominio, Privada, Pública)
        echo   6. Nombre: "Angular Dev Server (Ferreteria)"
        echo.
    )
)
echo.

:: ============================================================
:: PASO 3: Verificar/Abrir puerto 8081 para el Backend
:: ============================================================
echo [PASO 3] Configurando Firewall para el Backend (puerto 8081)...
echo ──────────────────────────────────────────────────────────────
echo.

netsh advfirewall firewall show rule name="Spring Boot Backend (Ferreteria)" >nul 2>&1
if %errorlevel% equ 0 (
    echo   ✓ La regla del firewall para el backend ya existe.
) else (
    netsh advfirewall firewall add rule name="Spring Boot Backend (Ferreteria)" dir=in action=allow protocol=TCP localport=8081
    if %errorlevel% equ 0 (
        echo   ✓ Regla de firewall para el backend creada exitosamente.
    ) else (
        echo   ⚠ No se pudo crear la regla para el puerto 8081.
        echo   Repite los pasos manuales del Paso 2 pero con el puerto 8081.
    )
)
echo.

:: ============================================================
:: PASO 4: Iniciar el Backend (Spring Boot)
:: ============================================================
echo [PASO 4] Iniciando Backend (Spring Boot)...
echo ────────────────────────────────────────────
echo.

cd /d "%~dp0ferreteria-backend-main\demo"
start "Ferreteria Backend" cmd /k "title Ferreteria Backend && mvnw.cmd spring-boot:run"
echo   ✓ Backend iniciando en nueva ventana...
echo   Esperando 10 segundos para que el backend arranque...
timeout /t 10 /nobreak >nul
echo.

:: ============================================================
:: PASO 5: Iniciar el Frontend (Angular) expuesto a la red
:: ============================================================
echo [PASO 5] Iniciando Frontend (Angular) en red local...
echo ─────────────────────────────────────────────────────
echo.

cd /d "%~dp0ferreteria-frontend-main\ferreteria-frontend"
echo   Ejecutando: ng serve --host 0.0.0.0
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║  SISTEMA LISTO                                              ║
echo ║                                                             ║
echo ║  Frontend:  http://%IP%:4200                           ║
echo ║  Backend:   http://%IP%:8081                           ║
echo ║                                                             ║
echo ║  Abre esta dirección en el navegador de tu celular.         ║
echo ║  Presiona Ctrl+C para detener el servidor.                  ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

call npm run start:lan
