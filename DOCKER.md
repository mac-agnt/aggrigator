# Docker

This project includes a production container for the Next.js app and a MySQL 8.4 database container.

## Run

```bash
cp .env.example .env
docker compose up --build
```

Before using this outside local development, set `AUTH_SECRET` in `.env` to a long random value. For HTTPS deployments, also set `AUTH_COOKIE_SECURE=true`.

The app is available at:

```text
http://localhost:3000
```

MySQL is available to other Compose services at:

```text
mysql:3306
```

From your host machine, MySQL is exposed on:

```text
localhost:3306
```

## Services

- `web`: builds the Next.js standalone production server from `Dockerfile`.
- `mysql`: runs MySQL 8.4 with data persisted in the `mysql-data` Docker volume.

## Useful Commands

```bash
docker compose up --build
docker compose down
docker compose down -v
docker compose logs -f web
docker compose logs -f mysql
```

`docker compose down -v` removes the MySQL data volume, so use it only when you want to reset the database.

The `web` container runs `node scripts/migrate-auth-db.mjs` before starting Next.js, so the `users` table is created automatically. You can also run the migration manually:

```bash
docker compose run --rm web node scripts/migrate-auth-db.mjs
```
