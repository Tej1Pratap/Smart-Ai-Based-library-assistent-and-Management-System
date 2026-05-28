# 📚 Smart AI-Based Library Assistant

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![MySQL](https://img.shields.io/badge/MySQL-00000F?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Gemini AI](https://img.shields.io/badge/Google%20Gemini-4285F4?style=for-the-badge&logo=google-gemini&logoColor=white)](https://deepmind.google/technologies/gemini/)

A full-stack, enterprise-grade **Library Management System** integrated with physical inventory tracking, digital PDF reading, Razorpay fine payments, and a powerful client-side AI Assistant capable of OCR extraction, summarization, MCQ generation, translation, and study-note generation.

Designed for modern educational institutes, this system utilizes **Role-Based Access Control (RBAC)** to provide dedicated interfaces for Admins, Librarians, and Students.

---

## 📸 Project Showcase

Below are previews of the system interface. 

To display your own screenshots on GitHub:
1. Create a folder named `screenshots` in the root of your project.
2. Save your screenshots inside that folder as `dashboard_preview.png`, `ai_assistant_preview.png`, `pdf_reader_preview.png`, and `payment_preview.png`.
3. When you push your code to GitHub, the images will automatically load below!

| **Dashboard Overview (Midnight Theme)** | **AI Book Scanner & OCR Workspace** |
|:---:|:---:|
| ![Dashboard Dashboard Preview](screenshots/dashboard_preview.png) | ![AI Assistant Workspace Preview](screenshots/ai_assistant_preview.png) |
| *Visual analytics showing book distribution, categories, active users, and overdue stats.* | *Tesseract.js OCR page scanning with side-by-side AI summarizer panel.* |

| **Digital PDF Reader** | **Razorpay Payment Gateway** |
|:---:|:---:|
| ![PDF Reader Preview](screenshots/pdf_reader_preview.png) | ![Razorpay Payment Portal](screenshots/payment_preview.png) |
| *Embedded PDF reading client tracking progress and reading history.* | *Interactive payment checkout popup for clearing outstanding library fines.* |

---

## 🌟 Key Features

### 1. 🤖 AI Book Assistant (OCR-Powered)
* **Real-time Page Scanning**: Extract text dynamically from book page images, PDFs, or live camera feeds utilizing client-side **Tesseract.js**.
* **Smart Summaries**: Chapter-wise or page-wise summaries using Google **Gemini Pro API**.
* **MCQ & Quiz Generator**: Generate study questions, test materials, and formula cards for student self-testing.
* **Smart Translation**: Instant translations of pages to help non-native students.

### 2. 👥 Role-Based Access Control (RBAC)
* **Admin Dashboard**: Real-time analytics, user database audits, role creation (Librarian/User), and structural control.
* **Librarian Panel**: Full inventory management, check-outs, returns, physical stock audits, and penalty adjustments.
* **Student Interface**: Catalog searching, personalized reading lists, digital PDF viewer, checkout history, and active fine monitoring.

### 3. 💳 Razorpay Fine Settlement
* Automated fine calculation based on due dates.
* Seamless sandbox integration with **Razorpay Web SDK** for students to pay off penalties online, immediately updating their checkout limits.

### 4. 📂 Digital & Physical Hybrid Catalog
* Digital PDF shelf with inline viewing.
* Real-time physical inventory stock level check (Available/Issued status tracking).

---

## 🛠️ Tech Stack & Architecture

### **Frontend**
* **Framework**: React.js (Vite)
* **UI styling**: Glassmorphism CSS architecture, Lucide icons, Dark & Midnight Themes
* **Libraries**: Axios (REST client), Tesseract.js (Client-side OCR), Razorpay SDK

### **Backend**
* **Framework**: Spring Boot (Java 17+)
* **Security & Persistence**: Spring Data JPA, Hibernate, MySQL, Cors configurations
* **Database**: MySQL (relational structure)
* **Third-Party APIs**: Google Gemini REST Client, Java Mail Sender

```mermaid
graph TD
    User([Student / Librarian / Admin]) -->|React UI| Frontend[React + Vite Frontend]
    Frontend -->|REST APIs / JSON| Backend[Spring Boot REST API]
    Backend -->|Spring Data JPA| DB[(MySQL Database)]
    Backend -->|OAuth/API| Gemini[Google Gemini AI]
    Frontend -->|Client-side OCR| Tesseract[Tesseract.js Engine]
    Frontend -->|SDK Payments| Razorpay[Razorpay Gateway]
```

---

## 📁 System Repository Structure

```text
Ai-Based-Library-Assistant/
├── backend/                  # Spring Boot REST API
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/library/assistant/
│   │   │   │   ├── controller/      # API Controllers (Auth, Books, Admin, AI)
│   │   │   │   ├── model/           # JPA Entities (User, Book, Borrowing, etc.)
│   │   │   │   ├── repository/      # Spring Data Repositories
│   │   │   │   └── service/         # Business logic (AI processing, Mail service)
│   │   │   └── resources/
│   │   │       └── application.properties # Server & DataSource Config
│   └── pom.xml               # Maven Build Configurations
│
├── frontend/                 # React SPA Client
│   ├── src/
│   │   ├── components/       # Dashboards & Functional Components
│   │   ├── pages/            # Login, Registration, Password Reset views
│   │   ├── App.css           # Global Theme & Glassmorphism styles
│   │   ├── main.jsx
│   │   └── App.jsx           # App Routing
│   ├── package.json          # Frontend Dependencies
│   └── vite.config.js
```

---

## 🚀 Setup & Local Installation

### Prerequisites
* **Java SDK 17** or higher
* **Node.js** (v18+) & **npm**
* **MySQL Server** instance

---

### Step 1: Database Setup
1. Create a database named `library_db` in your MySQL server:
   ```sql
   CREATE DATABASE library_db;
   ```
2. Navigate to `backend/src/main/resources/application.properties` and verify your username and password details:
   ```properties
   spring.datasource.username=your_mysql_username
   spring.datasource.password=your_mysql_password
   ```

---

### Step 2: Configure Environment Variables
Create the following environment variables (or add them directly to your system/config environment):

| Variable Name | Description | Example / Fallback |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API Key | *For AI summary & MCQs* |
| `RAZORPAY_KEY_ID` | Razorpay sandbox API Key | *For fine payment popup* |
| `RAZORPAY_KEY_SECRET` | Razorpay sandbox Secret Key | *For backend payment confirmation* |
| `MAIL_USERNAME` | Automated Gmail address | *For sending system alerts/password reset* |
| `MAIL_PASSWORD` | App-specific Google Password | *For sending system alerts/password reset* |

---

### Step 3: Run the Spring Boot Backend
1. Open your terminal in the `backend` directory.
2. Build and launch the server using Maven:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
3. The server will run on `http://localhost:8080`.

---

### Step 4: Run the React Frontend
1. Open a new terminal in the `frontend` directory.
2. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173`.

---

## ⚡ Deployment & Hosting Details
This application is fully production-configured and ready to deploy:

* **Backend Service**: Configured to build on **Render** (via Maven plugin) using MySQL database configurations.
* **Frontend Webapp**: Configured to deploy on **Vercel** pointing to the Render backend API base URL using `VITE_API_URL`.

---

## 📜 Key Architectural Features for Portfolio
* **Configurable Security**: Domain restrictions can be unlocked or locked via environment configurations to dynamically isolate sign-ups to single-school scopes (e.g. `@college.edu`).
* **Optimized PDF Streamer**: Implements responsive client-side digital rendering directly through structured BLOB streams.
* **Client-Side Heavy OCR Processing**: Offloads OCR parsing entirely to the client's web browser thread using Tesseract.js workers, reducing backend resource consumption significantly.
