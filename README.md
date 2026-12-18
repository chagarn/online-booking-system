# Online Booking System

A full-stack room booking application that allows customers to browse rooms, check availability, create bookings, and make simulated payments. Administrators can manage bookings, rooms, room types, users, and dashboard statistics.

## Features

### Customer
- Register and log in
- Browse available rooms
- Search room availability by date and guest capacity
- View room details
- Create and cancel bookings
- Make simulated payments
- View booking and payment history

### Admin
- View dashboard statistics
- Manage bookings and booking statuses
- Manage rooms and room availability
- Manage room types
- Manage users and roles
- View recent bookings and booking trends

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

## Project Structure

```text
Online_Booking_System/
├── backend/
├── database/
├── frontend/
├── screenshots/
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/chagarn/online-booking-system.git
cd online-booking-system
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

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

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL shown in the terminal.

## Payment Notice

This project uses simulated payments for demonstration purposes. It does not process real financial transactions.

## Project Purpose

This project was developed to practice backend development, RESTful API design, database management, authentication, authorization, and full-stack application development.