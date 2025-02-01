export interface Notification {
  id: number;
  title: string;
  category: string;
  notificationTime: number;
  message: string;
  sessionId?: string;
  markAsRead: boolean;
}
