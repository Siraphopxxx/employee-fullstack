export type Department =
  | 'Engineering'
  | 'HR'
  | 'Marketing'
  | 'Finance'
  | 'Design'
  | 'Sales';

export type EmployeeStatus = 'active' | 'inactive';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: Department;
  position: string;
  status: EmployeeStatus;
  joinDate: string;
  avatar?: string;
  bio?: string;
}

export const DEPARTMENTS: Department[] = [
  'Engineering',
  'HR',
  'Marketing',
  'Finance',
  'Design',
  'Sales',
];

export const DEPARTMENT_COLORS: Record<Department, string> = {
  Engineering: '#6366f1',
  HR: '#ec4899',
  Marketing: '#f59e0b',
  Finance: '#10b981',
  Design: '#8b5cf6',
  Sales: '#3b82f6',
};
