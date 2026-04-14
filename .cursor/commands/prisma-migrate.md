# prisma-migrate

Local (with Postgres running and `DATABASE_URL` set):

```bash
cd apps/api && npx prisma migrate dev
```

CI / container:

```bash
cd apps/api && npx prisma migrate deploy
```

After schema changes, rebuild the `api` image.
