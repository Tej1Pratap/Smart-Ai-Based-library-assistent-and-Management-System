# Smart AI-Based Library Assistant

A comprehensive library management system featuring physical book tracking, digital PDF reading, automated fine collection, and a built-in AI Assistant equipped with Optical Character Recognition (OCR) for scanned pages.

## Features

- **Digital PDF Library**: Access catalogued digital books, read them directly online in a dedicated reader interface, and maintain reading history.
- **Physical Library Management**: Borrow, return, reserve physical books, and track stock levels.
- **AI Book Assistant**:
  - Full-page OCR workspace to extract text from uploaded images, PDFs, and live camera streams (Tesseract.js).
  - AI tools (via Google Gemini API / local fallback) to generate chapter-wise summaries, study notes, formula lists, translate pages, and generate MCQs for student self-testing.
- **Role-Based Dashboards**:
  - **Admin**: Full control over users, inventory, system configurations, and library analytics.
  - **Librarian**: Manage book issues, returns, fines, reservations, and inventory health.
  - **User (Student)**: Search book catalogs, read PDFs, check borrow history, view active/overdue fines, and use the AI scanning tools.
- **Fines & Payments**: Tracks overdue fees and handles fine clearing (integrated with Razorpay).

---

## Project Structure

```text
Ai Based library assistent/
├── backend/          # Spring Boot REST API
│   ├── src/          # Source files (Java)
│   └── pom.xml       # Maven dependencies
├── frontend/         # React + Vite Client
│   ├── src/          # React components and styling
│   └── package.json  # NPM scripts and dependencies
└── .gitignore        # Rules for files excluded from Git
```

---

## Local Setup

### Prerequisites
- Java 17 or higher
- Node.js (v18+) & npm
- MySQL Server

### 1. Database Setup
1. Create a MySQL database named `library_db`:
   ```sql
   CREATE DATABASE library_db;
   ```
2. Adjust credentials in `backend/src/main/resources/application.properties` under `spring.datasource.username` and `spring.datasource.password` if different from the default.

### 2. Run the Backend
Navigate to the backend directory and run the Spring Boot app:
```bash
cd backend
mvn spring-boot:run
```
The backend server will run on `http://localhost:8080`.

### 3. Run the Frontend
Navigate to the frontend directory, install dependencies, and start the development server:
```bash
cd frontend
npm install
npm run dev
```
The client app will open on `http://localhost:5173`.

---

## Deployment Guide

### 1. Database
Deploy a cloud MySQL database using platforms like **Aiven.io** or **Clever Cloud**. Retrieve the host, database name, port, username, and password credentials.

### 2. Backend (Render)
1. Set up a **Web Service** on Render connected to your Git repository.
2. Select **Java** as the runtime.
3. Configure build settings:
   - **Build Command**: `mvn clean package -DskipTests` (specifying root directory `/backend`)
   - **Start Command**: `java -jar target/assistant-0.0.1-SNAPSHOT.jar`
4. Add the following **Environment Variables** in Render's Advanced Settings:
   - `DB_HOST` = *(Your Cloud Database Host)*
   - `DB_PORT` = *(Your Cloud Database Port)*
   - `DB_NAME` = *(Your Cloud Database Name)*
   - `SPRING_DATASOURCE_USERNAME` = *(Your Database User)*
   - `SPRING_DATASOURCE_PASSWORD` = *(Your Database Password)*
   - `GEMINI_API_KEY` = *(Your Google Gemini API Key)*
   - `RAZORPAY_KEY_ID` = *(Your Razorpay Key ID)*
   - `RAZORPAY_KEY_SECRET` = *(Your Razorpay Secret Key)*

### 3. Frontend (Vercel)
1. Add a new project on **Vercel** connected to your Git repository.
2. Set the **Root Directory** to `frontend`.
3. Add the following **Environment Variable**:
   - `VITE_API_URL` = *(Your Render Backend URL)*
4. Click **Deploy**.
