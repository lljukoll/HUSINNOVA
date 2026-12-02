import api from '@/lib/axios';

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  url: string | null;
  read: boolean;
  created_at: string;
}

export interface NotificationsResponse {
  data: AppNotification[];
  unread_count: number;
}

export const notificationService = {
  list() {
    return api.get<NotificationsResponse>('/v1/notifications').then(r => r.data);
  },
  markRead(id: string) {
    return api.patch(`/v1/notifications/${id}/read`);
  },
  markAllRead() {
    return api.patch('/v1/notifications/read-all');
  },
};
