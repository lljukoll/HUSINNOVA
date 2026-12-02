export interface UserRole {
  id: number;
  name: string;
  slug: string;
}

export interface UserListItem {
  id: number;
  full_name: string;
  first_name: string;
  last_name: string;
  institutional_email: string;
  phone: string | null;
  position: string | null;
  is_active: boolean;
  deleted_at: string | null;
  created_at: string;
  department: { id: number; name: string } | null;
  hospital_process: { id: number; name: string } | null;
  roles: UserRole[];
}

export interface CreateUserPayload {
  first_name: string;
  last_name: string;
  institutional_email: string;
  password: string;
  phone?: string;
  position?: string;
  department_id?: number;
  hospital_process_id?: number | null;
  role_slugs: string[];
}

export interface UpdateUserPayload {
  first_name?: string;
  last_name?: string;
  phone?: string;
  position?: string;
  department_id?: number;
  hospital_process_id?: number | null;
  is_active?: boolean;
  role_slugs?: string[];
}

export interface UpdateProfilePayload {
  first_name: string;
  last_name: string;
  phone?: string;
  position?: string;
  department_id?: number;
}

export interface UpdatePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}
