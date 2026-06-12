# Personalized Learning Recommendation System

A modern, full-stack application that leverages AI to generate dynamic, personalized learning paths for users based on their interests, skill level, and goals.

## Tech Stack
- **Frontend**: React (Vite)
- **Backend**: Node.js + Express
- **Database**: MySQL (mysql2 driver)
- **AI**: OpenAI API
- **Auth**: JWT + bcryptjs

---

## 🚀 Setup Instructions

### 1. Database Setup
1. Make sure MySQL is installed and running on your machine.
2. Create a new database:
   ```sql
   CREATE DATABASE personalized_learning_db;
   ```
3. Open a terminal and run the provided schema file to create the tables. E.g., if you are using MySQL CLI:
   ```bash
   mysql -u root -p personalized_learning_db < backend/database/schema.sql
   ```

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment Variables:
   Open `backend/.env` and update the values with your actual database credentials and your **OpenAI API Key**.
4. Run the development server:
   ```bash
   npm run dev
   ```
   *The server will start on http://localhost:5000*

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The frontend will start on http://localhost:3000 (or the port specified by Vite)*

---

### How to Use

1. Navigate to the frontend URL.
2. Sign up with a new account.
3. You will be redirected to the Onboarding Flow. Select your interests, skill level, and typing your ultimate career goals.
4. Click **Generate AI Path**. The backend will communicate with OpenAI and generate a structured set of topics, subtopics, and resources. (This can take 10-20 seconds).
5. Once complete, you'll be redirected to your **Dashboard** which highlights your roadmap and tracks progress.
6. Click **Get Next Steps** in the AI Assistant panel to receive dynamic advice on what to study next based on what you have already completed.
