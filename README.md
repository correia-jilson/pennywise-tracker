# PennyWise Tracker

PennyWise is a small, no-fuss expense tracker. You log what you spend, group it into categories, and get a clear picture of where your money is going without spreadsheets or a bank login.

I built it as a full-stack Next.js project: a clean dashboard on the front, a couple of simple API routes in the middle, and a PostgreSQL database underneath.

## What it does

- **Log expenses quickly.** Add an amount, a short description, a date and a category. Delete one with a two-click confirm, so nothing goes by accident.
- **Organize with categories.** Create your own categories, each with its own color and icon, so the dashboard is easy to scan.
- **See the trends.** A spending chart shows daily totals over the last 7, 30 or 90 days, and a category breakdown shows which areas take the biggest share.
- **Get the headline numbers.** Summary cards show your daily average, your top category and your all-time total.
- **Search your history.** Filter the expense list to find a purchase fast.
- **Try it without a database.** If the database can't be reached, the dashboard switches to a demo mode with sample data, so you can still click around. Changes made in demo mode aren't saved.

## Tech stack

| Layer      | Tools                                         |
| ---------- | --------------------------------------------- |
| Framework  | Next.js 14 (App Router), React 18, TypeScript |
| Styling    | Tailwind CSS, Lucide icons                    |
| Charts     | Recharts                                      |
| Data       | PostgreSQL 15 with Prisma ORM                 |
| Dev & ops  | Docker Compose, GitHub Actions CI             |

## Getting started

You'll need **Node.js 18+** and **Docker Desktop** running. Then:

```bash
git clone https://github.com/correia-jilson/pennywise-tracker.git
cd pennywise-tracker
npm run start:local
```

That one command installs dependencies, creates your `.env`, starts Postgres in Docker, sets up the database schema, loads sample data on the first run, and opens the app at http://localhost:3000.

To stop the app, press `Ctrl+C`. To stop the database, run `npm run stop:local`.

If you'd rather go step by step, or something goes wrong, see the full [installation guide](components/Installation.md).

## Useful commands

```bash
npm run dev          # Start the dev server (database must already be running)
npm run build        # Production build
npm run db:studio    # Browse the database in Prisma Studio
npm run db:seed      # Load sample data
npm run lint         # Lint the code
npm run type-check   # Check types
```

A database admin UI (Adminer) also runs at http://localhost:8080 while Docker is up.

## Project layout

```
app/
  page.tsx            Landing page
  dashboard/          The main expense dashboard
  api/expenses/       List, add and delete expenses
  api/categories/     List and create categories
components/           UI pieces: form, list, chart, breakdown, modals
lib/                  Prisma client, helpers and demo data
prisma/               Database schema and seed script
scripts/              One-command local setup
```

## Where it's headed

Right now everything runs as a single demo user, so there are no accounts or logins yet. Next on the list:

- User accounts and sign-in
- Monthly budgets with alerts when you get close
- Editing existing expenses
- Exporting your data to CSV

## License

MIT. See [LICENSE](LICENSE).
