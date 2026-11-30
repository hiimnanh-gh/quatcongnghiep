import { ROLE_PERMISSIONS } from '@/constants/permissions';
import { USER_ROLE } from '@/constants/userRole';

/**
 * Simulated user profiles without real credentials.
 */
export const MOCK_USERS = [
  {
    id: 'USR-001',
    fullName: 'Nguyễn Quản Trị',
    email: 'admin.demo@agrivent.local',
    role: USER_ROLE.ADMIN,
    permissions: [...ROLE_PERMISSIONS[USER_ROLE.ADMIN]],
    farmIds: ['FARM-001'],
    isActive: true,
  },
  {
    id: 'USR-002',
    fullName: 'Trần Minh Vận Hành',
    email: 'operator.demo@agrivent.local',
    role: USER_ROLE.OPERATOR,
    permissions: [...ROLE_PERMISSIONS[USER_ROLE.OPERATOR]],
    farmIds: ['FARM-001'],
    isActive: true,
  },
  {
    id: 'USR-003',
    fullName: 'Lê Thị Giám Sát',
    email: 'viewer.demo@agrivent.local',
    role: USER_ROLE.VIEWER,
    permissions: [...ROLE_PERMISSIONS[USER_ROLE.VIEWER]],
    farmIds: ['FARM-001'],
    isActive: true,
  },
];
