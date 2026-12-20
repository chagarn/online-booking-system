# Online Booking System

A full-stack room booking application built to demonstrate backend development and database management skills. The system allows customers to browse rooms, check availability, create bookings, and make simulated payments. Administrators can manage bookings, rooms, room types, users, and dashboard statistics.

## Features

### Customer Features
- User registration and login
- Browse rooms and view room details
- Search room availability by check-in date, check-out date, and guest capacity
- Create and cancel bookings
- Make simulated payments
- View booking and payment history

### Admin Features
- View dashboard statistics and revenue
- View recent bookings and booking trends
- Manage bookings and booking statuses
- Create rooms and update room availability status
- Manage room types
- Manage users and user roles

## Screenshots

### Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

### Customer Rooms

![Customer Rooms](screenshots/customer-rooms.png)

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| API Testing | Postman |
| Version Control | Git, GitHub |

## Backend Highlights

- Designed RESTful APIs using Express.js.
- Implemented JWT-based authentication and role-based access control.
- Used PostgreSQL for relational data management.
- Implemented booking validation and room availability checking.
- Prevented overlapping active bookings for the same room.
- Used database transactions for booking operations.
- Implemented simulated payment processing.

## System Architecture

```text
React Frontend
      |
      | HTTP Requests (Axios)
      v
Express.js REST API
      |
      | SQL Queries
      v
PostgreSQL Database
```

```text
online-booking-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── app.js
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
├── screenshots/
│   ├── admin-dashboard.png
│   └── customer-rooms.png
├── database/
│   └── schema.sql
├── docs/
│   └── ER_DIAGRAM.md
├── API_DOCUMENTATION.md
├── README.md
└── .gitignore
```

## API Documentation

For the available API endpoints, HTTP methods, and access permissions, see [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

## Database Documentation

The database schema is designed using PostgreSQL with five main tables: `users`, `room_types`, `rooms`, `bookings`, and `payments`.

- [Database Schema](database/schema.sql) – SQL script for creating the database structure, tables, constraints, and relationships.
- [Entity Relationship Diagram (ER Diagram)](docs/ER_DIAGRAM.md) – Visual representation of database entities and relationships.

The database includes primary keys, foreign keys, unique constraints, and an exclusion constraint to prevent overlapping active bookings for the same room.

## Getting Started

### Prerequisites

- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/chagarn/online-booking-system.git
cd online-booking-system
```

### 2. Set up the database

Create a PostgreSQL database named `booking_system`.

Run the SQL script to create the database structure:

```bash
psql -U postgres -d booking_system -f database/schema.sql
```

Alternatively, open `database/schema.sql` in pgAdmin's Query Tool and execute the script.

Configure your database connection in the backend `.env` file.

### 3. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory:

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

### 4. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL displayed in the terminal.

## Payment Notice

This project uses simulated payments for demonstration purposes. No real financial transactions are processed.

## Project Purpose

This project was developed as a portfolio project to practice backend development, RESTful API design, PostgreSQL database management, authentication, authorization, booking validation, and full-stack application development.