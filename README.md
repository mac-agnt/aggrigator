# Aggrigator

Aggrigator is a Next.js shipping and finance dashboard with MySQL-backed login/register auth.

## Prerequisites

- Docker and Docker Compose
- Git

You do not need a local Node.js or MySQL install when running the project through Docker.

## Start With Docker

1. Clone the repo and enter the project directory.

```bash
git clone <repo-url>
cd aggrigator
```

2. Create your local environment file.

```bash
cp .env.example .env
```

3. Update `AUTH_SECRET` in `.env`.

Use any long random value for local development:

```bash
AUTH_SECRET=replace-this-with-a-long-random-secret
```

Keep `AUTH_COOKIE_SECURE=false` for local `http://localhost` Docker development.

4. Build and start the app.

```bash
docker compose up --build
```

The app will be available at:

```text
http://localhost:3000
```

Register a user at:

```text
http://localhost:3000/register
```

After logging in, the protected dashboard is available at:

```text
http://localhost:3000/dashboard
```

## Docker Services

- `web`: Next.js standalone production server.
- `mysql`: MySQL 8.4 database with a persistent `mysql-data` volume.

The `web` container waits for MySQL to become healthy, runs the auth database migration, then starts the Next.js server.

## Database

MySQL is exposed inside Docker Compose as:

```text
mysql:3306
```

From your host machine:

```text
localhost:3306
```

The auth migration creates the `users` table automatically:

```bash
docker compose run --rm web node scripts/migrate-auth-db.mjs
```

You normally do not need to run that manually because the `web` container runs it on startup.

## Useful Commands

Start or rebuild after code changes:

```bash
docker compose up --build
```

Stop containers:

```bash
docker compose down
```

View logs:

```bash
docker compose logs -f web
docker compose logs -f mysql
```

Reset the database:

```bash
docker compose down -v
docker compose up --build
```

`docker compose down -v` deletes the MySQL volume, including registered users.

## Local Node Development

Docker is the recommended team setup. If you need to run Next.js directly on your host machine:

```bash
npm install
npm run dev
```

For host-local development, make sure `.env` points at a reachable MySQL host. If MySQL is running through Compose and Next.js is running on your host, use:

```bash
MYSQL_HOST=127.0.0.1
DATABASE_URL=mysql://aggrigator:aggrigator_password@127.0.0.1:3306/aggrigator
```

## Verification

```bash
npm run build
npx tsc --noEmit
docker compose config
```

`npm run lint` may prompt to initialize Next.js ESLint config if one has not been committed yet.

## Troubleshooting

If Docker says it cannot connect to `/var/run/docker.sock`, verify Docker is running and that your user can access it:

```bash
docker ps
```

If login/register works but `/dashboard` still shows old user data, log out and log back in to refresh the signed session cookie.

If the app cannot find `mysql2` during container startup, rebuild the image:

```bash
docker compose build --no-cache web
docker compose up
```

More Docker notes are in [DOCKER.md](./DOCKER.md).
