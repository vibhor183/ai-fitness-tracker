# Fitness Microservice Spring Boot Application

## Overview

This project is a **microservices-based fitness tracking application** built using Spring Boot, React, RabbitMQ, and Keycloak for authentication. The system is designed with several independent services to handle user management, activity tracking, AI-powered fitness recommendations, and configuration management. It also includes API Gateway and Service Discovery for robust and scalable deployment.

---

## Architecture

**Main Components:**

- **User Service:** Manages user data and validation.
- **Activity Service:** Handles tracking and management of user fitness activities. Publishes activity data to RabbitMQ.
- **AI Service:** Consumes activity data from RabbitMQ, analyzes it using AI (Gemini API), and generates recommendations, suggestions, and safety guidelines for users.
- **Config Server:** Centralized configuration management for all microservices.
- **Eureka Server:** Service discovery for dynamic registration and lookup of microservices.
- **Frontend:** React-based SPA for user interaction, authentication, and display of activity data and AI recommendations.

**Supporting Technologies:**

- **RabbitMQ:** Message broker for asynchronous communication between Activity Service and AI Service.
- **Keycloak:** Open-source identity and access management for authentication and authorization.
- **Gemini API:** Used by AI Service for generating fitness recommendations.

---

## Features

- **User Authentication and Authorization** using OAuth2 via Keycloak.
- **Activity Tracking:** Log and manage fitness activities (type, duration, calories, etc.).
- **AI-Driven Recommendations:** Receive personalized analyses, improvements, and safety tips for logged activities.
- **Service Discovery** via Eureka.
- **Centralized Configuration** via Spring Cloud Config.
- **Frontend SPA:** Responsive React app with protected routes, login/logout, activity forms, and detailed feedback.

---

## Microservices Details

### 1. User Service
Handles user data, authentication integration, and user validation.

### 2. Activity Service
- Receives activity logs from users.
- Validates users.
- Saves activity data.
- Publishes activity to RabbitMQ for AI processing.

### 3. AI Service
- Subscribes to RabbitMQ activity queue.
- Generates analysis and recommendations using Gemini API.
- Returns structured feedback (analysis, improvements, suggestions, safety guidelines).

### 4. Config Server
- Centralizes configuration for all services.

### 5. Eureka Server
- Registers and discovers all services.

### 6. Frontend (React)
- Authenticates with Keycloak.
- Allows users to log and view activities.
- Displays AI-generated recommendations per activity.

---

## Local Development & Running

### Prerequisites

- Java 17+
- Node.js and npm (for frontend)
- Docker & Docker Compose

### Step 1: Set Up Infrastructure (Non-Docker)

Since you are not using Docker Desktop, you need to provide the following services manually or via cloud providers:

#### 1. Database & Messaging
- **MySQL**: Install locally or use a cloud provider. Create a database named `fitnessuser`.
- **MongoDB**: Install locally or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (Free Tier).
- **RabbitMQ**: Install locally or use [CloudAMQP](https://www.cloudamqp.com/) (Free Tier).

#### 2. Identity Management (Keycloak)
- Install Keycloak locally by downloading the distribution from [Keycloak.org](https://www.keycloak.org/downloads).
- Start it using: `bin/kc.sh start-dev --http-port 8181`.
- Follow the [Keycloak Configuration](#step-2-configure-keycloak) section to set up the realm and client.

#### 3. Environment Variables
Set the following environment variables (or update them in your shell/IDE) before starting the microservices:

| Variable | Description | Default (Local) |
| :--- | :--- | :--- |
| `MYSQL_DB_URL` | MySQL Connection URL | `jdbc:mysql://localhost:3306/fitnessuser` |
| `MYSQL_DB_USERNAME` | MySQL Username | `root` |
| `MYSQL_DB_PASSWORD` | MySQL Password | `root` |
| `ACTIVITYSERVICE_MONGODB_URI` | MongoDB URI for Activity Service | `mongodb://localhost:27017/fitnessactivity` |
| `AISERVICE_MONGODB_URI` | MongoDB URI for AI Service | `mongodb://localhost:27017/fitnessrecommendation` |
| `RABBITMQ_HOST` | RabbitMQ Hostname | `localhost` |
| `RABBITMQ_PORT` | RabbitMQ Port | `5672` |
| `KEYCLOAK_JWK_SET_URI` | Keycloak JWK Set URI | `http://localhost:8181/realms/fitness-oauth2/protocol/openid-connect/certs` |

---

### Step 2: Configure Keycloak

1.  Access Keycloak Admin Console at [http://localhost:8181](http://localhost:8181) (Login with `admin`/`admin`).
2.  **Create a Realm**:
    *   Click on the realm dropdown (top left) and select **Create Realm**.
    *   Name: `fitness-oauth2`.
3.  **Create a Client**:
    *   Go to **Clients** -> **Create client**.
    *   Client ID: `oauth2-pkce-client`.
    *   Client type: `OpenID Connect`.
4.  **Configure Client Settings**:
    *   **Capability config**: Enable **Client authentication** (off for public client/PKCE), **Standard flow**, and **Direct access grants**.
    *   **Login settings**:
        *   Valid Redirect URIs: `http://localhost:5173/*`
        *   Web Origins: `http://localhost:5173`
5.  **Create a User**:
    *   Go to **Users** -> **Add user**.
    *   Username: `testuser`.
    *   Set a password in the **Credentials** tab (turn off **Temporary**).

### Step 3: Configure RabbitMQ

RabbitMQ is automatically configured by the `docker-compose.yml`.
*   **Management UI**: [http://localhost:15672](http://localhost:15672) (`guest`/`guest`)
*   **Exchange**: `fitness.exchange` (Type: `direct`) - *Automatically created by Spring Boot on startup*
*   **Queue**: `activity.queue` - *Automatically created by Spring Boot on startup*
*   **Routing Key**: `activity.tracking`

### Step 4: Start Microservices (All-at-Once Script)

I have created a PowerShell script to automate starting all microservices and the frontend in separate windows. This is much faster than running each command manually.

1.  **Open PowerShell** in the project root directory.
2.  **Run the script**:
    ```powershell
    .\run-all.ps1
    ```
    *Note: If you get a script execution policy error, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` first.*

This script will:
- Start **Config Server** and wait 10 seconds.
- Start **Eureka Server** and wait another 10 seconds.
- Start **User, Activity, AI, and Gateway** services.
- Start the **Frontend** development server.

---

### Step 5: Manual Startup (Alternative)

If you prefer to start services individually, run these commands in separate terminals:

---

## Configuration Details

- **Keycloak Realm**: `fitness-oauth2`
- **Keycloak Client**: `oauth2-pkce-client`
- **RabbitMQ Host**: `localhost:5672`
- **MySQL DB**: `fitnessuser`
- **MongoDB DB**: `fitnessactivity`, `fitnessrecommendation`

---

## Example API Flow

1. **User logs in** (via Keycloak in Frontend)
2. **User logs activity** (sent to Activity Service)
3. **Activity Service** validates user and saves activity, then publishes to RabbitMQ.
4. **AI Service** consumes activity, analyzes it with Gemini, and stores recommendation.
5. **Frontend** fetches and displays analysis, improvements, suggestions, safety.

---

## Project Structure

```
Fitness_Microservice_sb/
├── activityservice/
├── aiservice/
├── configserver/
├── eureka/
├── userservice/
├── fitness-app-frontend/
```

---

## Frontend UX

- **Login/Logout** with Keycloak.
- **Activity Form** for adding activities.
- **Activity List** shows all logged activities.
- **Activity Detail** displays AI-powered recommendations, improvements, and safety tips.

---

## Contributing

1. Fork the repository.
2. Make changes in a feature branch.
3. Submit a PR with clear description.

---

## License

[MIT License](LICENSE)

---

## Credits

- Spring Boot, Spring Cloud
- React
- Keycloak
- RabbitMQ
- Gemini API

---
