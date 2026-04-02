# Backend Utility Scripts

This directory contains utility scripts for managing the backend application.

## Available Scripts

### 1. Check Price Data (`check-price-data.ts`)

Checks if price data exists in the database and displays current statistics.

**Usage:**
```bash
npx tsx scripts/check-price-data.ts
```

**What it does:**
- Connects to the database
- Counts total price records
- Shows count by metal type (GOLD, SILVER, PLATINUM, PALLADIUM)
- Displays latest prices for each metal
- Warns if no price data is found

### 2. Seed Price Data (`seed-price-data.ts`)

Fetches and seeds initial price data from the external Metals API.

**Usage:**
```bash
npx tsx scripts/seed-price-data.ts
```

**What it does:**
- Connects to the database
- Checks current price data count
- Fetches latest prices from metals-api.com
- Stores prices in the database
- Displays the newly added prices

**Note:** This requires the `PRECIOUS_METALS_API_KEY` environment variable to be set.

### 3. Post-Deployment Script (`post-deploy.sh`)

Automatically runs after deployment to ensure price data exists.

**Usage:**
```bash
./scripts/post-deploy.sh
```

**What it does:**
- Checks if price data exists using `check-price-data.ts`
- If no data is found, automatically runs `seed-price-data.ts`
- Logs the results

**Note:** This script is automatically executed during CI/CD deployment.

## Troubleshooting

### "No price data available" error

If you see this error when accessing `/api/v1/pricing/current`:

1. **Check if data exists:**
   ```bash
   npx tsx scripts/check-price-data.ts
   ```

2. **Seed the database:**
   ```bash
   npx tsx scripts/seed-price-data.ts
   ```

3. **Verify the API key:**
   Make sure `PRECIOUS_METALS_API_KEY` is set in your `.env` file

### Database connection errors

If you get database connection errors:

1. Check that `DATABASE_URL` is correctly set in `.env`
2. Ensure the database is running and accessible
3. Run `npx prisma generate` to ensure Prisma client is up to date

## Production Deployment

The CI/CD pipeline automatically:
1. Copies the `scripts` directory to the production server
2. Runs `post-deploy.sh` after deployment
3. Seeds price data if the database is empty

This ensures that the production database always has price data after deployment.

## Manual Production Seed

If you need to manually seed the production database:

1. SSH into the production server
2. Navigate to the backend directory:
   ```bash
   cd /home/ubuntu/brm_metal_backend
   ```
3. Run the seed script:
   ```bash
   npx tsx scripts/seed-price-data.ts
   ```

## Environment Variables Required

- `DATABASE_URL` - PostgreSQL connection string
- `PRECIOUS_METALS_API_KEY` - API key for metals-api.com
- `PRECIOUS_METALS_API_URL` - API URL (defaults to https://api.metals-api.com/v1)
