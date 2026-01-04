'use client';

import { motion } from 'framer-motion';
import { Home, BarChart2, Settings } from 'lucide-react';

type View = 'home' | 'stats' | 'settings';

interface FloatingNavProps {
    currentView: View;
    onNavigate: (view: View) => void;
}

const navItems: { id: View; icon: React.ReactNode; label: string }[] = [
    { id: 'home', icon: <Home size={22} />, label: 'Home' },
    { id: 'stats', icon: <BarChart2 size={22} />, label: 'Stats' },
    { id: 'settings', icon: <Settings size={22} />, label: 'Settings' },
];

export default function FloatingNav({ currentView, onNavigate }: FloatingNavProps) {
    return (
        <div
            style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                paddingBottom: 'max(24px, env(safe-area-inset-bottom, 24px))',
                zIndex: 9999,
                pointerEvents: 'none',
            }}
        >
            <motion.nav
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 30,
                    delay: 0.3
                }}
                style={{
                    pointerEvents: 'auto',
                }}
            >
                <div
                    style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: 8,
                        background: 'rgba(255, 255, 255, 0.03)',
                        backdropFilter: 'blur(30px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(30px) saturate(180%)',
                        borderRadius: 9999,
                        border: '0.5px solid rgba(255, 255, 255, 0.12)',
                        boxShadow: `
                            0 8px 32px rgba(0, 0, 0, 0.2),
                            inset 0 0.5px 0 rgba(255, 255, 255, 0.08)
                        `,
                    }}
                >
                    {navItems.map((item) => {
                        const isActive = currentView === item.id;

                        return (
                            <motion.button
                                key={item.id}
                                onClick={() => onNavigate(item.id)}
                                whileTap={{ scale: 0.85 }}
                                aria-label={item.label}
                                style={{
                                    position: 'relative',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    width: 52,
                                    height: 52,
                                    border: 'none',
                                    borderRadius: 9999,
                                    background: 'transparent',
                                    cursor: 'pointer',
                                    zIndex: 1,
                                }}
                            >
                                {/* Animated background pill with layoutId */}
                                {isActive && (
                                    <motion.div
                                        layoutId="nav-pill-bg"
                                        transition={{
                                            type: 'spring',
                                            stiffness: 500,
                                            damping: 35,
                                            mass: 1,
                                        }}
                                        style={{
                                            position: 'absolute',
                                            inset: 0,
                                            borderRadius: 9999,
                                            background: `linear-gradient(
                                                180deg,
                                                rgba(255, 255, 255, 0.16) 0%,
                                                rgba(255, 255, 255, 0.08) 100%
                                            )`,
                                            border: '0.5px solid rgba(255, 255, 255, 0.15)',
                                            boxShadow: `
                                                0 0 20px rgba(255, 255, 255, 0.1),
                                                inset 0 1px 0 rgba(255, 255, 255, 0.2)
                                            `,
                                        }}
                                    />
                                )}

                                <motion.div
                                    animate={{
                                        scale: isActive ? 1.05 : 0.9,
                                        color: isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.35)',
                                    }}
                                    transition={{
                                        type: 'spring',
                                        stiffness: 500,
                                        damping: 30
                                    }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        zIndex: 2,
                                    }}
                                >
                                    {item.icon}
                                </motion.div>
                            </motion.button>
                        );
                    })}
                </div>
            </motion.nav>
        </div>
    );
}
