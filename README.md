# Ninila Designs — Ladies Tailoring & Bespoke Bridal Couture

Full-stack production web application for **Ninila Designs**, a bespoke ladies tailoring and embroidery boutique in Sivakasi, Tamil Nadu, India.

- **Studio Address:** Ponnusamy Nadar Compound, opposite CUB, Sivakasi, Tamil Nadu, India
- **Phone:** +91 9360808206
- **Email:** contactniniladesigns@gmail.com
- **Instagram:** `@ninila designs`

---

## Architecture & Directory Structure

```text
.
├── frontend/               # React + Vite + Tailwind CSS + Nginx production image
├── backend/                # Node.js + Express.js + PostgreSQL REST API
├── docker-compose.yml      # Full-stack orchestration (PostgreSQL, Backend, Frontend)
├── .gitignore
└── README.md
```

---

## Key Features

- **Editorial Boutique Experience:** Burgundy, wine, magenta, antique gold, and ivory palette with risograph paper texture, subtle card rotations, hover sheen, and custom photography.
- **Session-Scoped Intro Animation:** Centered Ninila Designs emblem for 2 seconds, gliding smoothly into the top-left navbar on first visit per browser session.
- **Endless Horizontal Lookbook Rail:** Smooth drag, mouse-wheel horizontal scroll, scroll-reactive live IST clock in the header, bottom timeline jump navigation, and responsive mobile fallback.
- **12 Tailoring & Embroidery Services:** Aari Embroidery, Machine Embroidery, Hand Embroidery, Fabric Painting, Saree Tassel Work, Bridal Blouse, Normal Blouse, Designer Blouse, Kids Dress, Mom & Daughter Dress, Saree Converted Dress, and Saree Pre-Pleating.
- **Bespoke Booking & Order Tracking:** Captures measurements (inches/cm), appointment & delivery dates, reference image uploads (up to 5 images), and generates a unique `ND-YYYY-XXXXXX` reference number with live status tracking (`Pending → Confirmed → In Progress → Ready → Delivered`).
- **Protected Admin Console (`/admin`):** JWT-authenticated dashboard for statistics, order status management, customer directory, service & pricing CRUD, gallery CRUD, and customer enquiries.

---

## Quick Start with Docker Compose

1. Copy `.env.example` to a private root `.env` file and replace every placeholder:

   ```env
   PGUSER=your_local_postgres_user
   PGPASSWORD=your_local_postgres_password
   PGDATABASE=ninila_designs
   JWT_SECRET=your_long_random_secret
   ADMIN_EMAIL=your_admin_email
   ADMIN_PASSWORD=your_strong_admin_password
   CORS_ORIGIN=http://localhost:8080,http://localhost
   ```

2. Build and start all services:

   ```bash
   docker compose up --build -d
   ```

3. Access the application:
   - **Website:** `http://localhost:8080`
   - **Admin Portal:** `http://localhost:8080/admin/login` (dashboard: `/admin/dashboard`)
   - **API Health:** `http://localhost:8080/api/health`

---

## Local Development (Without Docker)

### 1. Database Setup
Use the Neon connection string in `backend/.env` as `DATABASE_URL`, or leave it empty and set the local `PG*` connection variables. For Neon, use the connection string from Neon with `sslmode=require`.

### 2. Backend
```bash
cd backend
cp .env.example .env   # Replace placeholders; never commit this file
npm install
npm run db:init        # Safely creates missing schema and seed records; does not drop data
npm run dev            # Starts Express API on http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev            # Starts Vite dev server on http://localhost:5173
```

### Render and Vercel Environment

- Render backend: set `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and `CORS_ORIGIN` in the service environment. Include the deployed Vercel origin in the comma-separated `CORS_ORIGIN` value.
- Admin password recovery: set `FRONTEND_URL` plus `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `MAIL_FROM` on the backend. SMTP credentials stay server-side. Reset links expire after 30 minutes.
- The first administrator is created from `ADMIN_EMAIL` and `ADMIN_PASSWORD` on initial database setup. Use a unique password with at least 12 characters and configure these only as private backend environment variables.
- Vercel frontend: set `VITE_API_BASE_URL` to the Render backend URL ending in `/api`, then redeploy. Vite embeds this value at build time.

---

## Testing

- **Backend API Integration Tests** (uses `pg-mem` + `supertest`, no external DB required):
  ```bash
  cd backend
  npm test
  ```
- **Frontend Production Build:**
  ```bash
  cd frontend
  npm run build
  ```

---

## Security & Production Deployment Notes

- Never commit `.env` files or secrets.
- Change `JWT_SECRET` and `ADMIN_PASSWORD` before deploying.
- Place Nginx or Caddy in front of Docker with TLS/HTTPS (`X-Forwarded-Proto: https`).
- Schedule daily PostgreSQL backups:
  ```bash
  docker exec ninila-postgres pg_dump -U "$PGUSER" "$PGDATABASE" > backup_$(date +%F).sql
  ```

---

## Git & GitHub Branching Workflow

```bash
git init
git checkout -b main
git add .
git commit -m "chore: initial full-stack Ninila Designs platform"

# Create develop branch for ongoing integration
git checkout -b develop

# Create feature branches for new work
git checkout -b feature/custom-measurement-presets
```
