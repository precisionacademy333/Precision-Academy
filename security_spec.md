# Security Specification — Precision Science Academy LMS

## 1. Data Invariants
1. **Default-Deny Safety Net**: Any path not explicitly matched is denied for both read and write.
2. **Verified Admin Authority**: Only verified administrators (`request.auth.token.email == 'precisionacademy333@gmail.com' && request.auth.token.email_verified == true` or an entry in `/admins/{uid}` with `email_verified == true`) can create, update, or delete academy content, gallery items, notes, lectures, tests, students, or submissions in Firestore.
3. **PII Isolation**: Collections containing student email addresses (`/students/{studentId}`, `/submissions/{submissionId}`) and admin emails (`/admins/{adminId}`) are strictly unreadable by unauthenticated visitors or non-admin users.
4. **Public Showcase Boundaries**: Only public showcase collections (`/academySettings`, `/classes`, `/announcements`, `/gallery`) allow public read; writes remain strictly admin-only with schema validation and server-timestamp enforcement.
5. **Single-Attempt Terminal State**: `/submissions/{submissionId}` documents always have terminal `status == 'completed'`, reference existing `/tests/{testId}` and `/students/{studentId}` records, and forbid non-admin updates or overwrites.
6. **Bounded Strings & Arrays**: Every string field has explicit `.size()` bounds and every array (`questions`, `answers`) is strictly bounded (`<= 60`) with element type checks.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Admin Write**: Unauthenticated user tries to create a document in `/announcements/fake1`. Expected: `PERMISSION_DENIED`.
2. **Email Spoofing Without Verification**: User with `email == 'precisionacademy333@gmail.com'` and `email_verified == false` tries to write `/academySettings/main`. Expected: `PERMISSION_DENIED`.
3. **PII Leak Attempt (Student Roster)**: Authenticated non-admin tries to `get` or `list` `/students/stu_1`. Expected: `PERMISSION_DENIED`.
4. **PII Leak Attempt (Submissions)**: Authenticated non-admin tries to `list` `/submissions`. Expected: `PERMISSION_DENIED`.
5. **Shadow Field Injection**: Admin tries to create `/announcements/ann_1` with an extra unlisted key `isVerified: true`. Expected: `PERMISSION_DENIED`.
6. **ID Poisoning**: Admin tries to write `/gallery/<200-char-invalid-id!@#$>` violating `isValidId`. Expected: `PERMISSION_DENIED`.
7. **Timestamp Spoofing**: Admin tries to create `/classes/cls_1` with a client-forged timestamp instead of `request.time`. Expected: `PERMISSION_DENIED`.
8. **Immutable Field Mutation**: Admin tries to mutate `createdAt` during an update to `/announcements/ann_1`. Expected: `PERMISSION_DENIED`.
9. **Value Poisoning on Update**: Admin tries to update `/gallery/gal_1` with a 5000-character `titleEn`. Expected: `PERMISSION_DENIED`.
10. **Unbounded Array Attack**: Admin tries to create `/tests/test_1` with `questions.size() == 200` (exceeding max 60). Expected: `PERMISSION_DENIED`.
11. **Orphaned Submission**: Write to `/submissions/sub_1` referencing a non-existent `testId` or `studentId`. Expected: `PERMISSION_DENIED`.
12. **Self-Admin Escalation**: Non-admin authenticated user tries to create `/admins/{theirUid}` to grant themselves admin privileges. Expected: `PERMISSION_DENIED`.
