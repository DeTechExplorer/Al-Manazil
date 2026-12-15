import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Send, Search, MessageSquare, Building, User,
    CheckCheck, Check, Menu
} from 'lucide-react';
import '../css/Landlord/Messages.css';
import api from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext';
import { loginRedirect } from '../api/session.js';
import TenantSidebar from './TenantJSX/TenantSidebar.jsx';
import LandlordSidebar from './LandlordJSX/LandlordSidebar.jsx';

export default function Messages() {
    const navigate = useNavigate();
    const { user, isAuthenticated, isLoading: authLoading } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoadingConvos, setIsLoadingConvos] = useState(true);
    const [isLoadingMessages, setIsLoadingMessages] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const messagesEndRef = useRef(null);
    const pollRef = useRef(null);

    const isLandlord = user?.role === 'landlord';

    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) {
            navigate(loginRedirect(isLandlord ? 'landlord' : 'tenant'));
            return;
        }
        fetchConversations();
    }, [isAuthenticated, authLoading]);

    useEffect(() => {
        if (selectedConversation) {
            fetchMessages(selectedConversation.other_user_id);
            pollRef.current = setInterval(() => {
                fetchMessages(selectedConversation.other_user_id, true);
            }, 5000);
        }
        return () => clearInterval(pollRef.current);
    }, [selectedConversation]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);


    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const userId = params.get('userId');
        if (!userId) return;

        const existing = conversations.find(c => String(c.other_user_id) === userId);
        if (existing) {
            setSelectedConversation(existing);
        } else {
            api.get(`/landlords/${userId}/public-profile`)
                .then(res => {
                    const name = res.data?.profile?.name || 'New Conversation';
                    setSelectedConversation({
                        other_user_id: parseInt(userId),
                        contact_name: name,
                        unread_count: 0,
                        last_message: null
                    });
                })
                .catch(() => {
                    setSelectedConversation({
                        other_user_id: parseInt(userId),
                        contact_name: 'New Conversation',
                        unread_count: 0,
                        last_message: null
                    });
                });
        }
    }, [window.location.search, conversations]);


    const fetchConversations = async () => {
        setIsLoadingConvos(true);
        try {
            const res = await api.get('/messages/conversations');
            if (res.data.success) setConversations(res.data.conversations);
        } catch (err) {
            console.error('fetchConversations error:', err);
        } finally {
            setIsLoadingConvos(false);
        }
    };

    const fetchMessages = async (userId, silent = false) => {
        if (!silent) setIsLoadingMessages(true);
        try {
            const res = await api.get(`/messages/${userId}`);
            if (res.data.success) {
                setMessages(prev => {
                    if (JSON.stringify(prev) === JSON.stringify(res.data.messages)) return prev;
                    return res.data.messages;
                });
                if (!silent) {
                    setConversations(prev => prev.map(c =>
                        c.lease_id === userId ? { ...c, unread_count: '0' } : c
                    ));
                }
            }
        } catch (err) {
            console.error('fetchMessages error:', err);
        } finally {
            if (!silent) setIsLoadingMessages(false);
        }
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !selectedConversation || isSending) return;
        setIsSending(true);
        const optimistic = {
            message_id: Date.now(),
            content: newMessage.trim(),
            sender_id: user?.user_id,
            created_at: new Date().toISOString(),
            is_read: false,
            optimistic: true
        };
        setMessages(prev => [...prev, optimistic]);
        setNewMessage('');
        try {
            const res = await api.post(`/messages/${selectedConversation.other_user_id}`, {
                content: newMessage.trim()
            });
            if (res.data.success) {
                setMessages(prev => prev.map(m =>
                    m.optimistic ? res.data.message : m
                ));
                fetchConversations();
            }
        } catch (err) {
            console.error('sendMessage error:', err);
            setMessages(prev => prev.filter(m => !m.optimistic));
        } finally {
            setIsSending(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const formatTime = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const now = new Date();
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return date.toLocaleTimeString('en-AE', { hour: '2-digit', minute: '2-digit' });
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return date.toLocaleDateString('en-AE', { weekday: 'short' });
        return date.toLocaleDateString('en-AE', { day: 'numeric', month: 'short' });
    };

    const filteredConversations = conversations.filter(c =>
        !searchQuery ||
        c.contact_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.property_title?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const totalUnread = conversations.reduce((sum, c) => sum + parseInt(c.unread_count || 0), 0);

    return (
        <div className="msg-page">
            {isLandlord
                ? <LandlordSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
                : <TenantSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            }

            <main className="msg-main">
                <div className="msg-layout">


                    <div className={`msg-sidebar ${selectedConversation ? 'msg-sidebar--hidden-mobile' : ''}`}>
                        <div className="msg-sidebar__header">
                            <div className="msg-sidebar__title-row">
                                <button className="msg-menu-btn" onClick={() => setSidebarOpen(true)}>
                                    <Menu size={22} />
                                </button>
                                <h1 className="msg-sidebar__title">
                                    Messages
                                    {totalUnread > 0 && (
                                        <span className="msg-sidebar__badge">{totalUnread}</span>
                                    )}
                                </h1>
                            </div>
                            <div className="msg-sidebar__search">
                                <Search size={16} />
                                <input
                                    type="text"
                                    placeholder="Search conversations..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="msg-sidebar__list">
                            {isLoadingConvos ? (
                                <div className="msg-loading">Loading conversations...</div>
                            ) : filteredConversations.length === 0 ? (
                                <div className="msg-empty-convos">
                                    <MessageSquare size={40} />
                                    <p>No active conversations</p>
                                    <span>{isLandlord
                                        ? 'Tenants who contact you or apply for your properties will appear here'
                                        : 'Use "Message Landlord" on a property to start a conversation'}</span>
                                </div>
                            ) : (
                                filteredConversations.map(convo => (
                                    <div
                                        key={convo.other_user_id}
                                        className={`msg-convo ${selectedConversation?.other_user_id === convo.other_user_id ? 'msg-convo--active' : ''}`}
                                        onClick={() => setSelectedConversation(convo)}
                                    >
                                        <div className="msg-convo__avatar">
                                            {isLandlord ? <User size={20} /> : <Building size={20} />}
                                        </div>
                                        <div className="msg-convo__info">
                                            <div className="msg-convo__top">
                                                <span className="msg-convo__name">{convo.contact_name}</span>
                                                <span className="msg-convo__time">{formatTime(convo.last_message_at)}</span>
                                            </div>
                                            <div className="msg-convo__bottom">
                                                <span className="msg-convo__preview">
                                                    {convo.last_message || convo.property_title}
                                                </span>
                                                {parseInt(convo.unread_count) > 0 && (
                                                    <span className="msg-convo__unread">{convo.unread_count}</span>
                                                )}
                                            </div>
                                            <span className="msg-convo__property">
                                                <Building size={11} /> {convo.property_title}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>



                    <div className={`msg-chat ${!selectedConversation ? 'msg-chat--empty' : ''}`}>
                        {!selectedConversation ? (
                            <div className="msg-chat__placeholder">
                                <div className="msg-chat__placeholder-icon">
                                    <MessageSquare size={48} />
                                </div>
                                <h3>Select a conversation</h3>
                                <p>Choose a conversation on the left</p>
                            </div>
                        ) : (
                            <>
                                <div className="msg-chat__header">
                                    <button
                                        className="msg-chat__back"
                                        onClick={() => setSelectedConversation(null)}
                                    >
                                        ←
                                    </button>
                                    <div className="msg-chat__header-avatar">
                                        {isLandlord ? <User size={20} /> : <Building size={20} />}
                                    </div>
                                    <div className="msg-chat__header-info">
                                        <span className="msg-chat__header-name">{selectedConversation.contact_name}</span>
                                        <span className="msg-chat__header-sub">
                                            <Building size={12} /> {selectedConversation.property_title}
                                        </span>
                                    </div>
                                </div>

                                <div className="msg-chat__messages">
                                    {isLoadingMessages ? (
                                        <div className="msg-loading">Loading messages...</div>
                                    ) : messages.length === 0 ? (
                                        <div className="msg-chat__no-messages">
                                            <MessageSquare size={32} />
                                            <p>No messages yet. Say hello!</p>
                                        </div>
                                    ) : (
                                        <>
                                            {messages.map((msg, idx) => {
                                                const isMine =Number(msg.sender_id) === Number(user?.user_id);
                                                const prevMsg = messages[idx - 1];
                                                const showDate = !prevMsg ||
                                                    new Date(msg.created_at).toDateString() !== new Date(prevMsg.created_at).toDateString();

                                                return (
                                                    <React.Fragment key={msg.message_id}>
                                                        {showDate && (
                                                            <div className="msg-date-divider">
                                                                {new Date(msg.created_at).toLocaleDateString('en-AE', {
                                                                    weekday: 'long', day: 'numeric', month: 'long'
                                                                })}
                                                            </div>
                                                        )}
                                                        <div className={`msg-bubble-wrap ${isMine ? 'msg-bubble-wrap--mine' : ''}`}>
                                                            <div className={`msg-bubble ${isMine ? 'msg-bubble--mine' : 'msg-bubble--theirs'} ${msg.optimistic ? 'msg-bubble--sending' : ''}`}>
                                                                <p>{msg.content}</p>
                                                                <div className="msg-bubble__meta">
                                                                    <span>{formatTime(msg.created_at)}</span>
                                                                    {isMine && (
                                                                        msg.optimistic
                                                                            ? <Check size={12} />
                                                                            : <CheckCheck size={12} className={msg.is_read ? 'msg-read' : ''} />
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </React.Fragment>
                                                );
                                            })}
                                            <div ref={messagesEndRef} />
                                        </>
                                    )}
                                </div>

                                <div className="msg-chat__input-area">
                                    <textarea
                                        className="msg-chat__input"
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        rows={1}
                                    />
                                    <button
                                        className="msg-chat__send"
                                        onClick={handleSendMessage}
                                        disabled={!newMessage.trim() || isSending}
                                    >
                                        <Send size={18} />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}