# CipherSQLStudio

CipherSQLStudio is an interactive SQL learning platform that provides a safe, sandboxed environment for users to practice SQL queries. It features a dual-database architecture, real-time query execution, and AI-powered hints.

## 🚀 Project Setup Instructions

### Prerequisites
*   Node.js (v14 or higher)
*   PostgreSQL
*   MongoDB

### Installation

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    cd CipherSQLStudio
    ```

2.  **Install Server Dependencies**
    ```bash
    cd server
    npm install
    ```

3.  **Install Client Dependencies**
    ```bash
    cd ../client
    npm install
    ```

### Running the Application

1.  **Start the Backend Server**
    ```bash
    cd server
    npm run dev
    ```
    The server will start on `http://localhost:5000`.

2.  **Start the Frontend Client**
    ```bash
    cd client
    npm run dev
    ```
    The client will be available at `http://localhost:5173`.

## 🔑 Environment Variables Needed

Create a `.env` file in the `server` directory with the following variables:

```env
# Server Configuration
PORT=5000

# Database Connections
MONGO_URI=mongodb://localhost:27017/ciphersqlstudio
PG_USER=postgres
PG_HOST=localhost
PG_DATABASE=postgres
PG_PASSWORD=your_postgres_password
PG_PORT=5432

# AI Integration
GEMINI_API_KEY=your_gemini_api_key
```

## 🛠️ Technology Choices Explanation

### Frontend
*   **React (Vite)**: Chosen for its speed and efficient development workflow. Vite provides instant hot module replacement (HMR).
*   **SCSS**: Used instead of utility classes (like Tailwind) to maintain full control over the design system and learn standard CSS architecture (BEM methodology).
*   **Monaco Editor**: The same code editor engine used in VS Code, providing a professional-grade SQL editing experience with syntax highlighting.
*   **Axios**: For simplified HTTP requests to the backend.

### Backend
*   **Node.js & Express**: Provides a lightweight and flexible server environment.
*   **PostgreSQL**: Used as the "Practice Database". It allows users to run actual SQL queries in a sandboxed schema, providing a realistic learning experience compared to SQLite or mock data.
*   **MongoDB (Mongoose)**: Used as the "Application Database" to store user profiles, assignment metadata, and progress tracking. Its flexible schema is ideal for the evolving data structure of assignments.
*   **Google Gemini API**: Integrated to provide intelligent, context-aware hints when users get stuck on a query.
