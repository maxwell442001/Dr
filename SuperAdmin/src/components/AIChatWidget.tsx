/**
 * AI Chat Widget — Floating chat panel for AI assistant
 * Connects to OpenRouter via ai-client.ts with Supabase data context
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { sendAIMessage, AIMessage } from '@/lib/ai-client';
import { buildClinicContext } from '@/lib/ai-context';

interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

const QUICK_ACTIONS = [
    { label: '📊 ملخص اليوم', prompt: 'أعطني ملخص سريع عن نشاط اليوم: عدد الجلسات، المصابين النشطين، وأي تنبيهات مهمة' },
    { label: '💰 تقرير مالي', prompt: 'أعطني ملخص الوضع المالي الحالي: الإيرادات المحصلة والمستحقات المعلقة' },
    { label: '⚠️ التنبيهات', prompt: 'هل هناك أي تنبيهات أو حالات تحتاج انتباه فوري؟' },
    { label: '📈 أداء الأسبوع', prompt: 'أعطني تحليل لأداء المركز هذا الأسبوع مقارنة بالمعتاد' },
];

const AIChatWidget: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [context, setContext] = useState<string>('');
    const [contextLoaded, setContextLoaded] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Load context when widget opens
    useEffect(() => {
        if (isOpen && !contextLoaded) {
            buildClinicContext().then(ctx => {
                setContext(ctx);
                setContextLoaded(true);
            });
        }
    }, [isOpen, contextLoaded]);

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Focus input when opened
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 300);
        }
    }, [isOpen]);

    const handleSend = useCallback(async (messageText?: string) => {
        const text = messageText || input.trim();
        if (!text || isLoading) return;

        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: text,
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        // Build AI message history
        const aiMessages: AIMessage[] = messages.concat(userMessage).map(m => ({
            role: m.role,
            content: m.content,
        }));

        // Refresh context if stale (older than 2 minutes)
        let currentContext = context;
        if (!contextLoaded) {
            currentContext = await buildClinicContext();
            setContext(currentContext);
            setContextLoaded(true);
        }

        const response = await sendAIMessage(aiMessages, currentContext);

        const assistantMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: response.error || response.content,
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, assistantMessage]);
        setIsLoading(false);
    }, [input, isLoading, messages, context, contextLoaded]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <>
            {/* Floating Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    style={{
                        position: 'fixed', bottom: 24, left: 24, zIndex: 9999,
                        width: 60, height: 60, borderRadius: '50%',
                        background: 'linear-gradient(135deg, #5D8B37, #3D6B1F)',
                        border: '2px solid rgba(255,255,255,0.2)',
                        boxShadow: '0 8px 32px rgba(93,139,55,0.4), 0 0 20px rgba(93,139,55,0.2)',
                        color: '#FFFFFF', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.3s ease',
                        animation: 'pulse-glow 2s ease-in-out infinite',
                    }}
                    title="المساعد الذكي"
                >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        <circle cx="12" cy="10" r="1" fill="currentColor" />
                        <circle cx="8" cy="10" r="1" fill="currentColor" />
                        <circle cx="16" cy="10" r="1" fill="currentColor" />
                    </svg>
                </button>
            )}

            {/* Chat Panel */}
            {isOpen && (
                <div
                    style={{
                        position: 'fixed', bottom: 24, left: 24, zIndex: 9999,
                        width: 420, height: 600, maxHeight: 'calc(100vh - 48px)',
                        borderRadius: 20, overflow: 'hidden',
                        background: '#0B1426',
                        border: '1px solid rgba(93,139,55,0.3)',
                        boxShadow: '0 24px 80px rgba(0,0,0,0.6), 0 0 40px rgba(93,139,55,0.1)',
                        display: 'flex', flexDirection: 'column',
                        fontFamily: "'Tajawal', sans-serif",
                        direction: 'rtl',
                        animation: 'slideUp 0.3s ease',
                    }}
                >
                    {/* Header */}
                    <div style={{
                        padding: '16px 20px',
                        background: 'linear-gradient(135deg, #1B3158, #142442)',
                        borderBottom: '1px solid rgba(93,139,55,0.3)',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{
                                width: 38, height: 38, borderRadius: '50%',
                                background: 'linear-gradient(135deg, #5D8B37, #3D6B1F)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 1 1-8 0V6a4 4 0 0 1 4-4z" />
                                    <path d="M6 10v2a6 6 0 0 0 12 0v-2" />
                                    <line x1="12" y1="18" x2="12" y2="22" />
                                    <line x1="8" y1="22" x2="16" y2="22" />
                                </svg>
                            </div>
                            <div>
                                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#FFFFFF', margin: 0, fontFamily: "'Cairo', sans-serif" }}>
                                    مساعد تأهيل
                                </h3>
                                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', margin: 0 }}>
                                    {contextLoaded ? '✅ متصل بالبيانات' : '⏳ جاري تحميل البيانات...'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            style={{
                                width: 32, height: 32, borderRadius: 8,
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                color: 'rgba(255,255,255,0.5)', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'all 0.2s',
                            }}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div style={{
                        flex: 1, overflowY: 'auto', padding: '16px 16px 8px',
                        display: 'flex', flexDirection: 'column', gap: 12,
                    }}>
                        {/* Welcome message */}
                        {messages.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                <div style={{
                                    width: 60, height: 60, borderRadius: '50%', margin: '0 auto 16px',
                                    background: 'rgba(93,139,55,0.15)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    <span style={{ fontSize: 28 }}>🤖</span>
                                </div>
                                <h4 style={{ fontSize: 16, fontWeight: 700, color: '#FFFFFF', margin: '0 0 8px', fontFamily: "'Cairo', sans-serif" }}>
                                    مرحباً! أنا مساعد تأهيل
                                </h4>
                                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', margin: '0 0 20px', lineHeight: 1.6 }}>
                                    يمكنني مساعدتك في تحليل بيانات المركز، الإجابة على أسئلتك، وتقديم تقارير سريعة
                                </p>

                                {/* Quick Actions */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                    {QUICK_ACTIONS.map((action, i) => (
                                        <button
                                            key={i}
                                            onClick={() => handleSend(action.prompt)}
                                            style={{
                                                padding: '10px 12px', borderRadius: 12,
                                                background: 'rgba(255,255,255,0.03)',
                                                border: '1px solid rgba(255,255,255,0.08)',
                                                color: '#FFFFFF', fontSize: 12, fontWeight: 600,
                                                cursor: 'pointer', textAlign: 'right',
                                                fontFamily: "'Tajawal', sans-serif",
                                                transition: 'all 0.2s',
                                            }}
                                        >
                                            {action.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Chat Messages */}
                        {messages.map(msg => (
                            <div
                                key={msg.id}
                                style={{
                                    display: 'flex',
                                    justifyContent: msg.role === 'user' ? 'flex-start' : 'flex-end',
                                }}
                            >
                                <div style={{
                                    maxWidth: '85%',
                                    padding: '12px 16px',
                                    borderRadius: msg.role === 'user'
                                        ? '16px 16px 4px 16px'
                                        : '16px 16px 16px 4px',
                                    background: msg.role === 'user'
                                        ? '#5D8B37'
                                        : '#1B3158',
                                    border: msg.role === 'user'
                                        ? 'none'
                                        : '1px solid rgba(255,255,255,0.08)',
                                    color: '#FFFFFF',
                                    fontSize: 13,
                                    lineHeight: 1.7,
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word',
                                }}>
                                    {msg.content}
                                    <div style={{
                                        fontSize: 10, color: 'rgba(255,255,255,0.35)',
                                        marginTop: 6, textAlign: msg.role === 'user' ? 'left' : 'right',
                                    }}>
                                        {msg.timestamp.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Loading indicator */}
                        {isLoading && (
                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <div style={{
                                    padding: '14px 20px', borderRadius: '16px 16px 16px 4px',
                                    background: '#1B3158', border: '1px solid rgba(255,255,255,0.08)',
                                }}>
                                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                        {[0, 1, 2].map(i => (
                                            <div
                                                key={i}
                                                style={{
                                                    width: 8, height: 8, borderRadius: '50%',
                                                    background: '#5D8B37',
                                                    animation: `typingDot 1.4s ${i * 0.2}s ease-in-out infinite`,
                                                }}
                                            />
                                        ))}
                                        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginRight: 8 }}>
                                            يفكر...
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div style={{
                        padding: '12px 16px 16px',
                        borderTop: '1px solid rgba(255,255,255,0.06)',
                        background: '#0F1B30',
                    }}>
                        <div style={{
                            display: 'flex', gap: 8, alignItems: 'center',
                        }}>
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="اكتب سؤالك هنا..."
                                disabled={isLoading}
                                style={{
                                    flex: 1, height: 44, padding: '0 16px',
                                    borderRadius: 12,
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    color: '#FFFFFF', fontSize: 14,
                                    fontFamily: "'Tajawal', sans-serif",
                                    outline: 'none',
                                    direction: 'rtl',
                                }}
                            />
                            <button
                                onClick={() => handleSend()}
                                disabled={isLoading || !input.trim()}
                                style={{
                                    width: 44, height: 44, borderRadius: 12,
                                    background: input.trim() ? '#5D8B37' : 'rgba(255,255,255,0.05)',
                                    border: 'none',
                                    color: '#FFFFFF', cursor: input.trim() ? 'pointer' : 'default',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    transition: 'all 0.2s',
                                    opacity: input.trim() ? 1 : 0.4,
                                }}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'rotate(180deg)' }}>
                                    <line x1="22" y1="2" x2="11" y2="13" />
                                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                                </svg>
                            </button>
                        </div>
                        <p style={{
                            fontSize: 10, color: 'rgba(255,255,255,0.25)',
                            textAlign: 'center', margin: '8px 0 0', fontFamily: "'Tajawal', sans-serif",
                        }}>
                            مساعد تأهيل — مدعوم بالذكاء الاصطناعي | البيانات من Supabase
                        </p>
                    </div>
                </div>
            )}

            {/* Animations */}
            <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 8px 32px rgba(93,139,55,0.4), 0 0 20px rgba(93,139,55,0.2); }
          50% { box-shadow: 0 8px 32px rgba(93,139,55,0.6), 0 0 40px rgba(93,139,55,0.3); }
        }
        @keyframes typingDot {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
        </>
    );
};

export default AIChatWidget;
