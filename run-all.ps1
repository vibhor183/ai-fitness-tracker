# run-all.ps1 - Start all Fitness Microservices and Frontend in separate windows

function Start-Service {
    param (
        [string]$DisplayName,
        [string]$Path,
        [string]$Command
    )
    Write-Host "Starting $DisplayName..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$Path'; $Command"
}

# --- Infrastructure Check ---
Write-Host "--- Starting Fitness Microservices ---" -ForegroundColor Yellow
Write-Host "Note: Ensure MySQL, MongoDB, RabbitMQ, and Keycloak are running manually." -ForegroundColor Gray

# 1. Config Server (Core)
Start-Service "Config Server" "$PSScriptRoot\configserver" ".\mvnw.cmd spring-boot:run"

# 2. Eureka Server (Wait for Config Server to start)
Write-Host "Waiting 10 seconds for Config Server..." -ForegroundColor DarkGray
Start-Sleep -Seconds 10
Start-Service "Eureka Server" "$PSScriptRoot\eureka" ".\mvnw.cmd spring-boot:run"

# 3. Microservices (Wait for Eureka to start)
Write-Host "Waiting 10 seconds for Eureka Server..." -ForegroundColor DarkGray
Start-Sleep -Seconds 10

Start-Service "User Service" "$PSScriptRoot\userservice" ".\mvnw.cmd spring-boot:run"
Start-Service "Activity Service" "$PSScriptRoot\activityservice" ".\mvnw.cmd spring-boot:run"
Start-Service "AI Service" "$PSScriptRoot\aiservice" ".\mvnw.cmd spring-boot:run"
Start-Service "API Gateway" "$PSScriptRoot\gateway" ".\mvnw.cmd spring-boot:run"

# 4. Frontend
Write-Host "Starting Frontend..." -ForegroundColor Cyan
Start-Service "Frontend" "$PSScriptRoot\fitness-app-frontend" "npm run dev"

Write-Host "`nAll services have been initiated in separate windows." -ForegroundColor Green
Write-Host "Monitor them for errors and ensure infrastructure is ready!" -ForegroundColor Green
