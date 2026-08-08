import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Wrench,
  Search,
  Bell,
  ShoppingCart,
  User,
  ShieldAlert,
  Store,
  LogOut,
  ChevronDown,
  Sparkles,
  Menu,
  X,
  Phone,
  Settings,
  CheckCheck,
  Trash2,
  Tag,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole, AppNotification, Shop } from '../../types';
import { MockDataService } from '../../services/MockDataService';
import { subscribeToNotificationsFromFirestore, subscribeToShopsFromFirestore } from '../../services/firebase/firestore';
import { UserProfileModal } from './UserProfileModal';

interface HeaderProps {
  onOpenAuth: () => void;
  onOpenCart: () => void;
  cartCount: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAuth,
  onOpenCart,
  cartCount,
  searchQuery,
  setSearchQuery,
  activeTab,
  setActiveTab,
}) => {
  const { userProfile, currentUser, activeRole, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [ownerShops, setOwnerShops] = useState<Shop[]>([]);

  const isNotificationForCurrentUser = React.useCallback(
    (n: AppNotification): boolean => {
      if (n.userId === 'all') return true;
      if (n.userId === activeRole) return true;
      if (userProfile && (n.userId === userProfile.uid || n.userId === userProfile.role)) return true;
      // إشعارات المحل (طلبات الشراء/الصيانة) تصل لصاحب المحل عبر shopId
      if (userProfile?.role === 'owner' && n.userId) {
        if (userProfile.shopId && n.userId === userProfile.shopId) return true;
        if (ownerShops.some((s) => s.id === n.userId || s.ownerId === n.userId)) return true;
      }
      return false;
    },
    [userProfile, activeRole, ownerShops]
  );

  const applyNotifications = React.useCallback(
    (allNotifs: AppNotification[]) => {
      setNotifications(allNotifs.filter(isNotificationForCurrentUser));
    },
    [isNotificationForCurrentUser]
  );

  const refreshNotifications = () => {
    applyNotifications(MockDataService.getNotifications());
  };

  useEffect(() => {
    refreshNotifications();

    // تحديث فوري للإشعارات من Firestore (لحل مشكلة تأخر وصول الطلبات لصاحب المحل)
    const unsubNotifs = subscribeToNotificationsFromFirestore((firestoreNotifications) => {
      const list = firestoreNotifications || [];
      // مزامنة التخزين المحلي ثم التصفية حسب المستخدم الحالي
      list.forEach((n) => MockDataService.addNotification(n));
      applyNotifications(list);
    });

    // صاحب المحل يحتاج معرّف محله لمطابقة الإشعارات المرسلة إلى shopId
    let unsubShops: (() => void) | undefined;
    if (userProfile?.role === 'owner') {
      unsubShops = subscribeToShopsFromFirestore((firestoreShops) => {
        const list = firestoreShops || [];
        setOwnerShops(list);
      });
    }

    const interval = setInterval(refreshNotifications, 2500);
    return () => {
      clearInterval(interval);
      if (unsubShops) unsubShops();
      unsubNotifs();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile, activeRole, applyNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = () => {
    MockDataService.markAllNotificationsAsRead();
    refreshNotifications();
  };

  const handleClearAll = () => {
    MockDataService.clearAllNotifications();
    refreshNotifications();
  };

  const handleDeleteNotif = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    MockDataService.deleteNotification(id);
    refreshNotifications();
  };

  const handleMarkRead = (id: string) => {
    MockDataService.markNotificationAsRead(id);
    refreshNotifications();
  };

  const formatRelativeTime = (isoString: string) => {
    try {
      const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
      if (diff < 60) return 'الآن';
      if (diff < 3600) return `منذ ${Math.floor(diff / 60)} دقيقة`;
      if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} ساعة`;
      return `منذ ${Math.floor(diff / 86400)} يوم`;
    } catch {
      return 'مؤخراً';
    }
  };

  const roleLabels: Record<UserRole, { label: string; color: string; icon: React.ReactNode }> = {
    customer: { label: 'زبون', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: <User className="w-3.5 h-3.5" /> },
    owner: { label: 'صاحب محل', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: <Store className="w-3.5 h-3.5" /> },
    admin: { label: 'مالك النظام', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
    staff: { label: 'موظف', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30', icon: <User className="w-3.5 h-3.5" /> },
    tech: { label: 'فني صيانة', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30', icon: <User className="w-3.5 h-3.5" /> },
  };

  const navItems = [
    { id: 'home', label: 'الرئيسية' },
    { id: 'shops', label: 'المحلات' },
    { id: 'marketplace', label: 'المتجر الإلكتروني' },
    { id: 'maintenance', label: 'متابعة الصيانة' },
    { id: 'offers', label: 'العروض' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#090d16]/95 backdrop-blur-md border-b border-slate-800/80 text-slate-100 shadow-xl">
      {/* Main Navbar matching reference screenshot */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-3">
          {/* Header Title & Subtitle based on Role */}
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl font-extrabold text-white tracking-tight">
                {activeRole === 'admin'
                  ? 'لوحة تحكم المالك'
                  : activeRole === 'owner'
                  ? 'متجر النخبة'
                  : 'برهم برو'}
              </h1>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                {activeRole === 'admin' ? (
                  <>مرحباً، <span className="text-blue-500 font-bold">المدير</span></>
                ) : activeRole === 'owner' ? (
                  'صاحب محل'
                ) : (
                  'مرحبا بك'
                )}
              </p>
            </div>
          </div>

          {/* Left Header Icons (Notification Bell & Hamburger Menu) */}
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 bg-[#121927] hover:bg-[#182235] border border-slate-800 rounded-xl text-slate-300 hover:text-white transition-all cursor-pointer"
                title="الإشعارات"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -left-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-slate-950 shadow-md">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute left-0 mt-3 w-80 sm:w-96 bg-[#101726] border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 text-slate-200">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
                    <h4 className="font-bold text-sm text-white flex items-center gap-2">
                      <Bell className="w-4 h-4 text-blue-400" /> الإشعارات والتنبيهات
                    </h4>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[11px] text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 bg-blue-500/10 px-2 py-0.5 rounded-lg border border-blue-500/20 cursor-pointer"
                        >
                          <CheckCheck className="w-3 h-3" /> قراءة الكل
                        </button>
                      )}
                      {notifications.length > 0 && (
                        <button
                          onClick={handleClearAll}
                          className="text-[11px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1 bg-red-500/10 px-2 py-0.5 rounded-lg border border-red-500/20 cursor-pointer"
                          title="حذف كل الإشعارات"
                        >
                          <Trash2 className="w-3 h-3" /> مسح الكل
                        </button>
                      )}
                      <span className="text-[11px] text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full font-bold">
                        {notifications.length}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs max-h-80 overflow-y-auto custom-scrollbar">
                    {notifications.length === 0 ? (
                      <div className="text-center py-6 text-slate-500 font-bold text-xs">
                        لا توجد إشعارات حالياً
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => handleMarkRead(n.id)}
                          className={`p-3 rounded-xl border transition-all relative group cursor-pointer ${
                            !n.read
                              ? 'bg-slate-800/90 border-blue-500/40 shadow-sm'
                              : 'bg-slate-950/60 border-slate-800/80 text-slate-400'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {n.type === 'offer' ? (
                                <Tag className="w-4 h-4 text-emerald-400 shrink-0" />
                              ) : n.type === 'maintenance' ? (
                                <Wrench className="w-4 h-4 text-blue-400 shrink-0" />
                              ) : n.type === 'warning' ? (
                                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                              ) : (
                                <Sparkles className="w-4 h-4 text-yellow-400 shrink-0" />
                              )}
                              <span className={`font-bold ${!n.read ? 'text-slate-100' : 'text-slate-300'}`}>
                                {n.title}
                              </span>
                            </div>

                            <button
                              onClick={(e) => handleDeleteNotif(n.id, e)}
                              className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                              title="حذف الإشعار"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="text-slate-300 mt-1 text-[11px] leading-relaxed pl-4">
                            {n.message}
                          </p>

                          <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-800/50 text-[10px] text-slate-500">
                            <span>{formatRelativeTime(n.createdAt)}</span>
                            {!n.read && (
                              <span className="text-blue-400 font-bold flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span> غير مقروء
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Menu Icon / User Account Menu Toggle */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="p-2.5 bg-[#121927] hover:bg-[#182235] border border-slate-800 rounded-xl text-slate-300 hover:text-white transition-all flex items-center justify-center"
                title="القائمة"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* User Menu Dropdown */}
              {showUserMenu && (
                <div className="absolute left-0 mt-3 w-64 bg-[#101726] border border-slate-800 rounded-2xl shadow-2xl p-3 z-50 text-slate-200">
                  {userProfile ? (
                    <>
                      <div className="p-3 border-b border-slate-800 mb-2 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold overflow-hidden shrink-0">
                          {userProfile.photoURL ? (
                            <img src={userProfile.photoURL} alt={userProfile.displayName} className="w-full h-full object-cover" />
                          ) : (
                            userProfile.displayName?.charAt(0) || 'U'
                          )}
                        </div>
                        <div className="overflow-hidden">
                          <div className="font-bold text-sm text-white truncate">{userProfile.displayName}</div>
                          <div className="text-xs text-slate-400 truncate">{userProfile.email}</div>
                        </div>
                      </div>

                      <div className="space-y-1 text-xs">
                        <button
                          onClick={() => {
                            setShowProfileModal(true);
                            setShowUserMenu(false);
                          }}
                          className="w-full text-right px-3 py-2 rounded-xl hover:bg-slate-800 text-slate-200 flex items-center justify-between font-bold"
                        >
                          <span>تعديل الاسم والصورة الشخصية</span>
                          <User className="w-4 h-4 text-emerald-400" />
                        </button>

                        <button
                          onClick={() => {
                            logout();
                            setShowUserMenu(false);
                          }}
                          className="w-full text-right px-3 py-2 rounded-xl hover:bg-red-500/10 text-red-400 flex items-center justify-between border-t border-slate-800 mt-2"
                        >
                          <span>تسجيل الخروج</span>
                          <LogOut className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        onOpenAuth();
                        setShowUserMenu(false);
                      }}
                      className="w-full text-center py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-all"
                    >
                      تسجيل الدخول
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

        {/* Mobile Navigation Drawer - Hidden for customer view */}
        {mobileMenuOpen && activeRole !== 'customer' && (
          <div className="lg:hidden border-t border-slate-800 py-4 space-y-3 pb-6">
            <div className="relative mb-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن محلات، منتجات، صيانة..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pr-10 pl-4 text-sm text-slate-200 placeholder-slate-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            </div>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-right px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === item.id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      {/* User Profile Edit Modal */}
      <UserProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />
    </header>
  );
};
