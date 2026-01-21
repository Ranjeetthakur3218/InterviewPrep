# VRAZEN - AI-Powered Interview Preparation

VRAZEN is an intelligent interview preparation platform that uses AI to conduct realistic technical interviews, evaluate coding problems (DSA), and provide deep feedback to help candidates level up.

## Features

- **Resume Parsing**: Upload your PDF resume to generate tailored interview questions.
- **AI-Driven Interviews**: Practice Intro, Project, Technical, and DSA rounds.
- **LeetCode-Style Editor**: Real-time code execution and test case evaluation for DSA problems.
- **Deep Feedback**: Detailed scoring on conceptual correctness, code quality, and communication.
- **Progress Tracking**: Dashboard to review past performance and growth.

## Prerequisites

Before running the project, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance or Atlas URI)
- A [Google Gemini API Key](https://ai.google.dev/)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd InterviewPrep
```

### 2. Backend Setup

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory with the following variables:

```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/vrazen
JWT_ACCESS_SECRET=your_super_secret_jwt_key
GEMINI_API_KEY=your_google_gemini_api_key
```

> **Note**: Replace `your_google_gemini_api_key` with your actual API key from Google AI Studio.

### 3. Frontend Setup

Navigate to the frontend directory and install dependencies:

```bash
cd ../frontend
npm install
```

(Optional) Create a `.env` file in the `frontend` directory if you need to change the API URL:

```env
VITE_API_URL=http://localhost:4000/api
```

## Running the Project

You need to run both the backend and frontend servers.

### Start the Backend

Open a terminal and run:

```bash
cd backend
npm run dev
```
The server will start on `http://localhost:4000`.

### Start the Frontend

Open a **new** terminal window and run:

```bash
cd frontend
npm run dev
```
The application will be available at `http://localhost:5173` (or `5174` if port is in use).

## Usage Guide

1. **Register**: Create a new account on the VRAZEN signup page.
2. **Upload Resume**: Provide your resume (PDF) and target role (e.g., "Frontend Engineer").
3. **Start Interview**: The AI will generate questions based on your profile.
4. **Solve DSA**: Use the built-in code editor to run and submit solutions.
5. **View Report**: After finishing, get a comprehensive report on your performance.

## Tech Stack

- **Backend**: Node.js, Express, MongoDB, Google Gemini AI
- **Frontend**: React, Vite, Tailwind CSS, Framer Motion
