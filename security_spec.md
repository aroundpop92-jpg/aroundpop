# Security Specification — Lume Ledger

## 1. Data Invariants

1. **Workspace Membership Gate**: Every operational record (`events`, `crew`, `inventory`, `eventInventory`, `docs`) lives under `/workspaces/{workspaceId}` and is readable/writable strictly by verified members listed at `/workspaces/{workspaceId}/members/{request.auth.uid}`.
2. **Non-Enumerated Invites**: `/invites/{inviteCode}` permits exact-match `get` by verified signed-in users so invited crew can join a workspace, and strictly denies `list` so invite codes cannot be scraped.
3. **No Self-Assigned Admin**: Users joining a workspace via an invite code may only create a membership doc with `role == 'member'`. Only the workspace owner inside an atomic batch or an existing workspace admin may create an `'admin'` member.
4. **PII Isolation**: Crew phone numbers, emails, and emergency notes are stored exclusively under `/workspaces/{workspaceId}/crew/{crewId}/private/contact`, accessible only to workspace admins. Operational crew roster docs contain zero PII.
5. **Strict Relational Integrity**: Creating an `eventInventory` link requires both `eventId` and `inventoryItemId` to exist inside the same workspace. `packedQty <= assignedQty` and `returnedQty <= assignedQty` are enforced on every write.
6. **Terminal Event Lock**: Once an event reaches `status == 'Wrapped'`, only a workspace admin can modify or reopen it.
7. **Temporal & Schema Integrity**: Every timestamp is verified against `request.time`; `createdAt` and `createdBy` / `ownerId` are immutable after creation; all `create` calls enforce exact required + allowed keys via `hasAll` and `hasOnly`; all `update` calls enforce action-based `affectedKeys().hasOnly(...)` inside the `isValid[Entity]` gate.

## 2. Dirty Dozen Adversarial Payloads

1. **Identity Spoofing (Event Create)**: Member creates event with `createdBy: "someone-else-uid"` -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin (Member Join)**: Joining user sets `role: "admin"` with a valid invite code -> `PERMISSION_DENIED`.
3. **Ghost / Shadow Field (Inventory Create)**: Payload includes extra `"isVerified": true` -> `PERMISSION_DENIED`.
4. **Invite Enumeration (List Invites)**: Signed-in user runs `getDocs(collection(db, 'invites'))` -> `PERMISSION_DENIED`.
5. **Cross-Workspace Read**: Member of Workspace A reads `/workspaces/ws-b/events` -> `PERMISSION_DENIED`.
6. **Non-Admin PII Read**: Regular member (`role: 'member'`) gets `/workspaces/ws-a/crew/c1/private/contact` -> `PERMISSION_DENIED`.
7. **Email Spoofing**: Unverified token (`email_verified: false`) matching admin email attempts write -> `PERMISSION_DENIED`.
8. **Orphaned EventInventory Link**: Link created with nonexistent `inventoryItemId: "ghost-item"` -> `PERMISSION_DENIED`.
9. **Over-Packed Value Poisoning**: `eventInventory` update sets `assignedQty: 10, packedQty: 25` -> `PERMISSION_DENIED`.
10. **Malicious Doc URL**: `DocLink` created with `url: "javascript:alert(1)"` -> `PERMISSION_DENIED`.
11. **Terminal State Bypass**: Regular member updates an event where existing `status == "Wrapped"` -> `PERMISSION_DENIED`.
12. **ID Poisoning / Size Overflow**: Event created with 200-char ID or 5000-char `notes` -> `PERMISSION_DENIED`.
