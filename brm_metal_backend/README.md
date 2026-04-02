# BRM Metal Backend 

This is the backend API for Titan Forge Metals. It is built with Node.js, Express, TypeScript, and Prisma ORM.

## Features
- User authentication and role-based access control
- Product catalog management
- Inventory management
- Order processing
- Category management
- RESTful API endpoints
- Logging and error handling
- Redis-based caching and price alerts (currently disabled by default; server will not crash if Redis is unavailable)

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- PostgreSQL database

### Installation
1. Clone the repository:
   ```sh
   git clone <repo-url>
   cd gold_webapp/brm_metal_backend
   ```
2. Install dependencies:
   ```sh
   npm install
   ```
3. Configure environment variables:
   - Copy `.env.example` to `.env` and update values as needed.

### Database Setup
1. Generate Prisma client:
   ```sh
   npm run db:generate
   ```
2. Run migrations:
   ```sh
   npm run db:migrate
   ```
3. (Optional) Seed the database:
   ```sh
   npm run db:seed
   ```

### Running the Server
- Development mode (with hot reload):
  ```sh
  npm run dev
  ```
- Production mode:
  ```sh
  npm run build
  npm start
  ```

## Redis (Optional)

This project supports Redis for caching and price alerts, but all Redis usages are currently disabled for stability. The server will always fall back to the database if Redis is unavailable or not running. You do not need to run a Redis server to use the backend.

If you want to enable Redis, uncomment the relevant lines in `src/services/pricing.service.ts` and ensure a Redis server is running and accessible via your `.env` configuration.

**Troubleshooting:**
- If you see warnings about Redis being unavailable, they are safe to ignore unless you explicitly want caching/alerts.
- All features will work without Redis, but price alert and caching features will be disabled.
- `dev`: Start server with nodemon
- `build`: Compile TypeScript
- `start`: Run compiled server
- `test`: Run tests with Jest
- `lint`: Lint code
- `db:generate`: Generate Prisma client
- `db:migrate`: Run migrations
- `db:seed`: Seed database
- `db:studio`: Open Prisma Studio

## CI/CD Deployment

The backend is automatically deployed to AWS EC2 using GitHub Actions:

- **Trigger**: Automatic deployment on any push to the `dev` branch
- **Workflow**: `.github/workflows/backend-cicd.yml`
- **Process**:
  1. Builds the Node.js application
  2. Copies build files and dependencies to EC2
  3. Runs database migrations
  4. Restarts the backend service with PM2

## Project Structure
```
brm_metal_backend/
   src/
      controllers/
      middleware/
      models/
      routes/
      services/
      types/
      utils/
      validators/
      config/
   prisma/
      schema.prisma
      seed.ts
   .github/
      workflows/
         backend-cicd.yml
   package.json
   README.md
```

## License
MIT
