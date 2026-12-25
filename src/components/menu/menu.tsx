// components/menu/menu.tsx
import { LogIn, UserPlus, UserIcon, LogOut } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { apiFetch } from "../../api/apiFetch";
import { useUser } from "../../context/UserContext";
import { AuthModal } from '../AuthModal/AuthModal';
import { UserProfile } from '../client/UserProfile';
import { useToast } from '../../hooks/useToasts';
import { ToastContainer } from '../Toasts/Toasts';
import logo from "../../static/imgs/logo.svg"

interface User {
    email?: string;
    name?: string;
    role?: string;
    [key: string]: any;
}

export function Menu() {
    const navigate = useNavigate();
    const toast = useToast();
    const {
        user,
        setUser,
        showUserProfile,
        setShowUserProfile,
        showAuthModal,
        setShowAuthModal,
        handleAuthSuccess,
        handleUpdateUser,
        handleLogout: contextLogout
    } = useUser();

    const [currentUser, setCurrentUser] = useState<User | null | undefined>(user);

    useEffect(() => {
        setCurrentUser(user);
    }, [user]);

    const onMasterRegClick = () => {
        if(currentUser?.role === "master") {
            navigate("/master/dashboard");
        } else {
            navigate("/master/register");
        }
    };

    const onProfileClick = () => {
        if(currentUser?.role === "master") {
            navigate("/master/dashboard");
        } else {
            setShowUserProfile(true);
        }
    };

    const onSmartSearchClick = () => {
        navigate("/smart-search");
    };

    const onServiceClick = () => {
        navigate("/categories");
    };

    const handleLogout = async () => {
        await apiFetch("/logout", { method: "POST" });

        contextLogout();

        await apiFetch("/guest/session", {
            method: 'POST',
        })
            .then(res => {
                if (res.ok) {
                    setUser(res.data);
                } else {
                    console.error(res);
                }
            })
            .catch(console.error);

        navigate("/");
    };

    return (
        <>
            <header className="bg-white border-b-2  border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                            <img className="w-8 h-8 " src={logo} alt="Логотип"></img>
                            <span className="text-xl font-semibold">Okoshki</span>
                        </div>

                        <nav className="hidden md:flex items-center gap-8">
                            <button onClick={onServiceClick} className="text-gray-700 hover:text-gray-900 transition-colors cursor-pointer">
                                Услуги
                            </button>
                            <button onClick={onSmartSearchClick} className="text-gray-700 hover:text-gray-900 transition-colors cursor-pointer">
                                Умный поиск
                            </button>
                            <button onClick={onMasterRegClick} className="text-gray-700 hover:text-gray-900 transition-colors cursor-pointer">
                                Для специалистов
                            </button>
                        </nav>

                        <div className="flex items-center gap-3">
                            {currentUser?.role === "client" || currentUser?.role === "master" ? (
                                <>
                                    <button
                                        onClick={onProfileClick}
                                        className="hidden sm:flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                                    >
                                        <UserIcon size={18} />
                                        {currentUser.name || 'Профиль'}
                                    </button>
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-red-50 cursor-pointer rounded-lg transition-colors"
                                    >
                                        <LogOut size={18} />
                                        Выйти
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={() => setShowAuthModal(true)}
                                        className="hidden sm:flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 transition-colors"
                                    >
                                        <LogIn size={18} />
                                        Войти
                                    </button>
                                    <button
                                        onClick={() => setShowAuthModal(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:opacity-90 transition-opacity"
                                    >
                                        <UserPlus size={18} />
                                        Регистрация
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Модалки прямо в меню */}
            {showAuthModal && (
                <AuthModal
                    onClose={() => setShowAuthModal(false)}
                    onSuccess={handleAuthSuccess}
                    onShowToast={(message, type) => {
                        if (type === 'success') toast.success(message);
                        else toast.error(message);
                    }}
                />
            )}

            {showUserProfile && user && (
                <UserProfile
                    user={user}
                    onClose={() => setShowUserProfile(false)}
                    onUpdateUser={handleUpdateUser}
                    onShowToast={(message, type) => {
                        if (type === 'success') toast.success(message);
                        else toast.error(message);
                    }}
                />
            )}
            <ToastContainer toasts={toast.toasts} onClose={toast.removeToast} />
        </>
    );
}