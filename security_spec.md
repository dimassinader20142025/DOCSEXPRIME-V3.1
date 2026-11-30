# DocSexprime Tunisie — Firestore Security Specification (Phase 0)

## 1. Core Data Invariants
1. **Strict Ownership & PII Isolation**:
   - `/users/{userId}` holds only non-PII workspace metadata (`uid`, `displayName`, `preferredLanguage`, `createdAt`, `updatedAt`).
   - `/users/{userId}/private/{docId}` isolates PII (`email`) and is readable/writable only by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) or verified admin.
   - No blanket `isSignedIn()` reads anywhere in the database.
2. **Master Gate Parent Integrity**:
   - Subcollections (`bookmarks`, `notes`, `driveExports`, `private`) cannot be created or updated unless `/users/{userId}` exists (`exists(/databases/$(database)/documents/users/$(userId))`), and the document's `userId` (or `uid`) equals `userId` AND `request.auth.uid`.
3. **Strict Schema & No Ghost Fields**:
   - Every `create` checks `hasAll(...) && hasOnly(...)`, explicit type checks, and explicit `.size()` bounds on every string.
   - Every `update` wraps the entire block with `isValid[Entity](incoming())`, splits transitions into named actions using `incoming().diff(existing()).affectedKeys().hasOnly([...])`, enforces `createdAt == existing().createdAt` and `updatedAt == request.time`.
4. **Terminal State Locking**:
   - `ClinicalNote.status == 'archived'` locks further client updates unless performed by a verified admin (`isAdmin()`).
5. **Verified Email & Bootstrapped Admin**:
   - All writes require `request.auth.token.email_verified == true`.
   - Admin checks require `request.auth.token.email_verified == true` alongside either the verified bootstrapped admin email or `/admins/$(request.auth.uid)`.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Attempt `getDoc` or `setDoc` on `/users/userA` with `auth = null`.
2. **Unverified Email Write**: Attempt `create` on `/users/userA` with `auth.uid = 'userA'` and `email_verified = false`.
3. **UID Spoofing on Create**: Attempt `create` on `/users/userA/notes/note1` with `userId: 'victimUid'` while signed in as `userA`.
4. **Cross-User Read (PII Leak)**: Attempt `get` on `/users/victimUid/private/profile` while signed in as `attackerUid`.
5. **Blanket List Scraping**: Attempt `list` on `/users/victimUid/notes` as `attackerUid` or without matching `userId`.
6. **Shadow / Ghost Field Injection**: Attempt `create` on `/users/userA` including an extra field `isAdmin: true`.
7. **Orphaned Subcollection Write**: Attempt `create` on `/users/userA/notes/note1` when `/users/userA` does not exist yet.
8. **ID Poisoning**: Attempt `create` on `/users/userA/notes/../../evil` or a 200-char invalid ID containing `$` or spaces.
9. **Denial-of-Wallet String Overflow**: Attempt `create` on `/users/userA/notes/note1` with a 50,000-character `content` string (> 10,000 limit).
10. **Client Timestamp Forgery**: Attempt `create` on `/users/userA/notes/note1` with `createdAt` set to a past client `Timestamp` instead of `serverTimestamp()`.
11. **Immutable Field Tampering**: Attempt `update` on `/users/userA/notes/note1` modifying `createdAt` or `userId`.
12. **Terminal State Bypass**: Attempt `update` on `/users/userA/notes/note1` when `existing().status == 'archived'` as non-admin owner.
