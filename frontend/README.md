# Online Booking & Reservation System

A full-stack web application that allows customers to browse rooms, check availability, create bookings, and manage payments. Administrators can manage rooms, room types, users, and reservations through an admin dashboard.

## Features

### Customer
- User registration and login
- Browse available rooms
- Search room availability by check-in and check-out dates
- Create and manage room bookings
- Cancel bookings
- Simulated payment processing
- View payment history

### Administrator
- Admin dashboard with booking statistics and revenue overview
- Manage bookings and booking statuses
- Manage rooms and room availability
- Manage room types
- Manage users and roles

## Tech Stack

**Frontend**
- React
- Vite
- React Router DOM
- Axios
- Lucide React
- CSS

**Backend**
- Node.js
- Express.js
- PostgreSQL
- JSON Web Token (JWT)
- bcrypt

## Project Structure

```text
Online_Booking_System/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   └── routes/
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── services/
    │   ├── App.jsx
    │   └── App.css
    └── README.md
```

## Installation

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Online_Booking_System
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory and configure your environment variables:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=booking_system
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at:

`http://localhost:5173`

The backend API will run at:

`http://localhost:5000`

## Database

This project uses PostgreSQL.

Create a database named `booking_system` and configure the database connection in the backend `.env` file.

Run the project's database schema and seed scripts if provided.

## Payment Notice

The payment feature is a simulation for demonstration and learning purposes. It does not process real financial transactions.

## Project Purpose

This project was developed to practice full-stack web development, RESTful API design, database management, authentication, authorization, and booking business logic.