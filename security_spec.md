# PocketPets Security Specification

## 1. Data Invariants
1. **User Profile Ownership**: A user profile at `/users/{userId}` can only be read, created, or updated by the verified authenticated user whose `request.auth.uid == userId`, with `uid` strictly matching `request.auth.uid` and `createdAt` immutable after creation.
2. **Transaction Relational Integrity (Master Gate)**: A transaction at `/users/{userId}/transactions/{transactionId}` cannot be created unless the parent `/users/{userId}` document exists and belongs to `request.auth.uid`.
3. **Zero Shadow Fields**: All documents in `users` and `transactions` reject any extra keys outside their exact schema allowlist.
4. **Temporal Integrity**: `createdAt` and `updatedAt` timestamps must equal `request.time`.
5. **Query Security**: `list` queries on `/users/{userId}/transactions` enforce both path ownership (`userId == request.auth.uid`) and document ownership (`resource.data.ownerId == request.auth.uid`).

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/u1/transactions/tx1` with `auth = null`.
2. **Unverified Email Write**: `CREATE /users/u1` with `auth = { uid: 'u1', token: { email_verified: false } }`.
3. **Cross-User Profile Read**: `GET /users/u2` as `auth.uid = 'u1'`.
4. **UID Spoofing on Create**: `CREATE /users/u1` with `{ uid: 'u2', ... }` as `auth.uid = 'u1'`.
5. **Shadow Field Injection on Profile**: `CREATE /users/u1` with extra field `isAdmin: true`.
6. **Immutable Field Tampering on Profile Update**: `UPDATE /users/u1` changing `uid` or `createdAt`.
7. **Forged Timestamp on Create**: `CREATE /users/u1` with `createdAt = clientTimestamp != request.time`.
8. **Orphan Transaction Create**: `CREATE /users/u1/transactions/tx1` when `/users/u1` does not exist.
9. **ID Poisoning**: `CREATE /users/u1/transactions/bad..id$with/chars` or mismatched `data.id != transactionId`.
10. **Negative or Zero Amount**: `CREATE /users/u1/transactions/tx1` with `amount: -50`.
11. **Oversized Title String (Denial of Wallet)**: `CREATE /users/u1/transactions/tx1` with `title` > 80 characters.
12. **Cross-User Transaction List**: `LIST /users/u2/transactions` as `auth.uid = 'u1'`.
