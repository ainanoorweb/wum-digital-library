# Backend plan

The preview keeps everything in the browser. This is how to move it to a real backend without rewriting pages.

**Rule of thumb:** Koha owns books, copies, loans, holds and fines. Supabase (Postgres) owns what Koha does not have: cabins, theses, requests, reading circles, notes and events. The browser never talks to Koha directly.

```
Browser -> Supabase Auth (university SSO)
        -> Supabase Postgres, protected by row level security
        -> Edge Functions -> Koha REST API (key stays on the server)
                          -> Rehnuma AI provider (key stays on the server)
```

## 1. What replaces what

| Service file                                | Today            | Later                                                                     |
| ------------------------------------------- | ---------------- | ------------------------------------------------------------------------- |
| `auth.ts`                                   | Demo user names  | Supabase Auth with Google Workspace or Microsoft 365                      |
| `catalogue.ts`, `search.ts`                 | JSON and Fuse.js | A nightly Koha import into `books`, searched in Postgres                  |
| `loans.ts`                                  | Browser storage  | Edge Functions that call Koha                                             |
| `bookings.ts`, `community.ts`, `reading.ts` | Browser storage  | Supabase tables below                                                     |
| `analytics.ts`                              | Fixed figures    | SQL views over Koha statistics                                            |
| `pulse.ts`                                  | Simulated        | `seat_counts`, written by sensors or the desk                             |
| `network.ts`                                | Visitor chooses  | An Edge Function that compares the request address with the campus ranges |
| `rehnuma.ts`                                | Rules            | An Edge Function behind the same `ask()` method                           |

`useService` reloads data when the browser store changes. With a backend, change that one hook to use Supabase Realtime or a query library.

## 2. Supabase schema

```sql
create type app_role as enum ('student', 'faculty', 'librarian');
create type booking_status as enum ('pending-head', 'pending-librarian', 'approved', 'declined');
create type thesis_stage as enum ('draft', 'similarity', 'supervisor', 'deposit', 'done');

create table departments (
  id text primary key,
  name_en text not null,
  name_ur text not null
);
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  role app_role not null default 'student',
  department_id text references departments,
  program text not null default 'BS',
  is_head boolean not null default false,
  active boolean not null default true,
  koha_patron_id int unique
);
create table books (              -- read-only copy of the Koha catalogue
  id bigint primary key,          -- Koha biblio_id
  title text not null,
  title_latin text,
  author text,
  language text,
  department_id text references departments,
  year int,
  call_number text,
  isbn text,
  search tsvector,
  updated_at timestamptz not null default now()
);
create index on books using gin (search);

create table rooms (id text primary key, kind text not null check (kind in ('cabin', 'group')), campus text not null, seats int not null);
create table bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  room_id text not null references rooms,
  day date not null,
  slot time not null,
  purpose text not null,
  status booking_status not null
);
-- The database, not the page, prevents double booking.
create unique index one_booking_per_slot on bookings (room_id, day, slot) where status <> 'declined';

create table theses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles,
  supervisor_id uuid references profiles,
  title text not null,
  abstract text,
  stage thesis_stage not null default 'draft',
  similarity numeric,
  file_path text,
  full_text_consent boolean not null default false
);
create table thesis_events (id bigint generated always as identity primary key, thesis_id uuid not null references theses on delete cascade, actor uuid references profiles, event text not null, at timestamptz not null default now());

create table requests (id uuid primary key default gen_random_uuid(), user_id uuid references profiles, kind text not null, title text not null, details text, contact text, status text not null default 'received', created_at timestamptz not null default now());
create table reading_state (user_id uuid references profiles on delete cascade, book_id bigint, chapter int not null default 0, bookmarks jsonb not null default '[]', highlights jsonb not null default '[]', primary key (user_id, book_id));
create table reading_days (user_id uuid references profiles on delete cascade, day date, primary key (user_id, day));
create table reviews (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles on delete cascade, book_id bigint not null references books, rating int not null check (rating between 1 and 5), body text not null, approved boolean not null default false, unique (user_id, book_id));
create table circles (id uuid primary key default gen_random_uuid(), name_en text not null, name_ur text not null, book_id bigint references books);
create table circle_members (circle_id uuid references circles on delete cascade, user_id uuid references profiles on delete cascade, primary key (circle_id, user_id));
create table reading_lists (id uuid primary key default gen_random_uuid(), owner_id uuid not null references profiles, course text not null, title text not null, note text, book_ids bigint[] not null default '{}');
create table events (id uuid primary key default gen_random_uuid(), kind text not null, title_en text not null, title_ur text not null, starts_at timestamptz not null, campus text not null, seats int not null);
create table rsvps (event_id uuid references events on delete cascade, user_id uuid references profiles on delete cascade, primary key (event_id, user_id));
create table wishlist (id uuid primary key default gen_random_uuid(), title text not null, author text, department_id text references departments, price int);
create table pledges (id uuid primary key default gen_random_uuid(), wish_id uuid not null references wishlist, donor text not null, contact text not null, message text);
create table seat_counts (floor_id text primary key, taken int not null, updated_at timestamptz not null default now());
```

## 3. Who may see what

Turn on row level security for **every** table. A table without a policy then returns nothing, which is the safe default.

```sql
alter table bookings enable row level security;

create function my_role() returns app_role language sql stable security definer set search_path = '' as
$$ select role from public.profiles where id = (select auth.uid()) and active $$;

create policy "own bookings" on bookings for select using (user_id = (select auth.uid()));
create policy "librarian sees all" on bookings for select using (my_role() = 'librarian');
create policy "head sees her department" on bookings for select using (
  exists (select 1 from profiles me join profiles them on them.department_id = me.department_id
          where me.id = (select auth.uid()) and me.is_head and them.id = bookings.user_id)
);
```

- Do not let the browser insert or update `status`, `stage`, `role`, `is_head` or `active`. Change them in database functions (`request_booking`, `decide_booking`, `decide_thesis`) that check the caller first.
- `reading_state`, `reading_days` and loans are visible to their owner only. Librarians see loans at the desk through Koha, not reading notes.
- The calendar needs to show that a slot is taken but not by whom: publish a view with room, day and slot only.
- Reviews are public once `approved`. Theses are public at stage `done`, and the file only with `full_text_consent`.
- Keep thesis files and past papers in private storage buckets and hand out short-lived signed links.

## 4. Connecting Koha

Koha's REST API is served at `https://<koha-server>/api/v1`. Each server publishes the exact contract for its own version at `/api/v1/openapi.json`: check the paths below against it before building.

1. In Koha, turn on the system preference `RESTOAuth2ClientCredentials`.
2. Create a patron for the website with only the permissions it needs (catalogue, circulation, reserves), and an API key for it.
3. Store the client id and secret as Supabase Edge Function secrets.
4. The function asks `POST /oauth/token` for a token and caches it until it expires.

| Website                  | Koha request                                                         |
| ------------------------ | -------------------------------------------------------------------- |
| Nightly catalogue import | `GET /biblios` page by page, with `Accept: application/marc-in-json` |
| Copies on the book page  | `GET /biblios/{biblio_id}/items`                                     |
| My loans                 | `GET /checkouts?patron_id=`                                          |
| Renew                    | `POST /checkouts/{checkout_id}/renewal`                              |
| Holds                    | `GET`, `POST` and `DELETE /holds`                                    |
| Fines                    | `GET /patrons/{patron_id}/account`                                   |

The function must take the patron number from the signed-in user's `profiles` row, never from the request, or one reader could open another's record.

If the library has no Koha server yet, import a CSV export into `books` and add `copies` and `loans` tables. The pages stay the same.

## 5. Order of work

1. Real catalogue in read-only form. This needs no accounts, and readers benefit at once.
2. University sign-in and `profiles`.
3. Loans, holds and fines through Koha.
4. Cabins, requests and theses.
5. Circles and reviews, once a moderation policy exists.
6. AI behind Rehnuma, with a daily limit per reader and the rule-based answers as a fallback.

Before step 2: agree the privacy policy, set up daily backups, and test each policy with two student accounts trying to read each other's records.
