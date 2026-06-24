import React, { useState } from 'react';
import { Bell, Sun, Moon, Search, Menu, Check, Trash2 } from 'lucide-react';
import { useFinanceStore } from '../store/useFinanceStore';

interface HeaderProps {
  onMenuOpen: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuOpen }) => {
  const user = useFinanceStore((state) => state.user);
  const theme = useFinanceStore((state) => state.theme);
  const toggleTheme = useFinanceStore((state) => state.toggleTheme);
  const notifications = useFinanceStore((state) => state.notifications);
  const markNotificationRead = useFinanceStore((state) => state.markNotificationRead);
  const clearNotifications = useFinanceStore((state) => state.clearNotifications);

  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    notifications.forEach(n => {
      if (!n.read) markNotificationRead(n.id);
    });
  };

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-950/75 backdrop-blur-md px-6 flex items-center justify-between">
      {/* Search Bar / Menu button for mobile */}
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={onMenuOpen}
          className="md:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 dark:text-slate-400 transition"
        >
          <Menu size={20} />
        </button>

        <div className="relative max-w-xs w-full hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search dashboard..."
            className="w-full bg-slate-100 dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs focus:outline-none focus:bg-white focus:border-purple-500 dark:focus:bg-slate-950 transition"
          />
        </div>
      </div>

      {/* Profile & Controls */}
      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 dark:text-slate-400 relative hover:text-purple-600 dark:hover:text-purple-400 transition"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <>
              <div 
                className="fixed inset-0 z-30" 
                onClick={() => setShowNotifications(false)}
              />
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl z-40 overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Alerts & Messages</h4>
                  <div className="flex gap-2">
                    {unreadCount > 0 && (
                      <button 
                        onClick={handleMarkAllRead}
                        className="text-[10px] text-purple-600 dark:text-purple-400 hover:underline font-semibold"
                      >
                        Read all
                      </button>
                    )}
                    <button 
                      onClick={clearNotifications}
                      className="text-slate-400 hover:text-rose-500 transition"
                      title="Clear all"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-850">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-[11px] text-slate-400">
                      No notifications yet.
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div 
                        key={notif.id} 
                        className={`p-3.5 text-left transition-colors relative ${
                          notif.read ? 'bg-transparent' : 'bg-purple-50/20 dark:bg-purple-950/10'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <p className={`text-xs font-bold ${
                            notif.type === 'warning' ? 'text-rose-400' : notif.type === 'success' ? 'text-emerald-400' : 'text-slate-800 dark:text-slate-200'
                          }`}>
                            {notif.title}
                          </p>
                          {!notif.read && (
                            <button 
                              onClick={() => markNotificationRead(notif.id)}
                              className="text-slate-400 hover:text-purple-500 transition"
                              title="Mark as read"
                            >
                              <Check size={12} />
                            </button>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">{notif.message}</p>
                        <span className="text-[9px] text-slate-400 block mt-1">{notif.date}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Greeting */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden md:block">
            <p className="text-xs text-slate-400">Welcome,</p>
            <p className="text-xs font-bold text-slate-800 dark:text-white">{user?.name}</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center font-bold text-white text-sm shadow">
            {user?.name.charAt(0)}
          </div>
        </div>
      </div>
    </header>
  );
};
