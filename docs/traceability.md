# Requirements to Feature & Sprint Traceability Matrix

---

## 1. Traceability Overview & Policy

This matrix links FR-01 through FR-16, BR-01 through BR-10 and NFR-01 through NFR-05 to features, acceptance criteria, implementation and tests.

### [F-11 Account administration](admin-control.md) · Post-Sprint 3

| Requirement | Criteria | Implementation | Test specification |
|---|---|---|---|
| FR-16, NFR-01 | AC1–2 | `server/src/users.ts`, `middleware/auth.ts` | STS-11-1/2 in `server/tests/users.test.ts` |
| FR-16, NFR-01 | AC3–5 | `server/src/app.ts`, `users.ts`, Prisma User | STS-11-3 in `server/tests/users.test.ts` |
| FR-16, NFR-04/05 | AC6 | AppShell, AppRoutes, AccountsPage, api.ts | STS-11-4 in `e2e/admin-control.spec.ts` |

- **Sprint 1 Baseline (`R1` / `lab5`)**: 100% implemented, integrated, and verified (**PASS**).
- **Sprint 2 Core Expansion (`F-06`, `F-07`, `F-08`)**: 100% implemented, integrated, and verified (**PASS**) with zero regressions against Sprint 1 baseline.
- **Lab 6 & Lab 7 Maintenance (`DR-01`, `CR-LAB7-01`)**: 100% implemented, integrated, and verified (**PASS**).
- **Sprint 3 Final Delivery (`F-09`, `F-10`)**: 100% implemented, integrated on `sprint-3-staging`, and verified (**PASS**).

---

## 2. Requirements Traceability Matrix

| Req ID | Requirement Description | Allocated Feature | Target Sprint | Acceptance Criteria (AC) | Test (STS) | Implementation Target File | Executable Test File / Suite | Result | Verified Version |
|---|---|---|---|---|---|---|---|:---:|---|
| **FR-01** | Active catalog listing with everyday tech & stock | F-02 Catalog Browsing | Sprint 1 | AC-CAT-01, AC-CAT-02 | TEST-CAT-01, TEST-CAT-02 | `server/src/routes/products.ts`, `client/src/pages/CatalogPage.tsx` | `server/tests/products.test.ts`, `client/tests/catalog.test.tsx` | **PASS** | `R1` (`9ff3341`) |
| **FR-02** | Real-time stock display & out-of-stock badge | F-02 Catalog Browsing | Sprint 1 | AC-CAT-03 | TEST-CAT-03 | `client/src/components/ProductCard.tsx` | `client/tests/catalog.test.tsx` | **PASS** | `R1` (`9ff3341`) |
| **FR-03** | Multi-item cart construction with quantity & discount preview | F-03 Order Assembly | Sprint 1 / Lab 7 | AC-ORD-01, AC-PRC-01..04 | TEST-ORD-01, LAB7-STS-01/02 | `client/src/components/CartDrawer.tsx` | `client/tests/cart.test.tsx` | **PASS** | `sprint-3-staging` |
| **FR-04** | Atomic order persistence with PENDING status & pricing engine | F-03 Order Assembly | Sprint 1 / Lab 7 | AC-ORD-02, AC-PRC-01..06 | TEST-ORD-02, LAB7-STS-01/02/04 | `server/src/app.ts`, `server/src/utils/pricingEngine.ts` | `server/tests/orders.test.ts`, `server/tests/lab7-checkout-pricing.test.ts`, `server/tests/unit/pricing-engine.test.ts` | **PASS** | `sprint-3-staging` |
| **FR-05** | Unique order reference generation (`ORD-...`) | F-03 Order Assembly | Sprint 1 | AC-ORD-03 | TEST-ORD-03 | `server/src/utils/orderNumber.ts` | `server/tests/unit/orderNumber.test.ts` | **PASS** | `R1` (`9ff3341`) |
| **FR-06** | Chronological customer order history list | F-04 Order Details | Sprint 1 | AC-ORD-04 | TEST-ORD-04 | `client/src/pages/OrderHistoryPage.tsx` | `server/tests/orders.test.ts`, `client/tests/order-history.test.tsx` | **PASS** | `R1` (`9ff3341`) |
| **FR-07** | Itemized order receipt with preserved prices & fee breakdown | F-04 Order Details | Sprint 1 / Lab 7 | AC-ORD-05, AC-PRC-07 | TEST-ORD-05, LAB7-STS-03 | `client/src/pages/OrderDetailPage.tsx` | `server/tests/lab7-historical-pricing.test.ts`, `client/tests/order-history.test.tsx` | **PASS** | `sprint-3-staging` |
| **FR-08** | Operator operational queue with status filters | F-05 Operator Queue | Sprint 1 | AC-OP-01 | TEST-OP-01 | `server/src/services/operatorOrders.ts`, `client/src/pages/OperatorOrdersPage.tsx` | `server/tests/operator-orders.test.ts`, `client/tests/operator.test.tsx` | **PASS** | `lab5` (`e17f136`) |
| **FR-09** | Operator order acceptance (`PENDING` ➔ `ACCEPTED`)| F-05 Operator Queue | Sprint 1 | AC-OP-02 | TEST-OP-02 | `server/src/services/operatorOrders.ts` | `server/tests/operator-orders.test.ts` | **PASS** | `lab5` (`e17f136`) |
| **FR-10** | Operator order rejection and stock restoration | F-05 Operator Queue | Sprint 1 | AC-OP-03 | TEST-OP-03 | `server/src/services/operatorOrders.ts` | `server/tests/operator-orders.test.ts` | **PASS** | `lab5` (`e17f136`) |
| **FR-11** | Catalog curation and atomic restocking | F-06 Catalog Mgmt | Sprint 2 | AC-CAT-MGMT-01 through 06 | TEST-CAT-M01 through M06, TEST-CAT-M07 | `server/src/app.ts`, `server/src/services/products.ts`, `client/src/pages/ProductManagementPage.tsx` | `server/tests/catalog-management.test.ts`, `server/tests/unit/products.test.ts`, `client/tests/catalog-management.test.tsx` | **PASS (local)** | Remediation worktree |
| **FR-12** | Customer order cancellation & stock release | F-07 Cancellation | Sprint 2 | AC-ORD-CAN-01 through 06 | TEST-CAN-01 through 06, TEST-CAN-08 through 10, TEST-PAY-09 | `server/src/services/cancellation.ts`, `server/src/app.ts`, `client/src/pages/OrderDetailPage.tsx` | `server/tests/order-cancellation.test.ts`, `server/tests/payment-concurrency.test.ts`, `client/tests/order-cancellation.test.tsx` | **PASS (local)** | Remediation worktree |
| **FR-13** | Simulated payment status state transitions | F-08 Payment States | Sprint 2 | AC-PAY-01 through 07 | TEST-PAY-01 through 09 | `server/src/services/payment.ts`, `server/src/services/operatorOrders.ts`, `server/src/app.ts`, `client/src/pages/OrderDetailPage.tsx`, `client/src/pages/OperatorOrdersPage.tsx` | `server/tests/payment-lifecycle.test.ts`, `server/tests/payment-concurrency.test.ts`, `server/tests/unit/payment.test.ts`, `client/tests/payment-lifecycle.test.tsx` | **PASS (local)** | Remediation worktree |
| **FR-14** | Sales summary and turnaround reports | F-09 Sales Reports | Sprint 3 | AC-REP-01 through 07 | TEST-REP-01 through 07 | `server/src/services/reports.ts`, `server/src/app.ts`, `client/src/pages/OperatorReportsPage.tsx` | `server/tests/reports.test.ts`, `server/tests/unit/reports.test.ts`, `client/tests/reports.test.tsx`, `e2e/sprint-2.spec.ts` | **PASS** | `sprint-3-staging` |
| **FR-15** | Login rate limiting, error sanitization & readiness probe | F-10 Production Hardening | Sprint 3 | AC-HARD-01 through 05 | TEST-HARD-01 through 04 | `server/src/middleware/rateLimit.ts`, `server/src/app.ts` | `server/tests/unit/rate-limit.test.ts`, `server/tests/health.test.ts` | **PASS** | `sprint-3-staging` |
| **BR-01** | Authoritative backend price, tiered volume discount & shipping calculation | F-03 Order Assembly | Sprint 1 / Lab 7 | AC-BR-01, AC-PRC-01..06 | TEST-BR-01, LAB7-STS-01/02 | `server/src/utils/pricingEngine.ts`, `server/src/app.ts` | `server/tests/orders.test.ts`, `server/tests/lab7-checkout-pricing.test.ts`, `server/tests/unit/pricing-engine.test.ts` | **PASS** | `sprint-3-staging` |
| **BR-02** | Historic price preservation at time of order | F-03 / F-04 | Sprint 1 | AC-BR-02 | TEST-BR-02 | `server/src/app.ts` | `server/tests/orders.test.ts` | **PASS** | `R1` (`9ff3341`) |
| **BR-03** | Stock availability & positive quantity validation | F-03 Order Assembly | Sprint 1 | AC-BR-03, AC-BR-04 | TEST-BR-03, TEST-BR-04 | `server/src/app.ts` | `server/tests/orders.test.ts`, `server/tests/unit/orderValidation.test.ts` | **PASS** | `R1` (`9ff3341`) |
| **BR-04** | Customer order data isolation (no cross-access) | F-04 Order Details | Sprint 1 | AC-SEC-01 | TEST-SEC-01 | `server/src/app.ts` | `server/tests/orders.test.ts` | **PASS** | `R1` (`9ff3341`) |
| **BR-05** | Operator endpoint role authorization (`403`) | F-05 Operator Queue | Sprint 1 | AC-SEC-02 | TEST-SEC-02 | `server/src/middleware/auth.ts` | `server/tests/operator-orders.test.ts` | **PASS** | `lab5` (`e17f136`) |
| **BR-06** | Fulfillment order status transition rules | F-05 / F-08 | S1 / S2 | AC-OP-02, AC-OP-03, AC-PAY-05, 06 | TEST-BR-05, TEST-PAY-05, 06 | `server/src/services/operatorOrders.ts` | `server/tests/operator-orders.test.ts`, `server/tests/payment-lifecycle.test.ts` | **PASS (local)** | Remediation worktree |
| **BR-07** | Catalog soft deletion & price integrity | F-06 Catalog Mgmt | Sprint 2 | AC-CAT-MGMT-03, 04 | TEST-CAT-M03, TEST-CAT-M04, TEST-CAT-M07 | `server/src/services/products.ts` | `server/tests/catalog-management.test.ts`, `server/tests/unit/products.test.ts`, `client/tests/catalog-management.test.tsx` | **PASS (local)** | Remediation worktree |
| **BR-08** | Customer cancellation window & atomic restoral | F-07 Cancellation | Sprint 2 | AC-ORD-CAN-02, 03, 06 | TEST-CAN-08 through 10 | `server/src/services/cancellation.ts` | `server/tests/order-cancellation.test.ts`, `server/tests/unit/cancellation.test.ts` | **PASS (local)** | Remediation worktree |
| **BR-09** | Decoupled simulated payment state machine | F-08 Payment States | Sprint 2 | AC-PAY-01, 02, 03 | TEST-PAY-01, TEST-PAY-03 | `server/src/services/payment.ts` | `server/tests/payment-lifecycle.test.ts`, `server/tests/unit/payment.test.ts`, `client/tests/payment-lifecycle.test.tsx` | **PASS** | Sprint 2 Candidate |
| **BR-10** | Terminal state payment invariance & refund | F-07 / F-08 | Sprint 2 | AC-ORD-CAN-05, AC-PAY-04, AC-PAY-07 | TEST-CAN-09, TEST-PAY-07 through 09 | `server/src/services/cancellation.ts`, `server/src/services/operatorOrders.ts`, `server/src/services/payment.ts` | `server/tests/order-cancellation.test.ts`, `server/tests/payment-lifecycle.test.ts`, `server/tests/payment-concurrency.test.ts` | **PASS (local)** | Remediation worktree |
| **NFR-01** | Session auth, password hashing & RBAC route guard | F-01 Authentication | Sprint 1 | AC-AUTH-01, AC-AUTH-02 | TEST-AUTH-01, TEST-AUTH-02 | `server/src/middleware/auth.ts`, `client/src/App.tsx` | `server/tests/auth.test.ts`, `client/tests/operator-access.test.tsx` | **PASS** | `R1` (`9ff3341`) |
| **NFR-02** | Atomic transaction integrity & DB constraints | F-03, F-05, F-06, F-07, F-08 | S1, S2 | AC-NFR-01, AC-ORD-CAN-02, AC-CAT-MGMT-05 | TEST-NFR-01, TEST-CAN-09, 10, TEST-CAT-M05, M07, TEST-PAY-09 | Checkout in `server/src/app.ts` and transaction services in `server/src/services/` | `server/tests/orders.test.ts`, `server/tests/operator-orders.test.ts`, `server/tests/order-cancellation.test.ts`, `server/tests/catalog-management.test.ts`, `server/tests/payment-concurrency.test.ts` | **PASS (local tested cases)** | Remediation worktree |
| **NFR-03** | Sub-second API response (< 200ms) | All Features | S1, S2 | AC-NFR-02 | TEST-NFR-02 | Express server API handlers | API automated timing benchmarks | **PASS** | Continuous |
| **NFR-04** | Responsive UI (375px–1200px) & accessible labels | All UI Views | S1, S2 | AC-NFR-03 | TEST-NFR-03 | React App CSS tokens & forms | `client/tests/*.test.tsx`, Playwright viewport checks | **PASS (Component)** | Sprint 2 Candidate |
| **NFR-05** | Traceability & TDD discipline | Engineering Process | S1, S2 | AC-NFR-04 | TEST-NFR-04 | Git commit history & test suites | Vitest test runners (176 tests passing across client & server) | **PASS** | Continuous |

## CR-LAB7-01 remediation traceability

Prior Sprint 1 and Sprint 2 results in the matrix refer to their recorded baselines. The Lab 7 regression checks are complete. See the [verification record](lab7-maintenance-change-request.md). See the [maintenance STS addendum](sprints/sprint-1/sts.md#cr-lab7-01-maintenance-test-plan) for fixtures and expected results.

| Existing requirements | Acceptance criteria | Completed cases | Code modules |
|---|---|---|---|
| FR-03/04, BR-01 | AC-ORD-01, AC-BR-01, AC-PRC-01 through 06 | LAB7-STS-01/02 | `pricingEngine.ts`, checkout in `server/src/app.ts`, `CartDrawer.tsx` |
| FR-06/07/08, BR-02 | AC-ORD-04/05, AC-BR-02, AC-OP-01, AC-PRC-07 | LAB7-STS-03 | Order reads in `server/src/app.ts`, `operatorOrders.ts`, customer history and receipt and operator views |
| FR-04/12, BR-03/06/08/10, NFR-02 | AC-ORD-02, AC-OP-03, AC-ORD-CAN-02/05/06, AC-PRC-07 | LAB7-STS-04 | Checkout, `cancellation.ts`, `operatorOrders.ts` |
| FR-13, BR-10 | AC-PAY-02/03/04/07, AC-PRC-07 | LAB7-STS-05 | `payment.ts`, `OrderDetailPage.tsx` |
| BR-04/05 | AC-ORD-04, AC-SEC-01/02, AC-ORD-CAN-04 | LAB7-STS-06 | Order API in `server/src/app.ts`, payment and cancellation services, `RoleGuard.tsx` |
