'use client';

import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { event as gaEvent } from '@/lib/gtag';

const favorites = [
    {
        title: "Basque Cheesecake",
        video: "/videos/basque-cheesecake.mp4",
        poster: "/videos/basque-cheesecake.jpg",
    },
    {
        title: "Tiramisu",
        video: "/videos/tiramisu.mp4",
        poster: "/videos/tiramisu.jpg",
    },
    {
        title: "OG Brown Butter Chocolate Chunk Cookie",
        video: "/videos/brown-butter-cookie.mp4",
        poster: "/videos/brown-butter-cookie.jpg",
    },
    {
        title: "Crunchy Bite-Sized Chocolate Chip Cookies",
        video: "/videos/crunchy-cookies.mp4",
        poster: "/videos/crunchy-cookies.jpg",
    },
    {
        title: "Levain Bakery Style Cookie",
        video: "/videos/levain-cookie.mp4",
        poster: "/videos/levain-cookie.jpg",
    }
];

function VideoItem({ item, index }: { item: typeof favorites[0], index: number }) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isInView, setIsInView] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsInView(true);
                    observer.unobserve(entry.target);
                }
            },
            { threshold: 0.1 }
        );

        if (videoRef.current) {
            observer.observe(videoRef.current);
        }

        return () => {
            if (videoRef.current) {
                observer.unobserve(videoRef.current);
            }
        };
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            className={`group relative overflow-hidden rounded-2xl bg-amber-50 shadow-xl shadow-amber-900/5 ${index >= 3 ? 'lg:col-span-1.5' : ''
                }`}
        >
            <div className="aspect-[9/16] md:aspect-square relative overflow-hidden">
                <video
                    ref={videoRef}
                    src={isInView ? item.video : undefined}
                    poster={item.poster}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500" />

                <div className="absolute bottom-0 left-0 right-0 p-8 transform transition-transform duration-500">
                    <h3 className="text-white text-xl md:text-2xl font-headline font-bold leading-tight">
                        {item.title}
                    </h3>
                    <div className="h-0.5 w-0 group-hover:w-full bg-amber-400 transition-all duration-500 mt-2" />
                </div>
            </div>
        </motion.div>
    );
}

export default function FavoritesVideoSection() {
    const sectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    gaEvent('view_promotion', {
                        promotion_id: 'favorites_video_section',
                        promotion_name: 'Most Favorites Menu',
                        creative_slot: 'below_fold',
                    });
                    observer.unobserve(el);
                }
            },
            { threshold: 0.3 }
        );
        observer.observe(el);
        return () => observer.unobserve(el);
    }, []);

    return (
        <section ref={sectionRef} className="py-20 px-6 bg-white overflow-hidden">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <span className="text-amber-600 font-bold tracking-[0.2em] uppercase text-xs mb-3 block">
                        Our Highlights
                    </span>
                    <h2 className="text-4xl md:text-5xl font-headline font-bold text-amber-950">
                        Most Favorites Menu
                    </h2>
                    <div className="h-1 w-20 bg-amber-600 mx-auto mt-6 rounded-full" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {favorites.map((item, index) => (
                        <VideoItem key={index} item={item} index={index} />
                    ))}
                </div>
            </div>
        </section>
    );
}
