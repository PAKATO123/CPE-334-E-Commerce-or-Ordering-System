# TechTent — Everyday Electronics Ordering System

Production website: [TechTent on Cloud Run](https://techtent-693107188088.asia-southeast1.run.app).

### Account administration (F-11, pending deployment)

Sign in as ADMIN, complete any required password change, then open **Accounts** at `/admin/users`.
Search by name, email or role. Choose **Create account** or **Reset password** and share the temporary
password privately. The user must replace it at sign-in. **Disable** blocks access while preserving
orders. **Enable** restores access and requires a fresh sign-in.

Regenerate the server Prisma client after pulling the schema change. Apply the new migration
before serving traffic. See the [engineering contract and deployment checks](docs/admin-control.md).

The [Lab 5 deployment runbook](docs/labs/lab-05/deployment.md) records the manual
bootstrap, two successful automatic releases, and the remaining persistence and
rollback checks.

---

## 1. Project Overview & Context

- **Theme 4**: E-Commerce or Ordering System (TechTent Everyday Consumer Electronics)
- **Stakeholder Goal**: A retailer of everyday technology (Smartphones, Tablets, Smart TVs, Keyboards, Chargers) accepts customer orders and manages operator fulfillment.
- **Sprint 1 Outcome (`F-01`–`F-05`)**:
  - Seeded tech catalog with authoritative pricing and inventory stock availability.
  - Customer authentication, catalog browsing, multi-item order placement with atomic stock reservation, and order history/detail tracking.
  - Operator authentication and operational queue management (viewing incoming orders, accepting or rejecting orders with automated inventory restoration).
  - Enforced role-based access control (`CUSTOMER` vs `OPERATOR` / `ADMIN`), plus Lab 6 (`DR-01`) unauthorized route alert banner.
- **Sprint 2 & Lab 7 Outcome (`F-06`–`F-08`, `CR-LAB7-01`)**:
  - Catalog curation and atomic restocking (`F-06`), customer cancellation of `PENDING` orders with atomic stock restoral (`F-07`), and decoupled simulated payment lifecycle (`UNPAID`, `PAID`, `REFUNDED`, `VOID`) with `ACCEPTED` ➔ `PACKED` ➔ `SHIPPED` fulfillment progression (`F-08`).
  - Lab 7 tiered volume discounts (5% at >= $500, 10% at >= $1,000) and shipping fee rules ($15 under $200 net, free at >= $200 net) with historical order preservation (`usesLab7Pricing`).
- **Sprint 3 Outcome (`F-09`–`F-10`)**:
  - Operator/Admin sales summary & fulfillment turnaround dashboard at `/operator/reports` (`GET /api/reports/sales-summary`, `GET /api/reports/turnaround`).
  - Production hardening: login brute-force rate limiting (`POST /api/auth/login`), production error envelope sanitization, and deep DB readiness probe (`GET /api/ready`).

---

## 2. System Architecture

- **Frontend (`client/`)**: React 18 SPA with Vite, React Router 7, context-based Session Auth, responsive design tokens.
- **Backend (`server/`)**: Express REST API with TypeScript, session-based cookie authentication (`express-session`), bcrypt password hashing, and role verification middleware.
- **Database (`server/prisma/`)**: PostgreSQL with Prisma ORM for type-safe persistence, schema management, and reproducible seed data.
- **Reference Assets (`_reference_old/`)**: Clean snapshot of prior labs (UI patterns, documentation styles, test structures) preserved for reference and excluded via `.gitignore`.
- **Testing**:
  - Backend API & Unit Tests: `vitest` + `supertest`
  - Frontend Component Tests: `vitest` + `@testing-library/react`
  - End-to-End Tests: `playwright`

---

## 3. Local Setup Instructions

### 3.1. Install Dependencies
```bash
# Root dependencies (Playwright E2E)
npm install

# Client dependencies
cd client
npm install
cd ..

# Server dependencies
cd server
npm install
cd ..
```

### 3.2. Environment Configuration
In the `server/` directory, configure your `.env` file:
```bash
cd server
cp .env.example .env
```
Ensure `DATABASE_URL` in `server/.env` points to your PostgreSQL database:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ecommerce_db?schema=public"
SESSION_SECRET="techtent-session-secret-key-cpe334"
PORT=3000
```

### 3.3. Database Migrations & Seeding
```bash
cd server
npm run prisma:migrate
npm run prisma:seed
```

### 3.4. Running the Application
```bash
# Start backend server (port 3000)
cd server
npm run dev

# In a separate terminal, start frontend client (port 5173)
cd client
npm run dev
```

---

## 4. Local Development/Test Accounts

The table below describes the direct local/test seed's fallback credentials only when
no custom passwords are supplied; it is NOT a list of production credentials. Demo
customers/operators are created only with `SEED_DEMO_DATA=true`. Local Compose supplies
its own configurable password values, so use its configured environment rather than
assuming this table applies. The administrator is created by default and must change
its password at first login; rerunning seed preserves existing passwords and flags.

In production, ADMIN_PASSWORD and the optional DEMO_USER_PASSWORD come from generated
Secret Manager values. Never use local fallbacks against the public service or put live
passwords in this README. Retrieve/share credentials privately; production demo account
availability has not been verified in the deployment record.

| Role | Email | Password | Permissions / Scope |
|---|---|---|---|
| **Customer** | `customer1@example.com` | `Password123!` | Browse catalog, place orders, view own order history |
| **Customer 2** | `customer2@example.com` | `Password123!` | Secondary customer account for multi-user isolation tests |
| **Operator** | `operator1@example.com` | `Password123!` | View incoming order queue, accept/reject orders |
| **Administrator**| `admin@example.com` | `Password123!` | Administrative oversight and user management |

---

## 5. Seed Catalog Products (Everyday Tech)

| SKU | Product Name | Category | Unit Price (USD) | Initial Stock |
|---|---|---|---|---|
| `PHON-PRO-256` | Flagship Pro Smartphone 256GB | Smartphones | $899.00 | 10 |
| `TAB-ULTRA-11` | Ultra Tablet 11" 128GB | Tablets | $549.00 | 8 |
| `TV-SMART-55` | 55" 4K Smart OLED TV | Smart TVs | $699.00 | 5 |
| `KB-MECH-RGB` | Wireless Mechanical Keyboard | Keyboards | $79.00 | 15 |
| `CHG-GAN-65W` | 65W GaN Fast Charger USB-C | Chargers & Power | $29.00 | 25 |
| `PHON-FLIP-LTD`| Flip Smartphone Limited Edition | Smartphones | $999.00 | **0 (Out of Stock Demo)** |

The seed also includes an inactive product and the active `SIM-ATOM-FAIL` demonstration
product, which deliberately rejects checkout despite displaying stock. This inherited
demonstration behavior is recorded as an outstanding issue in the integration review.

---

## 6. Automated Tests

Run these database-free checks from the repository root:

```powershell
npm.cmd --prefix server run test:unit
npm.cmd --prefix client test
npm.cmd --prefix server run build
npm.cmd --prefix client run build
```

Backend integration tests reset data, and some legacy tests delete all orders.
They are disabled unless an explicitly configured disposable database is approved.
Follow [the isolated test environment instructions](docs/sprints/sprint-1/f05-test-environment.md)
for the dedicated `127.0.0.1:55435/techtent_test` container. Never use the development
database for these suites. Test setup does not automatically initialize or seed it.

### TechTent browser tests

Install root dependencies with `npm ci` and Chromium with `npx playwright install chromium`.
Use the same disposable database setup and safety variables as the API suites.
Apply the migrations and seed the synthetic demo accounts with `SEED_DEMO_DATA=true`.
Set `DEMO_USER_PASSWORD` to a disposable fixture password for both seeding and the browser run.
Build both packages, then run `npm run test:e2e` from the repository root.
Playwright starts the built app on loopback port 55436 and verifies the test database identity.
The four browser journeys create synthetic products and orders in that database (checkout & acceptance, `F-06` catalog management, `F-07`/`F-08` cancellation & refund, and `F-09` reporting & RBAC). Remove the
disposable container after verification.

The [Sprint 2 verification report](docs/evidence/sprint-2-verification.md) records actual results
and remaining release blockers.

## 7. Operator Fulfillment (Feature 5)

Sign in as an operator or administrator and open `/operator/orders`:

- Filter all orders, pending orders, accepted orders or rejected orders.
- Open customer receipts and return to the selected queue filter.
- Accept a pending order without changing stock already reserved at checkout.
- Confirm rejection to restore its reserved quantities atomically and exactly once.
- Already processed orders return a conflict and cannot change terminal status.

Queue retrieval and updates require operator/admin authorization and current
password-policy enforcement. See [the API contract](docs/sprints/sprint-1/feature-specs.md#53-api-endpoint-specifications)
and [the integration review](docs/sprints/sprint-1/f05-integration-review.md).

Feature 5's concurrency tests verify fulfillment, not concurrent customer checkout.
The inherited checkout stock/reference races and remaining browser verification
are documented in that review; passing these suites does not establish production readiness.
