# Sprint 3 Change & Defect Register

---

## 1. Overview & Policy

This register tracks changes, adjustments, UAT findings, and maintenance items originating from Sprint 2 evaluation and Sprint 3 implementation. Each entry records the defect/change ID, source, affected requirement/feature, decision, resolution status, and re-test outcome.

---

## 2. Change & Defect Log

| Entry ID | Source | Affected Req / Component | Description of Finding or Scope Change | Accepted Decision / Action Taken | Resolved Status | Target Release / Version | Re-test Outcome |
|---|---|---|---|---|:---:|---|---|
| **CR-S3-01** | Sprint 2 UAT | `F-08` / Order Details UI | Customer cancellation success banner previously mentioned internal stock restoral mechanics. | Removed warehouse inventory restoral jargon from customer-facing notification. | **RESOLVED** | Sprint 2 (`782a964`) | Verified with unit & component tests. |
| **CR-S3-02** | Sprint 2 Review | `F-08` / Order Confirmation | "Order Placed Successfully!" modal navigated to generic order history list. | Updated modal action to "View Order Details" navigating directly to `/orders/:id`. | **RESOLVED** | Sprint 2 (`782a964`) | Verified in `payment-lifecycle.test.tsx`. |
| **CR-S3-03** | Course Spec | `FR-14` / Reporting | Stakeholder brief Theme 4 requires order/sales summaries and fulfillment metrics. | Formalized and implemented `F-09` reporting API and `/operator/reports` dashboard (summing `Order.totalAmount`, compatible with Lab 7 pricing). | **RESOLVED** | Sprint 3 (`sprint-3-staging`) | Verified in `server/tests/reports.test.ts`, `server/tests/unit/reports.test.ts`, `client/tests/reports.test.tsx`, and `e2e/sprint-2.spec.ts`. |
| **CR-S3-04** | Lab 5 Deployment | `FR-15`, `NFR-01` / Security | Public login endpoint lacked rate limiting against brute-force attacks. | Implemented `F-10` rate limiting (10 attempts / 15 min) on `POST /api/auth/login`. | **RESOLVED** | Sprint 3 (`sprint-3-staging`) | Verified in `server/tests/unit/rate-limit.test.ts`. |
| **CR-S3-05** | Production Readiness | `FR-15`, `NFR-01` / Error Handling | Express error handlers in development mode could leak internal database error messages. | Implemented centralized error envelope sanitizer suppressing internal traces in production and `/api/ready` DB connectivity check. | **RESOLVED** | Sprint 3 (`sprint-3-staging`) | Verified in `server/tests/unit/rate-limit.test.ts` and `server/tests/health.test.ts`. |
| **DR-01** | Lab 6 UAT | `F-01`, `F-05` / `RoleGuard.tsx`, `AppShell.tsx` | Unauthorized route redirects lacked a visible access-denied alert banner. | Added `accessDenied` alert banner in `AppShell.tsx` and route guard message passing in `RoleGuard.tsx`. | **RESOLVED** | Lab 6 / `main` | Verified in `client/tests/operator-access.test.tsx`. |
| **CR-LAB7-01** | Lab 7 Maintenance | `FR-03`, `FR-04`, `FR-07`, `BR-01` / Pricing & Orders | Tiered volume discounts (5% >= $500, 10% >= $1,000) and shipping ($15 < $200, free >= $200) with legacy order preservation. | Implemented `pricingEngine.ts`, Prisma migrations, UI discount/shipping breakdowns, and `usesLab7Pricing` legacy isolation. | **RESOLVED** | Lab 7 / `main` | Verified in `pricing-engine.test.ts`, `lab7-checkout-pricing.test.ts`, `lab7-historical-pricing.test.ts`, and `e2e/sprint-2.spec.ts`. |
