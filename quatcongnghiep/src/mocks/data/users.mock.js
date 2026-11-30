import { ROLE_PERMISSIONS } from '@/constants/permissions';
import { USER_ROLE } from '@/constants/userRole';

/**
 * Simulated user profiles without real credentials.
 */
export const MOCK_USERS = [
  {
    id: 'USR-001',
    username: 'admin.demo',
    fullName: 'Nguyễn Quản Trị',
    email: 'admin.demo@agrivent.local',
    role: USER_ROLE.ADMIN,
    permissions: [...ROLE_PERMISSIONS[USER_ROLE.ADMIN]],
    farmIds: ['FARM-001'],
    isActive: true,
    createdAt: '2026-01-15T08:00:00+07:00',
    lastLoginAt: '2026-11-29T05:10:00+07:00',
  },
  {
    id: 'USR-002',
    username: 'operator.demo',
    fullName: 'Trần Minh Vận Hành',
    email: 'operator.demo@agrivent.local',
    role: USER_ROLE.OPERATOR,
    permissions: [...ROLE_PERMISSIONS[USER_ROLE.OPERATOR]],
    farmIds: ['FARM-001'],
    isActive: true,
    createdAt: '2026-02-10T09:30:00+07:00',
    lastLoginAt: '2026-11-29T05:12:00+07:00',
  },
  {
    id: 'USR-003',
    username: 'viewer.demo',
    fullName: 'Lê Thị Giám Sát',
    email: 'viewer.demo@agrivent.local',
    role: USER_ROLE.VIEWER,
    permissions: [...ROLE_PERMISSIONS[USER_ROLE.VIEWER]],
    farmIds: ['FARM-001'],
    isActive: true,
    createdAt: '2026-03-05T10:15:00+07:00',
    lastLoginAt: '2026-11-28T17:40:00+07:00',
  },
];
