import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import userService from '@/services/user.service';
import type { CreateUserPayload, UpdateUserPayload, UpdateProfilePayload, UpdatePasswordPayload } from '@/types/user.types';
import { useAuthStore } from '@/stores/authStore';

const STALE = { staleTime: 1000 * 60 };

export const useUsers = (search?: string) =>
  useQuery({
    queryKey: ['users', search],
    queryFn: () => userService.list(search),
    ...STALE,
  });

export const useUserRoles = () =>
  useQuery({
    queryKey: ['users', 'roles'],
    queryFn: userService.getRoles,
    ...STALE,
  });

export const useUserProcesses = () =>
  useQuery({
    queryKey: ['users', 'processes'],
    queryFn: userService.getProcesses,
    ...STALE,
  });

export const useCreateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateUserPayload) => userService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
};

export const useUpdateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateUserPayload }) =>
      userService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
};

export const useUpdateProfile = () => {
  const { setUser } = useAuthStore();
  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => userService.updateProfile(payload),
    onSuccess: (res) => {
      if (res.user) setUser(res.user);
    },
  });
};

export const useUpdatePassword = () =>
  useMutation({
    mutationFn: (payload: UpdatePasswordPayload) => userService.updatePassword(payload),
  });

export const useUploadAvatar = () => {
  const { setUser } = useAuthStore();
  return useMutation({
    mutationFn: (file: File) => userService.uploadAvatar(file),
    onSuccess: (res) => {
      if (res.user) setUser(res.user);
    },
  });
};

export const useDeleteAvatar = () => {
  const { setUser } = useAuthStore();
  return useMutation({
    mutationFn: () => userService.deleteAvatar(),
    onSuccess: (res) => {
      if (res.user) setUser(res.user);
    },
  });
};
