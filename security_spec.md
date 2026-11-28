# BELLA FOOTWEARS — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unmapped path is denied for both reads and writes.
2. **Public Catalog Prices (`catalogOverrides/{productId}`)**:
   - Anyone (signed-in or anonymous shopper) may read (`get` and `list`) product prices and Men/Women category assignments so the storefront displays live pricing without requiring customer login.
   - Only verified store admins (`isAdmin()`, where `email_verified == true` for the bootstrapped owner `ucheokocha11@gmail.com` or an existing `/admins/{uid}` document) may `create`, `update`, or `delete` pricing documents.
   - `productId` path variable and `productId` field must match `^[a-zA-Z0-9_-]+$` (2–80 chars) and equal each other.
   - `updatedByUid` must strictly equal `request.auth.uid`, and `updatedAt` must equal `request.time`.
   - `gender` must be `'men'` or `'women'`.
   - All Naira price fields must be either `null` or `> 0` and `<= 50000000`, with any discount strictly `< regular`.
3. **Admin-Created Products (`customProducts/{productId}`)**:
   - Publicly readable (`get` with valid ID, `list`) so all visitors immediately see newly published footwear items.
   - Writable (`create`, `update`, `delete`) strictly by verified store admins (`isAdmin()`).
   - Enforces strict field bounds on `name` (2–100 chars), `leatherFinish` (2–120 chars), `description` (2–600 chars), `imageUrl` (5–250000 chars, starting with `https://`, `/assets/`, `data:image/jpeg;base64,`, or `data:image/webp;base64,`), `availableSizes` (list 1–15 ints), `silhouette` allowlist, and immutable `createdByUid` / `createdAt` on update.
4. **Admin Directory (`admins/{adminUid}`)**:
   - Contains administrator email PII; only readable (`get`) by the owner of that UID or a verified admin (`isAdmin()`). Blanket `list` is denied unless `isAdmin()`.
   - Only a verified admin (`isAdmin()`) may create/update/delete admin records.
5. **Customer Orders (`orders/{orderId}`)**:
   - Customers submit guest checkout orders via `create` only, strictly constrained to initial `status == 'new'`, `orderId == path`, server timestamps `createdAt == request.time` and `updatedAt == request.time`, bounded `items` array (1–25 maps), and exact length limits on contact/address strings.
   - Contains customer PII (`customerName`, `phone`, `email`, `address`); therefore `get`, `list`, `update`, and `delete` are strictly restricted to verified store admins (`isAdmin()`). Public/non-admin reads are denied.
   - Admin updates are strictly restricted to `status` and `updatedAt` with immutable `orderId` and `createdAt`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield PERMISSION_DENIED)
1. **Unauthenticated Write**: Anonymous user attempts `setDoc(/customProducts/hack-shoe, ...)`.
2. **Non-Admin Signed-In Write**: Verified Google user `attacker@gmail.com` attempts to create a `customProducts` document or edit a price.
3. **Email Spoof (Unverified Email)**: User with `email: "ucheokocha11@gmail.com"` and `email_verified: false` attempts to write.
4. **Self-Assigned Admin Escalation**: Non-admin signed-in user attempts `setDoc(/admins/<their_uid>, { role: "owner" })`.
5. **Shadow / Ghost Field Injection**: Payload includes extra key `{ ..., isAdminOnlyHack: true }` rejected by `hasOnly`.
6. **ID Poisoning**: Attempt to write `/customProducts/` with an invalid or >128 char ID.
7. **Image Payload Poisoning**: Oversized (`>250KB`) or `javascript:` URI in `imageUrl`.
8. **UID Spoofing**: Payload sets `createdByUid` or `updatedByUid` to another UID.
9. **Client Timestamp Forgery**: Payload sets `createdAt` or `updatedAt` to a past/future client date instead of `request.time`.
10. **Negative / Discount-Higher-Than-Regular Poisoning**: Payload sets `readyMadeDiscountNGN >= readyMadeRegularNGN`.
11. **PII Leak (`admins` get/list)**: Non-admin signed-in user attempts `getDocs(/admins)`.
12. **Unbounded Array Injection**: Payload sets `availableSizes` with 500 elements or non-int elements.
