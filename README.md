# Image Processor Microservices

A robust, event-driven image processing application built with a Microservices architecture. This project uses Node.js, Express, TypeScript, Prisma ORM, RabbitMQ, Sharp, and a modern Next.js frontend.

---

## 🏗️ System Architecture

The system consists of modular, decoupled microservices that communicate asynchronously using RabbitMQ.

```mermaid
---
id: 2b320cdc-7359-4b2c-978d-a31b1f8ced3a
---
graph TD
    Client[Next.js Frontend] -->|HTTP| AuthS[Auth Service]
    Client -->|HTTP| ImageS[Image Service]
    
    AuthS -->|DB| AuthDB[(PostgreSQL)]
    ImageS -->|DB| ImageDB[(PostgreSQL)]
    
    AuthS -->|Publish: user.registered| RMQ[RabbitMQ]
    ImageS -->|Publish: image.uploaded| RMQ
    
    RMQ -->|Consume: user.registered| MailS[Mail Service]
    RMQ -->|Consume: image.uploaded| ImageWorker[Image Worker]
    
    ImageWorker -->|Process: Sharp| Disk[Storage]
    ImageWorker -->|Update DB| ImageDB
    ImageWorker -->|Publish: image.processed| RMQ
    
    RMQ -->|Consume: image.processed| NotifS[Notification Service]
    NotifS -->|DB| NotifDB[(PostgreSQL)]
    
    Client -->|Poll: Status| ImageS
    Client -->|Fetch: Notifications| NotifS
```

---

## ✨ Key Features

### 🔐 Advanced Authentication
- **Secure JWT Auth**: Access and Refresh token pattern for secure session management.
- **OTP Verification**: Multi-factor security for sensitive operations.
- **Forgot Password Workflow**: Secure password recovery via OTP and email verification.
- **Account Isolation**: UUID-based user identifiers to ensure strict data privacy.

### 🖼️ Image Processing
- **Event-Driven Pipeline**: Decoupled processing ensures high availability and responsiveness.
- **Auto-Compression**: High-performance optimization using the Sharp library.
- **Real-time Status Tracking**: Live dashboard updates for `Queued`, `Processing`, and `Completed` states.
- **Secure Downloads**: Proxy-protected local downloads with proper filename resolution.

### 🔔 Notifications & Communication
- **Background Mailer**: Automated welcome and status emails via RabbitMQ events.
- **In-App Alerts**: Real-time notifications for completed tasks, positioned with auto-hide logic.

---

## 🛠️ Microservices Breakdown

*   **Auth Service (`/services/auth-service`)**: Handles registration, login, JWT management, and **OTP/Forgot Password** logic.
*   **Image Service (`/services/image-service`)**: Manages uploads, processing queue, and job history.
*   **Mail Service (`/services/mail-service`)**: Listens for user events to send transactional emails.
*   **Notification Service (`/services/notification-service`)**: Processes image completion events to generate user alerts.
*   **Shared Module (`/shared`)**: Centralized package for types, utilities (RabbitMQ, JWT), and middlewares.

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18+)
- **Docker** (for RabbitMQ & PostgreSQL)
- **Git**

### 2. Setup RabbitMQ
Start a standalone RabbitMQ container with the management UI:
```bash
docker run -d --name rabbitmq-server -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

### 3. Installation
Install dependencies for all components in one go:
```bash
npm run install:all
```

### 4. Running the Dashboard
Open separate terminal windows and run the following from the root:

- **Auth Service:** `npm run dev:auth`
- **Image Service:** `npm run dev:image`
- **Mail Service:** `npm run dev:mail`
- **Notification Service:** `npm run dev:notification`
- **Next.js Client:** `npm run dev:client`

---

## 📄 License
ISC License.
