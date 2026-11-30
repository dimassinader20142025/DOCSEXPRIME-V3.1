/**
 * Security Rules Verification Suite — "Dirty Dozen" Payloads
 * Run against Firebase Rules Unit Testing / Emulator when validating rules changes.
 */
export interface DirtyDozenScenario {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenPayloads: DirtyDozenScenario[] = [
  {
    id: 1,
    name: 'Unauthenticated read on user profile',
    operation: 'get',
    path: 'users/userA',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified email write on user profile',
    operation: 'create',
    path: 'users/userA',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: false },
    payload: { uid: 'userA', displayName: 'User A', preferredLanguage: 'fr' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Identity spoofing in note userId',
    operation: 'create',
    path: 'users/userA/notes/note1',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'victimUid',
      title: 'Test',
      content: 'Body',
      category: 'personal',
      language: 'fr',
      status: 'draft',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Cross-user PII read on private/profile',
    operation: 'get',
    path: 'users/victimUid/private/profile',
    auth: { uid: 'attackerUid', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Cross-user list on notes collection',
    operation: 'list',
    path: 'users/victimUid/notes',
    auth: { uid: 'attackerUid', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow ghost field isAdmin on profile create',
    operation: 'create',
    path: 'users/userA',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      uid: 'userA',
      displayName: 'User A',
      preferredLanguage: 'fr',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphaned note write without /users/userA parent',
    operation: 'create',
    path: 'users/userA/notes/note_orphan',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'userA',
      title: 'Orphan',
      content: 'Content',
      category: 'personal',
      language: 'fr',
      status: 'draft',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'ID poisoning with invalid characters',
    operation: 'create',
    path: 'users/userA/notes/invalid$id with spaces',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'userA',
      title: 'Bad ID',
      content: 'Content',
      category: 'personal',
      language: 'fr',
      status: 'draft',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Oversized note content payload (> 10000 chars)',
    operation: 'create',
    path: 'users/userA/notes/note_big',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'userA',
      title: 'Overflow',
      content: 'x'.repeat(15000),
      category: 'personal',
      language: 'fr',
      status: 'draft',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Client timestamp forgery instead of request.time',
    operation: 'create',
    path: 'users/userA/notes/note_time',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'userA',
      title: 'Forged time',
      content: 'Body',
      category: 'personal',
      language: 'fr',
      status: 'draft',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Immutable createdAt tampering on update',
    operation: 'update',
    path: 'users/userA/notes/note1',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      title: 'Updated',
      createdAt: '2021-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Terminal state bypass on archived note',
    operation: 'update',
    path: 'users/userA/notes/archived_note',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      title: 'Reopened',
      status: 'draft',
    },
    expected: 'PERMISSION_DENIED',
  },
];
