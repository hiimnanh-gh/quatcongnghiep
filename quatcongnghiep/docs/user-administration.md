# User Administration & RBAC (`docs/user-administration.md`)

## 1. Access Control
- Viewing or modifying user accounts requires `PERMISSIONS.MANAGE_USERS`.
- Users without `MANAGE_USERS` see `PermissionDenied` when navigating to `/settings?section=users`.
- Roles and permissions are defined centrally in `src/constants/userRole.js` and `src/constants/permissions.js`.

## 2. Safety & Security Rules
- **No Plaintext Passwords**: Demo user records (`userSchema`) never store passwords, password hashes, or authentication tokens.
- **Self-Deactivation Blocked**: An authenticated user cannot deactivate their own active session (`SELF_DEACTIVATION_BLOCKED`).
- **Last Active Admin Protection**: The system prevents deactivating or demoting the last active `ADMIN` user (`LAST_ADMIN_PROTECTED`).
- **Privilege Escalation Prevention**: Actors cannot create or update a user with a role higher than their own rank (`PRIVILEGE_ESCALATION_BLOCKED`), and `permissions` are always derived from `ROLE_PERMISSIONS[role]`.

## 3. Audit Trail
Every `CREATE_USER`, `UPDATE_USER`, and status toggle action appends a non-sensitive audit entry to `repo.auditLogs`.
