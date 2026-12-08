# Security Specification: AngelEdge Trading Platform

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}` and its subcollections (`holdings`, `orders`, `sips`, `ipoApplications`, `transactions`) belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId`.
2. **Master Gate Sync**: Subcollection operations (`get`, `create`, `update`, `delete`) verify that the parent `/users/{userId}` account exists via `exists(...)`. List queries enforce `resource.data.ownerId == request.auth.uid`.
3. **Immutable Ownership & Timestamps**: `uid` / `ownerId` and `createdAt` can never be mutated after creation. All `createdAt` and `updatedAt` timestamps must strictly equal `request.time`.
4. **Terminal State Locking**:
   - Orders in status `EXECUTED` or `CANCELLED` are immutable and cannot be updated.
   - Mutual Fund SIPs in status `CANCELLED` are immutable and cannot be updated.
   - IPO applications in status `ALLOTTED` or `CANCELLED` are immutable and cannot be updated.
   - Fund transactions are append-only (`update` and `delete` are forbidden).
5. **Bounded Arrays & Strings**: Watchlists are capped at `<= 30` elements; all string fields have explicit `.size()` ceilings; all document IDs match `^[a-zA-Z0-9_\-]+$` and `size() <= 128`.
6. **Zero PII in Shared/Root Docs**: Root `/users/{userId}` stores only `displayName`, wallet balances, and watchlists (no email, phone, or physical address).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Reading `/users/userA/orders/ord1` with `request.auth == null`.
2. **Cross-User Identity Spoofing**: User B writing `/users/userA/holdings/TCS` with `ownerId: "userB"` or `ownerId: "userA"`.
3. **Unverified Email Access**: Authenticated user with `email_verified: false` creating `/users/{uid}`.
4. **Shadow Field Injection**: Creating `/users/{uid}` with an unexpected `isAdmin: true` or `creditLimit: 999999999` field.
5. **Negative Fund Balance**: Updating `/users/{uid}` with `availableFunds: -5000`.
6. **Client-Forged Timestamp**: Creating an order with `createdAt` set to a past client timestamp instead of `request.time`.
7. **Terminal Order Mutation**: Updating an order whose `existing().status == 'EXECUTED'` back to `'OPEN'`.
8. **Ledger Tampering**: Attempting `update` or `delete` on `/users/{uid}/transactions/tx1`.
9. **Watchlist Array Overflow**: Updating `watchlist1` with 31+ symbols (`> 30` limit).
10. **1MB String / ID Poisoning**: Creating a holding with `symbol` ID of 200 characters or invalid characters (`../../admin`).
11. **Orphaned Subcollection Write**: Creating `/users/userA/holdings/TCS` when `/users/userA` parent document does not exist.
12. **Blanket Collection Scraping**: Listing `/users` root collection or listing another user's `/users/userA/orders` without matching `ownerId == request.auth.uid`.
