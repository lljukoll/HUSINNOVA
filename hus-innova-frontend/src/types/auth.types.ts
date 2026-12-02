export interface User {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  institutional_email: string;
  phone: string | null;
  department_id: number | null;
  position: string | null;
  avatar_path: string | null;
  avatar_url: string | null;
  is_active: boolean;
  data_policy_accepted_at: string | null;
  roles: Role[];
  created_at: string;
  updated_at: string;
}

export interface Role {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface LoginCredentials {
  institutional_email: string;
  password: string;
}

export interface RegisterPayload {
  first_name: string;
  last_name: string;
  institutional_email: string;
  password: string;
  password_confirmation: string;
  phone?: string;
  position?: string;
  department_id?: number;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}
