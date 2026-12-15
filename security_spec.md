# Security Specification — ZX™ SAILLS-BD-TOP-1

## 1. Data Invariants
1. A `UserProfile` at `/users/{userId}` can only be read, created, or updated by `request.auth.uid == userId` with verified email.
2. `SkillProgress` at `/users/{userId}/progress/{skillId}` belongs strictly to the parent `{userId}` (`ownerId == userId == request.auth.uid`), with `completedSteps` bounded to `<= 10` items and `note` bounded to `<= 600` characters.
3. `Certificate` at `/certificates/{certId}` can only be created or read by its owner (`ownerId == request.auth.uid`), and once issued cannot be altered to spoof another `ownerId` or `skillId`.
4. `SiteConfig` (`/siteConfig/{configId}`) and `SkillOverride` (`/skillOverrides/{skillId}`) are publicly readable (`get` and bounded `list`), and writable ONLY by verified Admin (`isAdmin()` requiring `email_verified == true` and verified admin email `hassankhan333871@gmail.com`).
5. All timestamps (`createdAt`, `updatedAt`, `issuedAt`) must equal `request.time`.
6. All IDs (`userId`, `skillId`, `certId`, `configId`) must match `^[a-zA-Z0-9_-]+$` and be `<= 128` chars.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read on `/users/u1`.
2. User B trying to read `/users/u1` (cross-user PII leak).
3. User A creating `/users/u1` with `uid: "other_user"` (identity spoofing).
4. User A creating `/users/u1` with shadow field `isAdmin: true` (shadow write).
5. User A updating `/users/u1` with `displayName` of 500 chars (boundary violation).
6. User A creating `/users/u1` with client-forged `createdAt` instead of `request.time` (temporal tampering).
7. User A creating `/users/u1/progress/skill-1` with 25 items in `completedSteps` (unbounded array).
8. User A updating `/users/u1/progress/skill-1` to change `ownerId` (immutable field mutation).
9. Non-admin authenticated user attempting to write `/siteConfig/global` (admin privilege escalation).
10. Unverified email account spoofing `hassankhan333871@gmail.com` (`email_verified: false`) writing `/skillOverrides/skill-01` (email spoofing attack).
11. User A creating `/certificates/cert-1` with `ownerId: "userB"` (certificate spoofing).
12. User A updating an existing `/certificates/cert-1` to change `skillTitle` or `certId` (terminal record tampering).
