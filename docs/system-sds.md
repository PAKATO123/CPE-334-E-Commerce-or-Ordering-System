# System-Level Software Design Specification (SDS)

---

## 1. System Architecture & Component Decomposition

The TechTent platform is structured into three logical tiers adhering to strict separation of concerns across Sprint 1 and Sprint 2:

```
+---------------------------------------------------------------------------------+
|                               Presentation Tier                                 |
|                       React 18 SPA (Vite + TypeScript)                          |
|  - AppShell / Responsive Navbar (Brand: TechTent, Role Badges, Order Links)     |
|  - CatalogPage (Categorized Everyday Tech: Phones, TVs, Tablets, Keyboards)     |
|  - CartDrawer / OrderCheckout (Item Quantities, Subtotals, Instant Checkout)    |
|  - OrderHistoryPage & OrderDetailPage (Itemized Receipts, Preserved Prices)     |
|  - OrderActionModals: Cancel Order Modal, Simulated Payment Modal, Reject Dialog |
|  - OperatorOrdersPage (Queue Filter Bar, Order Cards, Accept/Pack/Ship Actions) |
|  - ManageProductsPage (/operator/products: CRUD, Soft Toggle, Restock, Sorting) |
|  - OperatorReportsPage (/operator/reports: Sales Summary, Turnaround Metrics)   |
|  - AuthContext & RoleGuard (Session hydration, Protected Route Guards)          |
+---------------------------------------------------------------------------------+
                                       │
                                       │ HTTP / JSON REST APIs (Cookies included)
                                       ▼
+---------------------------------------------------------------------------------+
|                              Application / API Tier                             |
|                             Express 4.21 + Node.js                              |
|  - Middleware: CORS, cookieParser, express-session, requireAuth, requireRole    |
|  - Centralized Error Envelope Middleware: standardizes { error: { code, msg } } |
|  - Auth Router: POST /login, POST /logout, GET /me, POST /change-password       |
|  - Catalog Router: GET /api/products, POST /api/products, PATCH /api/products/:id|
|    POST /api/products/:id/restock                                               |
|  - Orders Router: POST /api/orders, GET /api/orders, GET /api/orders/:id        |
|    POST /api/orders/:id/cancel, POST /api/orders/:id/pay                        |
|  - Operator Router: GET /api/operator/orders, PATCH /api/operator/orders/:id/status|
|  - Transactional Engine: Server-side pricing, atomic stock reservation/restoral |
+---------------------------------------------------------------------------------+
                                       │
                                       │ Prisma ORM 5.22 (Type-Safe Client)
                                       ▼
+---------------------------------------------------------------------------------+
|                               Persistence Tier                                  |
|                            PostgreSQL 16 Database                               |
|  - User (Credentials, Roles: CUSTOMER, OPERATOR, ADMIN, Account Flags)          |
|  - Product (SKU, Name, Category, Price, StockQuantity, IsActive)                |
|  - Order (OrderNumber, CustomerId, Status, PaymentStatus, TotalAmount,          |
|           PaidAt, CancelledAt, RefundedAt, CancellationReason, Timestamps)      |
|  - OrderItem (OrderId, ProductId, UnitPrice, Quantity, Subtotal)                |
+---------------------------------------------------------------------------------+
```

---

## 2. Data Architecture & Relational Schema

### 2.1 Entity Relationship Model
```mermaid
erDiagram
    User ||--o{ Order : places
    Order ||--|{ OrderItem : contains
    Product ||--o{ OrderItem : referenced_by

    User {
        int id PK
        string email UK
        string passwordHash
        string name
        enum role "CUSTOMER | OPERATOR | ADMIN"
        boolean isActive
        boolean mustChangePassword
        int sessionVersion
        datetime createdAt
        datetime updatedAt
    }

    Product {
        int id PK
        string sku UK
        string name
        string category
        string description
        decimal price "10,2"
        int stockQuantity
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Order {
        int id PK
        string orderNumber UK
        int customerId FK
        string status "PENDING | ACCEPTED | PACKED | SHIPPED | CANCELLED | REJECTED"
        string paymentStatus "UNPAID | PAID | REFUNDED | VOID"
        string paymentMethod
        datetime paidAt
        datetime cancelledAt
        datetime refundedAt
        string cancellationReason
        decimal subtotal "10,2"
        decimal discountAmount "10,2"
        decimal shippingFee "10,2"
        decimal totalAmount "10,2"
        datetime createdAt
        datetime updatedAt
    }

    OrderItem {
        int id PK
        int orderId FK
        int productId FK
        decimal unitPrice "10,2"
        int quantity
        decimal subtotal "10,2"
    }
```

### 2.2 Complete Sprint 2 Prisma Schema Definition
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  CUSTOMER
  OPERATOR
  ADMIN
}

model User {
  id                 Int      @id @default(autoincrement())
  email              String   @unique
  passwordHash       String
  name               String
  role               Role     @default(CUSTOMER)
  isActive           Boolean  @default(true)
  mustChangePassword Boolean  @default(false)
  sessionVersion     Int      @default(0)
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt

  orders             Order[]
}

model Product {
  id            Int         @id @default(autoincrement())
  sku           String      @unique
  name          String
  category      String
  description   String?
  price         Decimal     @db.Decimal(10, 2)
  stockQuantity Int         @default(0)
  isActive      Boolean     @default(true)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt

  orderItems    OrderItem[]

  @@index([category, isActive])
}

model Order {
  id                 Int         @id @default(autoincrement())
  orderNumber        String      @unique
  customerId         Int
  customer           User        @relation(fields: [customerId], references: [id])
  status             String      @default("PENDING") // PENDING, ACCEPTED, PACKED, SHIPPED, CANCELLED, REJECTED
  paymentStatus      String      @default("UNPAID")  // UNPAID, PAID, REFUNDED, VOID
  paymentMethod      String?
  paidAt             DateTime?
  cancelledAt        DateTime?
  refundedAt         DateTime?
  cancellationReason String?
  totalAmount        Decimal     @db.Decimal(10, 2)
  createdAt          DateTime    @default(now())
  updatedAt          DateTime    @updatedAt

  items              OrderItem[]

  @@index([customerId, status])
  @@index([status, createdAt])
  @@index([paymentStatus])
}

model OrderItem {
  id        Int      @id @default(autoincrement())
  orderId   Int
  order     Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId Int
  product   Product  @relation(fields: [productId], references: [id])
  unitPrice Decimal  @db.Decimal(10, 2) // Preserved purchase-time unit price
  quantity  Int
  subtotal  Decimal  @db.Decimal(10, 2)

  @@index([orderId])
  @@index([productId])
}
```

---

## 3. Order Lifecycle & Dual-Track State Machine

The TechTent ordering system operates two decoupled state machines:

```mermaid
stateDiagram-v2
    direction LR

    state "Fulfillment State Machine" as FSM {
        [*] --> PENDING: Order Placed
        PENDING --> ACCEPTED: Operator Accepts
        PENDING --> REJECTED: Operator Rejects (Restores Stock)
        PENDING --> CANCELLED: Customer Cancels (Restores Stock)
        ACCEPTED --> PACKED: Operator Packs
        PACKED --> SHIPPED: Carrier Dispatched
        SHIPPED --> [*]
        REJECTED --> [*]
        CANCELLED --> [*]
    }

    state "Payment State Machine" as PSM {
        [*] --> UNPAID: Order Placed
        UNPAID --> PAID: Customer Pays (POST /pay)
        UNPAID --> VOID: Order Cancelled / Rejected while Unpaid
        PAID --> REFUNDED: Order Cancelled / Rejected while Paid
        VOID --> [*]
        REFUNDED --> [*]
        PAID --> [*]: Order Fulfilled
    }
```

---

## 4. Comprehensive Role-Based Access Control (RBAC) Matrix

| API Endpoint Path | HTTP Verb | Anonymous | `CUSTOMER` | `OPERATOR` | `ADMIN` | Record Ownership Enforcement |
|---|---|:---:|:---:|:---:|:---:|---|
| `/api/auth/login` | POST | Allow | Allow | Allow | Allow | None (Public) |
| `/api/auth/logout` | POST | 401 | Allow | Allow | Allow | None |
| `/api/auth/me` | GET | 401 | Allow | Allow | Allow | Current session user |
| `/api/products` (Active) | GET | Allow | Allow | Allow | Allow | Filtered: `isActive = true` |
| `/api/products` (Create) | POST | 401 | 403 | Allow | Allow | None |
| `/api/products/:id` (Edit) | PATCH | 401 | 403 | Allow | Allow | None |
| `/api/products/:id/restock` | POST | 401 | 403 | Allow | Allow | None |
| `/api/orders` (Checkout) | POST | 401 | Allow | 403 | 403 | Automatically bound to session user |
| `/api/orders` (History) | GET | 401 | Allow | 403 | Allow | Scoped: `customerId == session.userId` |
| `/api/orders/:id` (Receipt) | GET | 401 | Allow | Allow | Allow | Customers can only view their own orders |
| `/api/orders/:id/cancel` | POST | 401 | Allow | 403 | Allow | Customers can only cancel their own orders |
| `/api/orders/:id/pay` | POST | 401 | Allow | 403 | Allow | Customers can only pay for their own orders |
| `/api/operator/orders` | GET | 401 | 403 | Allow | Allow | Unrestricted across all customers |
| `/api/operator/orders/:id/status`| PATCH | 401 | 403 | Allow | Allow | None |
| `/api/reports/sales-summary` | GET | 401 | 403 | Allow | Allow | Operator & Admin Aggregate View |
| `/api/reports/turnaround` | GET | 401 | 403 | Allow | Allow | Operator & Admin Aggregate View |
| `/api/users` | GET, POST | 401 | 403 | 403 | Allow | Directory and creation |
| `/api/users/:id` | PATCH | 401 | 403 | 403 | Allow | Status only, self-disable forbidden |
| `/api/users/:id/reset-password` | POST | 401 | 403 | 403 | Allow | Force password rotation |

**F-11 (FR-16)** — The guarded React route `/admin/users` calls the [user management API](admin-control.md) through the configured API origin. Express refreshes account state before ADMIN authorization. Prisma returns a fixed public projection. PostgreSQL enforces unique email and atomically increments `User.sessionVersion` on disable, reset or password change. The server stores the matching version separately from the public user in the PostgreSQL session. Legacy sessions start at version zero. Re-enabling never rolls back the counter. A successful personal password change refreshes only that session. Static SPA assets remain accessible during mandatory rotation so reloading can display the prompt.
| `/api/health` / `/api/ready` | GET | Allow | Allow | Allow | Allow | None (Public Probe) |

---

## 5. Sprint 3 Architectural Contracts & Specifications

### 5.1 F-09: Sales Reporting Engine & Operational Metrics (`FR-14`)

- **Objective**: Deliver authoritative store management intelligence for Operators and Administrators.
- **API Endpoints**:
  - `GET /api/reports/sales-summary`: Returns aggregated total revenue, total order count, average order value (AOV), and breakdown counts by status across optional query filters (`startDate`, `endDate`).
    - Response Envelope:
      ```json
      {
        "data": {
          "totalRevenue": "12845.50",
          "totalOrders": 42,
          "averageOrderValue": "305.85",
          "statusCounts": {
            "PENDING": 4,
            "ACCEPTED": 6,
            "PACKED": 8,
            "SHIPPED": 20,
            "CANCELLED": 2,
            "REJECTED": 2
          }
        }
      }
      ```
  - `GET /api/reports/turnaround`: Returns fulfillment turnaround performance metrics computed from order creation to final `SHIPPED` timestamps (average hours/minutes in `PENDING`, `ACCEPTED`, `PACKED`).
- **Data Access & Performance**:
  - Leverages PostgreSQL aggregate functions (`SUM`, `COUNT`, `AVG`) indexed over `Order(status, createdAt)` and `Order(paymentStatus)`.

### 5.2 F-10: Production Hardening, Rate Limiting & Error Sanitization (`FR-15`)

- **Objective**: Protect public attack surfaces and prevent server telemetry leakage.
- **Rate Limiting Middleware**:
  - `express-rate-limit` mounted on `/api/auth/login` (window: 15 minutes, max: 10 attempts per IP) returning `429 Too Many Requests`.
- **Error Envelope Sanitization**:
  - Enforce standard `{ error: { code: string, message: string } }` without exposing internal database stack traces or SQL error details in non-development environments.

## CR-LAB7-01 persisted pricing and migration contract

- Orders created before the Lab 7 pricing change retain the original stored `totalAmount`. Their effective subtotal equals that stored total, and discount and shipping are both $0.00. Never apply current pricing retrospectively.
- New orders use the Lab 7 rules at checkout and retain the resulting persisted breakdown. History, receipts, operator views, payment responses and cancellation use the authoritative persisted total. Catalog price changes do not affect stored line snapshots.
- Preserve ownership checks, stock reservation and restoration, and atomic checkout and terminal transitions. A zero pricing field alone is not a reliable version marker. Review legacy identification or backfill before implementation.

The pricing migration introduces decimal fields with zero defaults. For pre-Lab 7 rows, the effective breakdown must be derived from stored `totalAmount` or populated by a preservation-only backfill. Never change stored totals or reprice line items during migration or serialization. Verify the migration and rollback strategy on representative historical data before release.
