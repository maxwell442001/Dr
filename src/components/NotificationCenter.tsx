import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCircle2, AlertCircle, Info, X, ExternalLink } from 'lucide-react';
import { useNotifications, Notification } from '@/hooks/use-notifications';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';

interface NotificationCenterProps {
    isOpen: boolean;
    onClose: () => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ isOpen, onClose }) => {
    const { notifications, unreadCount, isLoading, markAsRead, markAllAsRead } = useNotifications();
    const navigate = useNavigate();
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const handleNotificationClick = (n: Notification) => {
        markAsRead(n.id);
        if (n.path) {
            navigate(n.path);
            onClose();
        }
    };

    const getIcon = (severity: string) => {
        switch (severity) {
            case 'danger': return <AlertCircle className="w-5 h-5 text-red-500" />;
            case 'warning': return <AlertCircle className="w-5 h-5 text-amber-500" />;
            case 'success': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
            default: return <Info className="w-5 h-5 text-blue-500" />;
        }
    };

    return (
        <div
            ref={dropdownRef}
            style={{
                position: 'absolute',
                top: '60px',
                left: '32px',
                width: '380px',
                maxHeight: '500px',
                background: '#FFFFFF',
                borderRadius: '16px',
                boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                border: '1px solid #E5E7EB',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                animation: 'fadeInScale 0.2s ease-out'
            }}
        >
            <style>{`
        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(0.95) translateY(-10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>

            {/* Header */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#F9FAFB' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827', fontFamily: 'Cairo' }}>الاشعارات</h3>
                    {unreadCount > 0 && (
                        <span style={{ background: '#EF4444', color: '#FFF', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: '99px' }}>
                            {unreadCount} جديد
                        </span>
                    )}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    {unreadCount > 0 && (
                        <button
                            onClick={markAllAsRead}
                            style={{ fontSize: 12, color: '#4B5563', padding: '4px 8px', borderRadius: '6px', border: '1px solid #E5E7EB', background: '#FFF' }}
                        >
                            قراءة الكل
                        </button>
                    )}
                    <button onClick={onClose} style={{ color: '#9CA3AF' }}>
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* List */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
                {isLoading ? (
                    <div style={{ padding: '40px 0', textAlign: 'center', color: '#9CA3AF' }}>جاري التحميل...</div>
                ) : notifications.length === 0 ? (
                    <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                        <div style={{ width: 48, height: 48, background: '#F3F4F6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                            <Bell className="w-6 h-6 text-gray-400" />
                        </div>
                        <p style={{ color: '#6B7280', fontSize: 13 }}>لا توجد إشعارات حالياً</p>
                    </div>
                ) : (
                    notifications.map((n) => (
                        <div
                            key={n.id}
                            onClick={() => handleNotificationClick(n)}
                            style={{
                                padding: '16px 20px',
                                borderBottom: '1px solid #F9FAFB',
                                cursor: 'pointer',
                                background: n.isRead ? 'transparent' : '#F0F9FF',
                                transition: 'background 0.2s',
                                display: 'flex',
                                gap: 16,
                                position: 'relative'
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = n.isRead ? '#F9FAFB' : '#E0F2FE'}
                            onMouseLeave={e => e.currentTarget.style.background = n.isRead ? 'transparent' : '#F0F9FF'}
                        >
                            {!n.isRead && (
                                <div style={{ position: 'absolute', right: 0, top: '50%', width: 4, height: 24, transform: 'translateY(-50%)', background: '#3B82F6', borderRadius: '0 4px 4px 0' }} />
                            )}

                            <div style={{
                                width: 40, height: 40, borderRadius: '12px',
                                background: '#F3F4F6', display: 'flex',
                                alignItems: 'center', justifyContent: 'center', flexShrink: 0
                            }}>
                                {getIcon(n.severity)}
                            </div>

                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 2 }}>
                                    <h4 style={{ fontSize: 13, fontWeight: 700, color: '#111827', fontFamily: 'Tajawal' }}>{n.title}</h4>
                                    <span style={{ fontSize: 10, color: '#9CA3AF' }}>
                                        {formatDistanceToNow(new Date(n.timestamp), { addSuffix: true, locale: ar })}
                                    </span>
                                </div>
                                <p style={{ fontSize: 12, color: '#4B5563', lineHeight: 1.5, marginBottom: 8 }}>{n.message}</p>
                                {n.path && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#2563EB', fontSize: 11, fontWeight: 700 }}>
                                        عرض التفاصيل <ExternalLink className="w-3 h-3" />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>


        </div>
    );
};

export default NotificationCenter;
