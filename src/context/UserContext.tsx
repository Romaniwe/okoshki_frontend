// contexts/UserContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiFetch } from '../api/apiFetch';

interface User {
    id: string;
    email: string;
    name?: string;
    role?: string;
    [key: string]: any;
}

interface UserContextType {
    user: User | null;
    setUser: (user: User | null) => void;
    showUserProfile: boolean;
    setShowUserProfile: (show: boolean) => void;
    showAuthModal: boolean;
    setShowAuthModal: (show: boolean) => void;
    handleAuthSuccess: (userData: User) => void;
    handleLogout: () => void;
    handleUpdateUser: (userData: User) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [showUserProfile, setShowUserProfile] = useState(false);
    const [showAuthModal, setShowAuthModal] = useState(false);

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        } else {
            apiFetch("/guest/session", {
                method: 'POST',
            })
                .then(res => {
                    if (res.ok) {
                        const guest = res.data;
                        setUser(guest);
                    } else {
                        console.error(res);
                    }
                })
                .catch(console.error);
        }
    }, []);

    const handleAuthSuccess = (userData: User) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        setShowAuthModal(false); // Закрываем модалку после успешной авторизации
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    const handleUpdateUser = (userData: User) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    return (
        <UserContext.Provider value={{
            user,
            setUser,
            showUserProfile,
            setShowUserProfile,
            showAuthModal,
            setShowAuthModal,
            handleAuthSuccess,
            handleLogout,
            handleUpdateUser,
        }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};