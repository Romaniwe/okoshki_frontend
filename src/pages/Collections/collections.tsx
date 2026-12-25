import { useState, useEffect } from 'react';
import { Menu } from '../../components/menu/menu.tsx';
import { HeroSection } from '../../components/HeroSection/HeroSection';
import { CategoryCard } from '../../components/CategoryCard/CategoryCard';
import { BookingModal } from '../../components/BookingModal/BookingModal';
import { HowItWorks } from '../../components/HowItWorks/HowItWorks';
import { TestimonialCard } from '../../components/TestimonialCard/TestimonialCard';
import { PopularCities } from '../../components/PopularCitites/PopularCities';
import { CallToAction } from '../../components/CallToAction/CallToAction';
import { Onboarding } from '../../components/OnBoarding/OnBoarding';
import {AuthModal} from "../../components/AuthModal/AuthModal";
import { Scissors, Sparkles, Heart, Clock } from 'lucide-react';
import {useNavigate} from "react-router-dom";
import {UserProfile} from "../../components/client/UserProfile";
import {apiFetch} from "../../api/apiFetch";
import {ToastContainer} from "../../components/Toasts/Toasts";
import {useToast} from "../../hooks/useToasts";
import logo from "../../static/imgs/logo.svg"
interface User {
    id: string;
    email: string;
}

export default function collections() {
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [user, setUser] = useState<User | null>(null);
    const toast = useToast();

    const [categories, setCategories] = useState([]);
    const navigate = useNavigate();
    useEffect(() => {
        const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
        if (!hasSeenOnboarding) {
            setShowOnboarding(true);
        }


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

    const handleAdminBlock = () =>{
        navigate('/admin/dashboard');
    }

    const handleOnboardingComplete = () => {
        localStorage.setItem('hasSeenOnboarding', 'true');
        setShowOnboarding(false);
    };

    const onCategoryClick = (id) =>{
        navigate("/category/" + id);
    }
    console.log(user)


    useEffect(() => {
        apiFetch("/categories")
            .then(res => {
                if (res.ok) {
                    setCategories(res.data);
                } else {
                    console.error(res);
                }
            })
            .catch(console.error);
    }, []);


    console.log(categories);

    if (showOnboarding) {
        return <Onboarding onComplete={handleOnboardingComplete} />;
    }

    const features = [
        {
            icon: Scissors,
            title: 'Проверенные мастера',
            description: 'Все специалисты проходят тщательную проверку и имеют сертификаты'
        },
        {
            icon: Clock,
            title: 'Онлайн-запись 24/7',
            description: 'Бронируйте удобное время в любой момент через приложение'
        },
        {
            icon: Heart,
            title: 'Гарантия качества',
            description: 'Возврат средств, если результат вас не устроит'
        },
        {
            icon: Sparkles,
            title: 'Лучшие цены',
            description: 'Прямые цены от мастеров без наценок'
        }
    ];

    const testimonials = [
        {
            name: 'Анастасия Романова',
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
            rating: 5,
            text: 'Великолепная работа! Мастер не только создала потрясающую укладку, но и дала полезные советы по уходу за волосами. Обязательно вернусь снова!',
            service: 'Окрашивание и укладка',
            masterName: 'Анна Петрова'
        },
        {
            name: 'Екатерина Смирнова',
            avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
            rating: 5,
            text: 'Маникюр просто восхитительный! Мастер очень внимательная и профессиональная. Работа выполнена безупречно, держится уже 3 недели.',
            service: 'Маникюр с покрытием',
            masterName: 'Мария Соколова'
        },
        {
            name: 'Ольга Воронцова',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
            rating: 5,
            text: 'Свадебный макияж был идеален! Держался весь день, на фото получилось потрясающе. Спасибо за профессионализм!',
            service: 'Свадебный макияж',
            masterName: 'Елена Волкова'
        }
    ];

    return (
        <div className="min-h-screen bg-white">
            <Menu
                user={user}
            />

            <HeroSection />

            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-center mb-10">Популярные категории</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {categories.map((category) => (
                            <CategoryCard key={category.id} {...category} onClickCategory={() =>{onCategoryClick(category.id)}} />
                        )).slice(0,8)}
                    </div>
                </div>
            </section>


            <HowItWorks />

            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="mb-4">Отзывы наших клиентов</h2>
                        <p className="text-gray-600">Более 10 000 довольных клиентов по всей России</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {testimonials.map((testimonial, index) => (
                            <TestimonialCard key={index} {...testimonial} />
                        ))}
                    </div>
                </div>
            </section>

            {/*<PopularCities />*/}

            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-center mb-12">Почему выбирают нас</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {features.map((feature, index) => (
                            <div key={index} className="text-center">
                                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-pink-100 to-purple-100 rounded-2xl flex items-center justify-center">
                                    <feature.icon className="text-pink-600" size={32} />
                                </div>
                                <h3 className="mb-2">{feature.title}</h3>
                                <p className="text-gray-600 text-sm">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <CallToAction />

            <footer className="bg-gray-900 text-white py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <img className="w-8 h-8" src={logo} alt="Логотип"></img>
                                <span className="text-xl">Okoshki</span>
                            </div>
                            <p className="text-gray-400 text-sm">
                                Ваш путь к красоте начинается здесь
                            </p>
                        </div>

                        <div>
                            <h4 className="mb-4">Для клиентов</h4>
                            <ul className="space-y-2 text-sm text-gray-400">
                                <li><a href="#" className="hover:text-white">Найти мастера</a></li>
                                <li><a href="#" className="hover:text-white">Категории услуг</a></li>
                                <li><a href="#" className="hover:text-white">Отзывы</a></li>
                                <li>
                                    <button
                                        onClick={() => {
                                            localStorage.removeItem('hasSeenOnboarding');
                                            setShowOnboarding(true);
                                        }}
                                        className="hover:text-white text-left transition-colors"
                                    >
                                         Как это работает
                                    </button>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="mb-4">Для специалистов</h4>
                            <ul className="space-y-2 text-sm text-gray-400">
                                <li><a href="#" className="hover:text-white">Стать мастером</a></li>
                                <li><a href="#" className="hover:text-white">Тарифы</a></li>
                                <li><a href="#" className="hover:text-white">Поддержка</a></li>
                            </ul>
                        </div>

                    </div>

                    <div className="pt-8 border-t border-gray-800 text-center text-sm text-gray-400">
                        <p>© 2026 Okoshki. Все права защищены.</p>
                    </div>
                </div>
            </footer>


            <ToastContainer toasts={toast.toasts} onClose={toast.removeToast} />
        </div>
    );
}