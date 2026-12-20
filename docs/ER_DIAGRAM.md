# Database ER Diagram

This document describes the database structure and relationships of the Online Booking System.

## Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : makes
    ROOM_TYPES ||--o{ ROOMS : classifies
    ROOMS ||--o{ BOOKINGS : receives
    BOOKINGS ||--o| PAYMENTS : has

    USERS {
        integer user_id PK
        varchar full_name
        varchar email
        varchar password
        varchar role
        timestamp created_at
    }

    ROOM_TYPES {
        integer type_id PK
        varchar type_name
        text description
        numeric price_per_night
        integer capacity
    }

    ROOMS {
        integer room_id PK
        varchar room_number
        integer type_id FK
        varchar status
    }

    BOOKINGS {
        integer booking_id PK
        varchar booking_code
        integer user_id FK
        integer room_id FK
        date check_in
        date check_out
        integer guests
        numeric total_price
        varchar status
        timestamp created_at
    }

    PAYMENTS {
        integer payment_id PK
        integer booking_id FK, UK
        numeric amount
        varchar payment_method
        varchar payment_status
        timestamp paid_at
    }
```

## Table Relationships

| Relationship | Description |
|---|---|
| USERS → BOOKINGS | One user can create multiple bookings. |
| ROOM_TYPES → ROOMS | One room type can be assigned to multiple rooms. |
| ROOMS → BOOKINGS | One room can have multiple bookings across different dates. |
| BOOKINGS → PAYMENTS | One booking can have zero or one payment. |

## Primary Keys

- `users.user_id`
- `room_types.type_id`
- `rooms.room_id`
- `bookings.booking_id`
- `payments.payment_id`

## Foreign Keys

- `bookings.user_id` references `users.user_id`
- `bookings.room_id` references `rooms.room_id`
- `rooms.type_id` references `room_types.type_id`
- `payments.booking_id` references `bookings.booking_id`

## Unique Constraints

- `payments.booking_id` has a UNIQUE constraint to prevent multiple payment records for the same booking.

## Notes

- The database uses PostgreSQL.
- Primary keys identify records in each table.
- Foreign keys maintain relationships between tables.
- The UNIQUE constraint on `payments.booking_id` enforces a maximum of one payment record per booking.
