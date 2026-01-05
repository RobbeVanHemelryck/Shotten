'use client';

import { useEffect, useState, useCallback, useRef, Suspense } from 'react';
import { AnimatePresence, motion, PanInfo } from 'framer-motion';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import PlayerSelect from '@/components/PlayerSelect';
import Dashboard from '@/components/Dashboard';
import FloatingNav from '@/components/FloatingNav';

type View = 'home' | 'stats' | 'settings';

const views: View[] = ['home', 'stats', 'settings'];

function HomeContent() {
    const [selectedPlayerId, setSelectedPlayerId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentView, setCurrentView] = useState<View>('home');
    const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('left');
    const [isDragging, setIsDragging] = useState(false);
    const previousView = useRef<View>(currentView);
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const stored = localStorage.getItem('selectedPlayerId');
        if (stored) {
            setSelectedPlayerId(parseInt(stored, 10));
        }
        
        // Check for view parameter in URL to handle navigation from version page
    // Use optional chaining to handle potential undefined searchParams during SSR
        const viewParam = searchParams?.get('view');
        if (viewParam && views.includes(viewParam as View)) {
            setCurrentView(viewParam as View);
        }
        
        setLoading(false);
    }, [searchParams]);

    const handlePlayerSelect = (id: number) => {
        localStorage.setItem('selectedPlayerId', id.toString());
        setSelectedPlayerId(id);
    };

    const handleLogout = () => {
        localStorage.removeItem('selectedPlayerId');
        setSelectedPlayerId(null);
        setCurrentView('home');
        
        // Reset URL when logging out
        router.replace(pathname, { scroll: false });
    };

    const handleNavChange = useCallback((view: View, direction?: 'left' | 'right') => {
        const currentIndex = views.indexOf(currentView);
        const newIndex = views.indexOf(view);

        // Determine direction based on index if not provided
        const actualDirection = direction ?? (newIndex > currentIndex ? 'left' : 'right');

        previousView.current = currentView;
        setSlideDirection(actualDirection);
        setCurrentView(view);

        // Update URL with view parameter
        const params = new URLSearchParams(searchParams.toString());
        if (view === 'home') {
            params.delete('view'); // Clean URL for home view
        } else {
            params.set('view', view);
        }
        
        // Use router.replace to update URL without reloading
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });

        // Scroll to top on view change
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [currentView, searchParams, router, pathname]);

    // Navigate to adjacent view based on direction
    const navigateByDirection = useCallback((direction: 'left' | 'right') => {
        const currentIndex = views.indexOf(currentView);
        if (direction === 'left' && currentIndex < views.length - 1) {
            handleNavChange(views[currentIndex + 1], 'left');
        } else if (direction === 'right' && currentIndex > 0) {
            handleNavChange(views[currentIndex - 1], 'right');
        }
    }, [currentView, handleNavChange]);

    // Handle swipe end
    const handleDragEnd = useCallback((_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        setIsDragging(false);
        const threshold = 50;
        const velocity = info.velocity.x;
        const offset = info.offset.x;

        // Use velocity for quick swipes, offset for slow drags
        if (velocity < -500 || offset < -threshold) {
            navigateByDirection('left');
        } else if (velocity > 500 || offset > threshold) {
            navigateByDirection('right');
        }
    }, [navigateByDirection]);

    // Scroll to top on initial load
    useEffect(() => {
        window.scrollTo({ top: 0 });
    }, [selectedPlayerId]);

    // Loading state
    if (loading) {
        return (
            <div className="flex-center" style={{ minHeight: '100dvh' }}>
                <div className="spinner" />
            </div>
        );
    }

    // Animation variants for iOS-style horizontal slide
    const slideVariants = {
        enter: (direction: 'left' | 'right') => ({
            x: direction === 'left' ? '100%' : '-100%',
            opacity: 0,
            scale: 0.95,
        }),
        center: {
            x: 0,
            opacity: 1,
            scale: 1,
        },
        exit: (direction: 'left' | 'right') => ({
            x: direction === 'left' ? '-100%' : '100%',
            opacity: 0,
            scale: 1,
        }),
    };

    return (
        <main style={{ overflow: 'hidden' }}>
            <AnimatePresence initial={false} mode="popLayout">
                {!selectedPlayerId ? (
                    <motion.div
                        key="player-select"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
                        transition={{ duration: 0.35 }}
                    >
                        <PlayerSelect onSelect={handlePlayerSelect} />
                    </motion.div>
                ) : (
                    <motion.div
                        key={currentView}
                        custom={slideDirection}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                            type: 'spring',
                            stiffness: 450,
                            damping: 40,
                            mass: 0.8,
                        }}
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.1}
                        onDragStart={() => setIsDragging(true)}
                        onDragEnd={handleDragEnd}
                        style={{
                            touchAction: 'pan-y pinch-zoom',
                            cursor: isDragging ? 'grabbing' : undefined,
                            width: '100%',
                        }}
                    >
                        <Dashboard
                            playerId={selectedPlayerId}
                            currentView={currentView}
                            onLogout={handleLogout}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Navigation */}
            {selectedPlayerId && (
                <FloatingNav
                    currentView={currentView}
                    onNavigate={(view) => handleNavChange(view)}
                />
            )}
        </main>
    );
}

export default function Home() {
    return (
        <Suspense fallback={(
            <div className="flex-center" style={{ minHeight: '100dvh' }}>
                <div className="spinner" />
            </div>
        )}>
            <HomeContent />
        </Suspense>
    );
}


