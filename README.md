# ShieldShare – Secure File Sharing Platform

ShieldShare is a secure file sharing platform that allows users to upload, manage, and share files using password-protected links. The application implements JWT-based authentication, secure file handling, and access control to protect sensitive data. A secure file sharing application that allows users to upload, manage, and share files with optional password protection.

## Features

- **User Authentication**: Register and login with JWT-based authentication
- **File Upload**: Drag & drop or click to upload files (PDF, PNG, JPG, ZIP up to 50MB)
- **File Management**: View, delete, and organize your uploaded files
- **Secure Sharing**: Generate shareable links for any file
- **Password Protection**: Add password protection to sensitive files
- **Dark Mode**: Toggle between light and dark themes

## Architecture

Frontend: React (Vite)  
Backend: Node.js + Express.js REST API  
Database: MongoDB using Mongoose ODM  
Authentication: JWT tokens  
File Handling: Multer middleware with disk storage

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)

## Installation

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:

```env
JWT_SECRET=your-secret-key-change-this
MONGO_URI=mongodb://localhost:27017/shieldshare
PORT=5000
```

Start the backend server:

```bash
npm run dev
```

### Frontend Setup

```bash
cd client
npm install
```

Create a `.env` file in the `client` directory (optional):

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

## Running the Application

1. Start MongoDB
2. Start the backend server (`cd server && npm run dev`)
3. Start the frontend (`cd client && npm run dev`)
4. Open http://localhost:5173 in your browser

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |

### Files
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/files` | Get all user's files |
| POST | `/api/files` | Upload a new file |
| DELETE | `/api/files/:id` | Delete a file |
| POST | `/api/files/share/:id` | Set password protection |
| GET | `/api/files/share/:id` | Get shared file info |
| POST | `/api/files/share/:id/verify` | Verify password |
| GET | `/api/files/download/:id` | Download file |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |

## File Restrictions

- **Allowed types**: PDF, PNG, JPG, ZIP
- **Maximum size**: 50MB

## License

MIT License
