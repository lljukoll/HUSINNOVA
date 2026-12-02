import api from '@/lib/axios';
import type {
  UserListItem, UserRole,
  CreateUserPayload, UpdateUserPayload,
  UpdateProfilePayload, UpdatePasswordPayload,
} from '@/types/user.types';

const userService = {
  list: async (search?: string): Promise<{ data: UserListItem[]; total: number }> => {
    const { data } = await api.get('/v1/users', { params: { search, per_page: 100 } });
    return data;
  },

  create: async (payload: CreateUserPayload): Promise<{ message: string; data: UserListItem }> => {
    const { data } = await api.post('/v1/users', payload);
    return data;
  },

  update: async (id: number, payload: UpdateUserPayload): Promise<{ message: string; data: UserListItem }> => {
    const { data } = await api.put(`/v1/users/${id}`, payload);
    return data;
  },

  getRoles: async (): Promise<UserRole[]> => {
    const { data } = await api.get('/v1/users/roles');
    return data.data;
  },

  getProcesses: async (): Promise<{ id: number; name: string }[]> => {
    const { data } = await api.get('/v1/users/processes');
    return data.data;
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<{ message: string; user: any }> => {
    const { data } = await api.put('/v1/profile', payload);
    return data;
  },

  updatePassword: async (payload: UpdatePasswordPayload): Promise<{ message: string }> => {
    const { data } = await api.put('/v1/profile/password', payload);
    return data;
  },

  uploadAvatar: async (file: File): Promise<{ message: string; user: any }> => {
    const form = new FormData();
    form.append('avatar', file);
    const { data } = await api.post('/v1/profile/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  deleteAvatar: async (): Promise<{ message: string; user: any }> => {
    const { data } = await api.delete('/v1/profile/avatar');
    return data;
  },
};

export default userService;
