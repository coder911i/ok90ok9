# Entity Relationship Diagram (ERD) — AstroLogical Solutions

Visual mapping of entity schemas, cardinalities, primary keys, and foreign keys across the platform.

---

## 1. Relational Entity Diagram

```text
┌───────────────────────────┐
│         customers         │
├───────────────────────────┤
│ PK  id                    │
│     email                 │◀─────────────────┐
│     phone                 │◀───────────┐     │
│     name                  │           │     │
│     role (CUSTOMER)       │           │     │
│     data_json             │           │     │
│     created_at            │           │     │
└─────────────┬─────────────┘           │     │
              │ 1                       │     │
              │                         │     │
              │ 0..*                    │     │
              ▼                         │     │
┌───────────────────────────┐           │     │
│          orders           │           │     │
├───────────────────────────┤           │     │
│ PK  id                    │           │     │
│ FK  customer_phone        │───────────┘     │
│ FK  customer_email        │─────────────────┘
│     amount                │
│     subtotal              │
│     tax_amount            │
│     status                │
│     payment_status        │
│     idempotency_key (UQ)  │
│ FK  linked_pod_id         │───────────┐
│     data_json             │           │
│     created_at            │           │
└──────┬─────────────┬──────┘           │
       │ 1           │ 1                │
       │             │                  │
       │ 1..*        │ 0..*             │
       ▼             ▼                  │
┌──────────────┐ ┌──────────────┐       │
│ order_items  │ │ payment_logs │       │
│ (in JSON)    │ ├──────────────┤       │
├──────────────┤ │ PK id        │       │
│ line_id      │ │ FK order_id  │       │
│ FK prod_id   │ │    gateway   │       │
│ FK sku       │ │    status    │       │
│    qty       │ │    amount    │       │
│    unitPrice │ │    ref_no    │       │
└──────┬───────┘ └──────────────┘       │
       │ 1                              │
       │                                │
       ▼                                │
┌───────────────────────────┐           │
│         products          │           │
├───────────────────────────┤           │
│ PK  id                    │           │
│ UQ  sku                   │           │
│     name                  │           │
│     category              │           │
│     price                 │           │
│     stock                 │           │
│     stock_status          │           │
│     publish_status        │           │
│     is_best_seller        │           │
│     data_json (variants)  │           │
└──────┬─────────────┬──────┘           │
       │ 1           │ 1                │
       │             │                  │
       │ 0..*        │ 0..*             │
       ▼             ▼                  │
┌──────────────┐ ┌──────────────┐       │
│ inv_ledger   │ │   reviews    │       │
├──────────────┤ ├──────────────┤       │
│ PK id        │ │ PK id        │       │
│ FK prod_id   │ │ FK prod_id   │       │
│ FK sku       │ │    rating    │       │
│    delta     │ │    verified  │       │
│    actor     │ │    status    │       │
└──────────────┘ └──────────────┘       │
                                        │
┌───────────────────────────┐           │
│       pod_requests        │           │
├───────────────────────────┤           │
│ PK  id                    │◀──────────┘
│     customer_name         │
│     phone                 │
│     product_title         │
│     quoted_price          │
│     status                │
│     linked_order_id       │
│     data_json             │
└───────────────────────────┘

┌───────────────────────────┐         ┌───────────────────────────┐
│       consultations       │         │      support_tickets      │
├───────────────────────────┤         ├───────────────────────────┤
│ PK  id                    │         │ PK  id                    │
│     service               │         │     name                  │
│     date                  │         │     email                 │
│     slot_label            │         │ FK  order_id (optional)   │
│     customer_name         │         │     ticket_status         │
│     customer_phone        │         │     replies (JSON array)  │
│     payment_status        │         └───────────────────────────┘
│     status                │
│     feedback_rating       │         ┌───────────────────────────┐
│     data_json             │         │  newsletter_subscribers   │
└───────────────────────────┘         ├───────────────────────────┤
                                      │ PK  email                 │
┌───────────────────────────┐         │     topics (JSON array)   │
│      admin_accounts       │         │     consent_accepted      │
├───────────────────────────┤         │     status (Active/Unsub) │
│ PK  id                    │         └───────────────────────────┘
│ UQ  email                 │
│     role (ADMIN/SUPPORT)  │         ┌───────────────────────────┐
│     password_hash (scrypt)│         │       kv_collections      │
│     created_at            │         ├───────────────────────────┤
└───────────────────────────┘         │ PK  key                   │
                                      │     data_json             │
                                      │     updated_at            │
                                      └───────────────────────────┘
```

---

## 2. Cardinalities & Business Rules

1. **Customers to Orders (`1 : N`)**:
   - Customers may place multiple orders or purchase as a guest.
   - Guest orders are indexed by `customer_phone` and `customer_email` and automatically associate with registered customer accounts upon login.
2. **Orders to Items (`1 : N`)**:
   - Each order contains 1 or more line items.
   - Each item references an authoritative `productId` and `sku`.
3. **Products to Inventory Ledger (`1 : N`)**:
   - Every change in product variant stock creates an immutable record in `inventory_ledger` detailing the delta, previous stock, new stock, reason, and actor.
4. **Orders to Payment Logs (`1 : N`)**:
   - Every payment attempt, failure, or webhook confirmation is recorded chronologically in `payment_logs` with gateway transaction IDs.
5. **Product on Demand to Orders (`1 : 1`)**:
   - When a customer accepts an admin's quoted price for custom sourcing, the system creates a linked production `Order` record, updating `linked_order_id` in the PoD request.
6. **Consultations (`Independent Entity`)**:
   - Consultations contain natal details (birth date, birth time, birth place) stored securely under DPDP compliance rules.
   - Linked to customer sessions via matching phone/email for self-service rescheduling and review submissions.
