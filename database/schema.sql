create table users (
    id serial primary key,
    name varchar(100) not null,
    email varchar(255) not null unique,
    password text not null,
    role varchar(20) not null default 'attendee' check (role in ('attendee', 'organizer')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table events (
    id serial primary key,
    title varchar(255) not null,
    description text not null,
    category varchar(50) not null,
    date timestamptz not null,
    location varchar(255) not null,
    total_seats integer not null check(total_seats > 0),
    available_seats integer not null,
    price numeric(10,2) not null check(price >= 0),
    organizer_id integer not null references users(id),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    check (available_seats >= 0 and available_seats <= total_seats)
);

create table bookings(
    id serial primary key,
    event_id integer not null references events(id) on delete cascade,
    attendee_id integer not null references users(id),
    tickets_booked integer not null check(tickets_booked > 0),
    total_price numeric(10, 2) not null,
    status varchar(20) not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);