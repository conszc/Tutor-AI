# TutorAI

## Project Overview

TutorAI is a full-stack, AI-powered educational web application designed to help students learn computer programming. The application provides personalized programming assistance, code examples, explanations, and interactive quizzes that allow users to test their programming knowledge.

TutorAI was developed for the BCS 377 Project 2 assignment at Farmingdale State College.

## Features

- User registration and login
- Secure password hashing using bcrypt
- User authentication using JSON Web Tokens (JWT)
- Personalized student dashboard
- AI-powered programming tutor
- AI-generated multiple-choice quizzes
- Beginner, intermediate, and advanced difficulty levels
- Automatic quiz grading
- Detailed explanations for quiz answers
- Responsive user interface

## Supported Programming Topics

- Java
- JavaScript
- Python
- HTML and CSS
- Data Structures and Algorithms

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | Website design and styling |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime environment |
| Express.js | Backend server and API routing |
| MongoDB Atlas | Database storage |
| Mongoose | Database management |
| bcrypt | Password hashing |
| JWT | User authentication |
| Ollama | Artificial intelligence integration |
| Qwen2.5-Coder 7B | Programming-focused AI model |
| GitHub | Version control and source code hosting |

## AI API Integration

TutorAI uses the Ollama API with the `qwen2.5-coder:7b` language model to generate programming explanations, code examples, and interactive quizzes.

The backend communicates with Ollama through its REST API:

`http://127.0.0.1:11434/api/chat`

The application processes JSON responses returned by the AI model and displays the generated content through the user interface.

Ollama was selected as an alternative to the Google Gemini API because it allows the application to run an AI model locally without requiring a paid API subscription.

## Database Schema

TutorAI uses MongoDB Atlas to store user account information.

### Users Collection

| Field | Data Type | Description |
|---|---|---|
| _id | ObjectId | Unique user identifier |
| username | String | User's username |
| email | String | Unique email address |
| password | String | Securely hashed password |
| createdAt | Date | Account creation date |
| updatedAt | Date | Last account update |

Passwords are hashed using bcrypt before being stored in the database.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/signup | Register a new user |
| POST | /api/auth/login | Authenticate a user |
| POST | /api/tutor/ask | Generate AI tutoring responses |
| POST | /api/quiz/generate | Generate programming quizzes |
| GET | /api/test | Test backend connectivity |

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account and database
- Ollama
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/conszc/Tutor-AI.git
cd Tutor-AI
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the root directory of the project and include the following environment variables:

```env
PORT=5050
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
OLLAMA_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5-coder:7b
```

Replace the placeholder values with your own configuration.

### Step 4: Configure Ollama

Install Ollama from https://ollama.com.

Download the required AI model:

```bash
ollama pull qwen2.5-coder:7b
```

Make sure Ollama is running before starting TutorAI.

### Step 5: Start the Application

```bash
npm run dev
```

### Step 6: Access TutorAI

Open the following URL in your web browser:

http://localhost:5050

Create an account or log in to access the AI tutor and programming quizzes.

## Security Features

- Password hashing using bcrypt
- JWT-based authentication
- Protected backend API endpoints
- Server-side input validation
- Environment variables for sensitive credentials
- Git ignore configuration to prevent sensitive files from being uploaded

## Current Limitations

The AI model currently runs locally through Ollama. Public deployment requires an accessible hosted AI backend.

Quiz results are currently graded within the application but are not permanently stored in the database.

## Future Improvements

- Learning progress tracking
- Persistent quiz history
- Personalized study recommendations
- Additional programming languages
- Interactive code editor
- AI conversation history
- Public deployment

## GitHub Repository

https://github.com/conszc/Tutor-AI

## Developer

**Zephan Constantine**

Farmingdale State College

BCS 377 – Project 2