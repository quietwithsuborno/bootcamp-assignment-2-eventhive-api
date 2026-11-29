create table users (
    id serial primary key,
    name varchar(100) not null,
    email varchar(255) not null unique,
    password text not null,
    role varchar(20) not null default 'attendee' check (role in ('attendee', 'organizer')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);