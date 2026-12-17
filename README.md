# KIOTCARE Hospital Management System

Node.js, Express, MySQL, plain HTML/CSS/JS. No PHP.

## Setup (5 short steps)

1. Install Node.js 18+ and MySQL 8 (or MariaDB 10.5+). Start MySQL.
2. In this folder run: `npm install`
3. Copy `.env.example` to `.env`. Put your MySQL password in `DB_PASSWORD`.
4. Create the database and demo data: `npm run setup`
5. Start the app: `npm start`, then open http://localhost:3000

Login: `admin@kiotcare.com` / `Admin@123`

Warning: `npm run setup` deletes and recreates all tables. Run it only on a fresh start.

## Common errors

| Message | What to do |
|---|---|
| `ECONNREFUSED` | MySQL is not running. Start it and try again. |
| `ER_ACCESS_DENIED_ERROR` | Wrong `DB_USER` or `DB_PASSWORD` in `.env`. |
| `Database tables not found` | Run `npm run setup`. |
| `EADDRINUSE` (port 3000 busy) | Change `PORT` in `.env`, for example `3001`. |
| `Cannot find module` | Run `npm install` again. |
| "Please sign in again" | The server restarted. Sign in again. |
| Page opens but looks plain | Fonts need internet. The app still works without them. |

## Folder map

- `server.js`: Express server and all APIs
- `db/schema.sql`: tables
- `db/init.js`: creates database and demo data
- `public/`: the dashboard (index.html, css/style.css, js/app.js)
