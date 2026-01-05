'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Calendar } from 'lucide-react';
import { useMatches, useAllPlayers } from '@/lib/useData';
import MatchCard from './MatchCard';
import StatsView from './StatsView';
import SettingsView from './SettingsView';

interface DashboardProps {
    playerId: number;
    currentView: 'home' | 'stats' | 'settings';
    onLogout: () => void;
}

// View order for determining slide position
const viewOrder = ['home', 'stats', 'settings'] as const;

export default function Dashboard({ playerId, currentView, onLogout }: DashboardProps) {
    const { matches, loading, error, fetchMatches, setMatches } = useMatches(playerId);
    const { players, fetchAllPlayers } = useAllPlayers();
    const upcomingRef = useRef<HTMLElement>(null);

    useEffect(() => {
        fetchMatches();
        fetchAllPlayers();
    }, [fetchMatches, fetchAllPlayers]);

    const handleUpdate = async (matchId?: number, newStatus?: 'Present' | 'NotPresent' | 'Maybe') => {
        if (matchId !== undefined && newStatus !== undefined) {
            setMatches(prevMatches =>
                prevMatches.map(match => {
                    if (match.id === matchId) {
                        const updatedAttendances = match.attendances ? [...match.attendances] : [];
                        const existingIndex = updatedAttendances.findIndex(att => att.playerId === playerId);

                        if (existingIndex >= 0) {
                            updatedAttendances[existingIndex] = { ...updatedAttendances[existingIndex], status: newStatus };
                        } else {
                            updatedAttendances.push({ playerId, status: newStatus });
                        }

                        return { ...match, attendances: updatedAttendances };
                    }
                    return match;
                })
            );
        } else {
            await fetchMatches();
        }
    };

    // Split matches
    const now = new Date();
    const threshold = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    const heroMatch = matches.find(m => new Date(m.date) > threshold);
    const remainingMatches = matches.filter(m => m.id !== heroMatch?.id);
    const upcomingMatches = remainingMatches.filter(m => new Date(m.date) > threshold);
    const pastMatches = remainingMatches
        .filter(m => new Date(m.date) <= threshold)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Calculate the horizontal offset based on current view
    const viewIndex = viewOrder.indexOf(currentView);

    // Loading state
    if (loading) {
        return (
            <div className="container">
                <div className="glass-panel-heavy skeleton" style={{ height: 320, marginBottom: 'var(--space-xl)' }} />
                <div className="grid-cards">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="glass-panel skeleton" style={{ height: 200 }} />
                    ))}
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="container flex-center" style={{ minHeight: '80dvh' }}>
                <motion.div
                    className="glass-panel-heavy"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    style={{
                        padding: 'var(--space-2xl)',
                        textAlign: 'center',
                        maxWidth: 400,
                    }}
                >
                    <div style={{ fontSize: '4rem', marginBottom: 'var(--space-lg)' }}>👻</div>
                    <h2 className="text-title" style={{ marginBottom: 'var(--space-sm)' }}>
                        Connection Lost
                    </h2>
                    <p className="text-body" style={{ marginBottom: 'var(--space-lg)' }}>
                        Unable to reach the server. Check your connection.
                    </p>
                    <button className="btn btn-primary touch-target" onClick={() => fetchMatches()}>
                        Try Again
                    </button>
                </motion.div>
            </div>
        );
    }

    // Home content component (extracted to avoid inline complexity)
    const HomeContent = (
        <div className="container">
            {/* Header */}
            <div style={{ marginBottom: 20 }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                }}>
                    <Calendar size={16} style={{ color: '#0a84ff' }} />
                    <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: '#0a84ff',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                    }}>
                        Schedule
                    </span>
                </div>
                <h1 style={{
                    fontSize: '1.75rem',
                    fontWeight: 700,
                    color: 'white',
                    margin: 0,
                }}>
                    Matches
                </h1>
            </div>

            {/* Hero Section */}
            {heroMatch ? (
                <section style={{ marginBottom: 'var(--space-2xl)', position: 'relative' }}>
                    <MatchCard
                        match={heroMatch}
                        currentPlayerId={playerId}
                        allPlayers={players}
                        onUpdate={handleUpdate}
                        variant="hero"
                    />
                </section>
            ) : (
                <div
                    className="glass-panel-heavy flex-center"
                    style={{
                        minHeight: 300,
                        flexDirection: 'column',
                        textAlign: 'center',
                        padding: 'var(--space-2xl)',
                        marginBottom: 'var(--space-2xl)',
                    }}
                >
                    <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>⚽</div>
                    <h2 className="text-title">No Upcoming Matches</h2>
                    <p className="text-body">Time to schedule the next game!</p>
                </div>
            )}

            {/* Upcoming Matches */}
            {upcomingMatches.length > 0 && (
                <section ref={upcomingRef} style={{ marginBottom: 'var(--space-2xl)' }}>
                    <h2 className="text-label" style={{ marginBottom: 'var(--space-md)' }}>
                        Upcoming Matches
                    </h2>
                    <div className="grid-cards">
                        {upcomingMatches.map((match) => (
                            <div key={match.id} style={{ height: '100%', width: '100%' }}>
                                <MatchCard
                                    match={match}
                                    currentPlayerId={playerId}
                                    allPlayers={players}
                                    onUpdate={handleUpdate}
                                    variant="compact"
                                />
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Past Matches */}
            {pastMatches.length > 0 && (
                <section>
                    <h2 className="text-label" style={{ marginBottom: 'var(--space-md)' }}>
                        Past Matches
                    </h2>
                    <div className="grid-cards" style={{ opacity: 0.6 }}>
                        {pastMatches.slice(0, 4).map((match) => (
                            <div key={match.id} style={{ height: '100%', width: '100%' }}>
                                <MatchCard
                                    match={match}
                                    currentPlayerId={playerId}
                                    allPlayers={players}
                                    onUpdate={handleUpdate}
                                    variant="compact"
                                />
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );

    return (
        <div style={{
            width: '100vw',
            overflow: 'hidden',
            minHeight: '100dvh',
        }}>
            {/* Horizontal sliding container - all views pre-rendered */}
            <motion.div
                animate={{ x: `${viewIndex * -100}vw` }}
                transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 40,
                    mass: 0.8,
                }}
                style={{
                    display: 'flex',
                    width: '300vw', // 3 views side by side, each 100vw
                    willChange: 'transform',
                }}
            >
                {/* Home View */}
                <div style={{
                    width: '100vw',
                    flexShrink: 0,
                }}>
                    {HomeContent}
                </div>

                {/* Stats View */}
                <div style={{
                    width: '100vw',
                    flexShrink: 0,
                }}>
                    <StatsView matches={matches} players={players} currentPlayerId={playerId} />
                </div>

                {/* Settings View */}
                <div style={{
                    width: '100vw',
                    flexShrink: 0,
                }}>
                    <SettingsView onLogout={onLogout} />
                </div>
            </motion.div>
        </div>
    );
}


