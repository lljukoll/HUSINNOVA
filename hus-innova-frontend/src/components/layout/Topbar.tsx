import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { authService } from '@/services/auth.service';
import { queryClient } from '@/config/queryClient';
import { LogOut, Menu, Bell, CheckCheck, ExternalLink, Sun, Moon } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useNotifications, useMarkRead, useMarkAllRead } from '@/hooks/useNotifications';
import { formatDateTime } from '@/lib/utils';

interface TopbarProps {
  onMenuClick?: () => void;
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const { user, logout } = useAuthStore();
  const { isDark, toggle: toggleTheme } = useThemeStore();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: notifData } = useNotifications();
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await authService.logout();
    } catch {
      // ignore
    } finally {
      queryClient.clear();
      logout();
      navigate('/login');
    }
  };

  const handleNotificationClick = (notif: { id: string; url: string | null; read: boolean }) => {
    if (!notif.read) markRead.mutate(notif.id);
    if (notif.url) {
      setShowNotifications(false);
      navigate(notif.url);
    }
  };

  const unreadCount = notifData?.unread_count ?? 0;
  const notifications = notifData?.data ?? [];

  const typeIcon = (type: string) => {
    switch (type) {
      case 'proposal_submitted': return '📋';
      case 'proposal_status_changed': return '🔔';
      case 'invitation_responded':
      case 'invitation_responded_professional': return '👤';
      case 'project_advance_added': return '📝';
      case 'checklist_returned': return '⚠️';
      case 'checklist_resubmitted': return '🔁';
      case 'evaluation_assigned': return '🧑‍⚖️';
      case 'evaluation_completed': return '✅';
      case 'all_evaluations_completed': return '🏆';
      default: return '🔔';
    }
  };

  return (
    <header className="h-16 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))] flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="lg:hidden p-2 rounded-md hover:bg-[hsl(var(--muted))]">
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-semibold text-[hsl(var(--foreground))]">HUS INNOVA</h1>
      </div>

      <div className="flex items-center gap-2">
        {user && (
          <div className="flex items-center gap-2 mr-2">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.full_name}
                className="w-8 h-8 rounded-full object-cover border border-[hsl(var(--border))]"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[hsl(var(--primary)/0.1)] flex items-center justify-center text-xs font-semibold text-[hsl(var(--primary))]">
                {user.first_name?.[0]}{user.last_name?.[0]}
              </div>
            )}
            <span className="text-sm text-[hsl(var(--muted-foreground))] hidden sm:inline">
              {user.full_name}
            </span>
          </div>
        )}

        {/* Notification bell */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-md hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-12 w-96 bg-[hsl(var(--card))] rounded-xl shadow-lg border border-[hsl(var(--border))] z-50 overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(var(--border))]">
                <h3 className="font-semibold text-sm text-[hsl(var(--foreground))]">
                  Notificaciones {unreadCount > 0 && <span className="ml-1 text-xs text-[hsl(var(--primary))]">({unreadCount} nuevas)</span>}
                </h3>
                {unreadCount > 0 && (
                  <button
                    onClick={() => markAllRead.mutate()}
                    className="flex items-center gap-1 text-xs text-[hsl(var(--primary))] hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Marcar todas
                  </button>
                )}
              </div>

              {/* List */}
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-10 text-center">
                    <Bell className="w-8 h-8 mx-auto text-[hsl(var(--muted-foreground))] mb-2 opacity-40" />
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">Sin notificaciones</p>
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <button
                      key={notif.id}
                      onClick={() => handleNotificationClick(notif)}
                      className={`w-full text-left px-4 py-3 flex gap-3 hover:bg-[hsl(var(--muted))] transition-colors border-b border-[hsl(var(--border))] last:border-0 ${
                        !notif.read ? 'bg-blue-50/50' : ''
                      }`}
                    >
                      <span className="text-xl shrink-0 mt-0.5">{typeIcon(notif.type)}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-sm font-medium leading-tight ${!notif.read ? 'text-[hsl(var(--foreground))]' : 'text-[hsl(var(--muted-foreground))]'}`}>
                            {notif.title}
                          </p>
                          {!notif.read && <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1" />}
                        </div>
                        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5 line-clamp-2">{notif.message}</p>
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))] mt-1">{formatDateTime(notif.created_at)}</p>
                      </div>
                      {notif.url && <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-1 text-[hsl(var(--muted-foreground))]" />}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Dark mode toggle */}
        <button
          onClick={toggleTheme}
          title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          className="p-2 rounded-md hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] transition-colors"
        >
          {isDark
            ? <Sun className="w-5 h-5" />
            : <Moon className="w-5 h-5" />
          }
        </button>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex items-center gap-2 px-3 py-2 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] rounded-md hover:bg-[hsl(var(--muted))] transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Salir</span>
        </button>
      </div>
    </header>
  );
}
