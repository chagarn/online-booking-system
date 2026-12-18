# API Documentation

## Base URL

```text
http://localhost:5000/api
```

## Authentication

Protected endpoints require a JWT token.

```text
Authorization: Bearer <token>
```

## Authentication APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | /auth/register | Register a customer | Public |
| POST | /auth/login | User login | Public |
| GET | /auth/profile | Get authenticated user profile | Authenticated |

## Room APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | /rooms | Get all rooms | Public |
| GET | /rooms/:id | Get room details | Public |
| GET | /rooms/availability | Search available rooms | Public |

## Booking APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | /bookings | Create a booking | Customer |
| GET | /bookings/my | Get customer bookings | Customer |
| GET | /bookings/:id | Get booking details | Customer |
| PATCH | /bookings/:id/cancel | Cancel a booking | Customer |

## Payment APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | /payments | Create simulated payment | Customer |
| GET | /payments/my | Get payment history | Customer |

## Admin APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | /admin/dashboard/stats | Get dashboard statistics | Admin |
| GET | /admin/dashboard/recent-bookings | Get recent bookings | Admin |
| GET | /admin/dashboard/booking-trends | Get booking trends | Admin |
| GET | /admin/bookings | Get all bookings | Admin |
| PATCH | /admin/bookings/:id/status | Update booking status | Admin |
| POST | /admin/rooms | Create a room | Admin |
| PATCH | /admin/rooms/:id/status | Update room status | Admin |
| GET | /admin/room-types | Get room types | Admin |
| POST | /admin/room-types | Create a room type | Admin |
| PUT | /admin/room-types/:id | Update a room type | Admin |
| DELETE | /admin/room-types/:id | Delete a room type | Admin |
| GET | /admin/users | Get all users | Admin |
| GET | /admin/users/:id | Get user details | Admin |
| PATCH | /admin/users/:id/role | Update user role | Admin |

## Database API

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | /db-test | Test database connection | Public |

## Payment Notice

Payments are simulated for demonstration purposes. No real financial transactions are processed.