import { useEffect, useState } from 'react';
import { X, Star, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from "../../api/apiFetch";

interface ApiReview {
    appointment_id: string;
    client_id: string;
    comment: string;
    created_at: string;
    id: string;
    master_id: string;
    rating: number;
}

interface Review {
    id: string;
    userName: string;
    userAvatar?: string;
    rating: number;
    date: string;
    comment: string;
    service: string;
    helpful: number;
    images?: string[];
}

interface ReviewsModalProps {
    master: any;
    onClose: () => void;
    onSubmitReview?: (review: {
        rating: number;
        comment: string;
        service: string;
    }) => void;
}

export function ReviewsModal({
                                 master,
                                 onClose,
                                 onSubmitReview,
                             }: ReviewsModalProps) {
    const [activeTab, setActiveTab] = useState<'view' | 'write'>('view');
    const [rating, setRating] = useState(0);
    const [hoveredRating, setHoveredRating] = useState(0);
    const [comment, setComment] = useState('');
    const [selectedService, setSelectedService] = useState('');
    const [services, setServices] = useState<Record<string, string>>({});
    const user = JSON.parse(localStorage.getItem('user'));

    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!master?.id) return;
        const fetchServices = async () => {
            try {
                setLoading(true);
                const response = await apiFetch(`/appointments/my`);

                if (!response.ok) {
                    console.error('Error retrieving appointments.');
                    return;
                }

                const appointments = response.data;
                console.log(appointments, master.id);

                const appointments_data = appointments.filter(
                    (appointment: any) => appointment.master_id === master.id && appointment.status === "completed"
                );

                console.log(appointments_data);

                const services_map = appointments_data.reduce((map: any, appointment: any) => {
                    if (appointment.service_title) {
                        map[appointment.service_title] = appointment.id;
                    }
                    return map;
                }, {});
                setServices(services_map);
            } catch (error) {
                console.error('Ошибка при получении услуг:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchServices();
    }, [master?.id]);

    useEffect(() => {
        if (!master?.id) return;

        const fetchReviews = async () => {
            try {
                setLoading(true);
                const response = await apiFetch(
                    `/reviews/master/${master.id}?limit=20&offset=0`
                );
                if (!response.ok) {
                    throw new Error('Ошибка загрузки отзывов');
                }
                const reviewsData = response.data;
                console.log(reviewsData);

                const mappedReviews: Review[] = await Promise.all(
                    reviewsData.map(async (review: any) => {
                        try {
                            const clientResponse = await apiFetch(
                                `/clients/user/${user.id}`
                            );
                            console.log(user);

                            let client = null;
                            if (clientResponse.ok) {
                                client = clientResponse.data?.data;
                            }

                            return {
                                id: review.id,
                                userName: client
                                    ? `${client.first_name} ${client.last_name}`
                                    : 'Клиент',
                                userAvatar: client?.avatar_url,
                                rating: review.rating,
                                date: review.created_at,
                                comment: review.comment,
                                service: 'Услуга',
                                helpful: 0,
                            };
                        } catch (err) {
                            console.error('Ошибка загрузки клиента:', review.client_id, err);
                            return {
                                id: review.id,
                                userName: 'Клиент',
                                rating: review.rating,
                                date: review.created_at,
                                comment: review.comment,
                                service: 'Услуга',
                                helpful: 0,
                            };
                        }
                    })
                );
                setReviews(mappedReviews);
            } catch (error) {
                console.error('Ошибка при получении отзывов:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchReviews();
    }, [master?.id]);


    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault();

        const payload = {
            appointment_id : selectedService,
            comment : comment,
            rating : rating,
        }
        const url = "/reviews";
        const result = await apiFetch(url, {
            method: "POST",
            body: JSON.stringify(payload),
        })

        if (!result.ok) {
            console.error(result.status)
        }





        setRating(0);
        setComment('');
        setSelectedService('');
        setActiveTab('view');
    };

    const ratingDistribution = [5, 4, 3, 2, 1].map((r) => ({
        rating: r,
        count: reviews.filter((rev) => rev.rating === r).length,
        percentage:
            reviews.length > 0
                ? (reviews.filter((rev) => rev.rating === r).length /
                    reviews.length) *
                100
                : 0,
    }));

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
            >
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <img
                                src={master.avatar_url}
                                alt={`${master.first_name} ${master.last_name}`}
                                className="w-12 h-12 rounded-full object-cover"
                            />

                            <div>
                                <h2 className="mb-0">
                                    Отзывы о {master.first_name} {master.last_name}
                                </h2>

                                <div className="flex items-center gap-2 text-sm">
                                    <div className="flex items-center gap-1">
                                        <Star size={16} className="text-yellow-500 fill-yellow-500" />
                                        <span>{master.rating}</span>
                                    </div>

                                    <span className="text-gray-500">·</span>

                                    <span className="text-gray-600">
                                        {master.review_count} отзывов
                                    </span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                <div className="border-b border-gray-200">
                    <div className="flex">
                        <button
                            onClick={() => setActiveTab('view')}
                            className={`flex-1 px-6 py-3 transition-colors relative ${
                                activeTab === 'view'
                                    ? 'text-pink-600'
                                    : 'text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            Все отзывы
                            {activeTab === 'view' && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-pink-600"></div>
                            )}
                        </button>

                        <button
                            onClick={() => setActiveTab('write')}
                            className={`flex-1 px-6 py-3 transition-colors relative ${
                                activeTab === 'write'
                                    ? 'text-pink-600'
                                    : 'text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            Оставить отзыв
                            {activeTab === 'write' && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-pink-600"></div>
                            )}
                        </button>
                    </div>
                </div>

                <div className="overflow-y-auto max-h-[calc(90vh-140px)] p-6">
                    <AnimatePresence mode="wait">
                        {activeTab === 'view' ? (
                            <motion.div
                                key="view"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                            >
                                <div className="mb-6 bg-gray-50 rounded-xl p-6">
                                    <h3 className="mb-4">Распределение оценок</h3>

                                    <div className="space-y-2">
                                        {ratingDistribution.map(({ rating, count, percentage }) => (
                                            <div key={rating} className="flex items-center gap-3">
                                                <div className="flex items-center gap-1 w-16">
                                                    <span className="text-sm">{rating}</span>
                                                    <Star size={14} className="text-yellow-500 fill-yellow-500" />
                                                </div>

                                                <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                                                    <div
                                                        className="bg-gradient-to-r from-pink-500 to-purple-600 h-full rounded-full"
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>

                                                <span className="text-sm text-gray-600 w-8 text-right">{count}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {loading ? (
                                    <div className="text-center py-10 text-gray-500">Загрузка отзывов...</div>
                                ) : (
                                    <div className="space-y-4">
                                        {reviews.length === 0 ? (
                                            <div className="text-center py-10 text-gray-500">Пока нет отзывов</div>
                                        ) : (
                                            reviews.map((review) => (
                                                <div key={review.id} className="bg-white border border-gray-200 rounded-xl p-4">
                                                    <div className="flex items-start justify-between mb-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center text-white">
                                                                {review.userName[0]}
                                                            </div>

                                                            <div>
                                                                <h4 className="mb-0.5">{review.userName}</h4>
                                                                <p className="text-xs text-gray-500">{review.service}</p>
                                                            </div>
                                                        </div>

                                                        <div className="text-right">
                                                            <div className="flex items-center gap-0.5 mb-1">
                                                                {[...Array(5)].map((_, i) => (
                                                                    <Star
                                                                        key={i}
                                                                        size={14}
                                                                        className={
                                                                            i < review.rating
                                                                                ? 'text-yellow-500 fill-yellow-500'
                                                                                : 'text-gray-300'
                                                                        }
                                                                    />
                                                                ))}
                                                            </div>

                                                            <p className="text-xs text-gray-500">
                                                                {new Date(review.date).toLocaleDateString('ru-RU', {
                                                                    day: 'numeric',
                                                                    month: 'long',
                                                                })}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <p className="text-gray-700">{review.comment}</p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </motion.div>
                        ) : (
                            <motion.form
                                key="write"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="space-y-6"
                                onSubmit={handleSubmit}
                            >
                                <div>
                                    <label className="block text-sm mb-3">Ваша оценка</label>

                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onMouseEnter={() => setHoveredRating(star)}
                                                onMouseLeave={() => setHoveredRating(0)}
                                                onClick={() => setRating(star)}
                                                className="transition-transform hover:scale-110"
                                            >
                                                <Star
                                                    size={40}
                                                    className={
                                                        star <= (hoveredRating || rating)
                                                            ? 'text-yellow-500 fill-yellow-500'
                                                            : 'text-gray-300'
                                                    }
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm mb-2">Услуга</label>

                                    <select
                                        value={selectedService}
                                        onChange={(e) => setSelectedService(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                                    >
                                        <option value="">Выберите услугу</option>

                                        {Object.entries(services).map(([serviceTitle, serviceId]) => (
                                            <option key={serviceId} value={serviceId}>
                                                {serviceTitle}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm mb-2">Ваш отзыв</label>

                                    <textarea
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        placeholder="Расскажите о своем опыте работы с мастером..."
                                        rows={6}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                                    />

                                    <p className="text-xs text-gray-500 mt-1">Минимум 10 символов</p>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('view')}
                                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        Отмена
                                    </button>

                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                                    >
                                        <Send size={18} />
                                        Опубликовать отзыв
                                    </button>
                                </div>
                            </motion.form>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}