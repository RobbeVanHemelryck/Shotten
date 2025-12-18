'use client';

import { useEffect, useState, useRef } from 'react';
import { fetchMatches, fetchPlayers } from '@/lib/api';
import MatchCard from './MatchCard';
import Link from 'next/link';
import MatchDetailsModal from './MatchDetailsModal';
import PlayerManagement from './PlayerManagement';
import { Settings, LogOut, BarChart2, ChevronsDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MatchListProps {
    playerId: number;
    onLogout: () => void;
}

export default function MatchList({ playerId, onLogout }: MatchListProps) {
    const [matches, setMatches] = useState<any[]>([]);
    const [players, setPlayers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [isManagementOpen, setIsManagementOpen] = useState(false);
    const [showAllUpcoming, setShowAllUpcoming] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [selectedMatch, setSelectedMatch] = useState<any | null>(null);
    const upcomingRef = useRef<HTMLElement>(null);

    const loadData = async () => {
        try {
            setError(false);
            const [matchesData, playersData] = await Promise.all([
                fetchMatches(playerId),
                fetchPlayers()
            ]);

            // Sort by Date
            matchesData.sort((a: any, b: any) => {
                const dateA = new Date(a.date);
                const dateB = new Date(b.date);
                return dateA.getTime() - dateB.getTime();
            });

            setMatches(matchesData);
            setPlayers(playersData);
            setLoading(false);
        } catch (e) {
            console.error(e);
            setError(true);
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [playerId]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[50vh]">
            <span className="loader"></span>
        </div>
    );

    // Funny error state for offline/API failure
    if (error) return (
        <div className="max-w-7xl mx-auto p-4">
            <div className="glass p-8 rounded-3xl text-center min-h-[60vh] flex flex-col items-center justify-center">
                <div className="text-8xl mb-6 animate-bounce">👻</div>
                <h2 className="text-2xl font-bold text-white mb-2">Professional Ghost Mode</h2>
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-6">Activated</p>
                <p className="text-gray-400 mb-2">Geen internet verbinding gevonden...</p>
                <div className="bg-warning/10 border border-warning/20 rounded-xl px-4 py-3 my-4">
                    <p className="text-warning text-sm">Ben je de WiFi aan het ghosten? 👀</p>
                    <p className="text-warning/60 text-xs mt-1">Dat is -100 Shotten punten!</p>
                </div>
                <button
                    onClick={() => { setLoading(true); loadData(); }}
                    className="mt-6 px-6 py-3 bg-gradient-to-r from-primary to-accent text-black font-bold rounded-xl hover:scale-105 transition-transform"
                >
                    🔄 Probeer Opnieuw
                </button>
                <div className="mt-8 pt-6 border-t border-white/10">
                    <p className="text-xs text-gray-600 uppercase tracking-wider">Je offline score</p>
                    <p className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-danger to-warning">-∞</p>
                </div>
            </div>
        </div>
    );

    // Logic to find Hero Match (First future match)
    const now = new Date();
    const threshold = new Date(now.getTime() - 2 * 60 * 60 * 1000); // 2 hours ago

    // Find the first match that is after the threshold (Hero Match)
    const heroMatch = matches.find(m => new Date(m.date) > threshold);

    // Remaining matches logic
    const remainingMatches = matches.filter(m => m.id !== heroMatch?.id);

    // Split into upcoming and past
    const upcomingMatches = remainingMatches.filter(m => new Date(m.date) > threshold);
    const pastMatches = remainingMatches.filter(m => new Date(m.date) <= threshold);
    // Sort past matches descending (newest first)
    pastMatches.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const scrollToUpcoming = () => {
        upcomingRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="max-w-7xl mx-auto p-2 md:p-4 pb-24">
            {/* Header */}
            <header className="flex justify-between items-center mb-8 sticky top-4 z-40 bg-black/50 backdrop-blur-xl p-4 rounded-2xl border border-white/5 shadow-2xl">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-bold text-white text-xl shadow-lg shadow-primary/20 float-subtle">
                        S
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-white leading-none">Shotten</h1>
                        <span className="text-xs text-gray-400 font-medium tracking-wide">TEAM TRACKER</span>
                    </div>
                </div>

                <div className="flex gap-2">
                    <Link
                        href="/stats"
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all border border-transparent hover:border-white/10"
                        title="Statistics"
                    >
                        <BarChart2 size={18} />
                    </Link>
                    <button
                        onClick={() => setIsManagementOpen(true)}
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all border border-transparent hover:border-white/10"
                        title="Manage Players"
                    >
                        <Settings size={18} />
                    </button>
                    <button
                        onClick={onLogout}
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 hover:bg-danger/10 text-gray-400 hover:text-danger conversion-all border border-transparent hover:border-danger/20"
                        title="Sign Out"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </header>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="space-y-0"
            >
                {/* Hero Section - Scrollable on mobile, full height on desktop */}
                {heroMatch ? (
                    <section className="min-h-[calc(100dvh-180px)] md:min-h-[calc(100dvh-200px)] mb-28 md:mb-20 relative p-1">
                        <MatchCard
                            match={heroMatch}
                            currentPlayerId={playerId}
                            allPlayers={players}
                            onUpdate={loadData}
                            variant="hero"
                            onClick={() => setSelectedMatch(heroMatch)}
                        />
                        <button
                            onClick={scrollToUpcoming}
                            className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-white/50 hover:text-white transition-colors animate-bounce p-2 z-10"
                            aria-label="Scroll to upcoming matches"
                        >
                            <ChevronsDown size={28} />
                        </button>
                    </section>
                ) : (
                    <div className="glass p-10 rounded-3xl text-center min-h-[calc(100dvh-120px)] flex flex-col justify-center">
                        <h2 className="text-2xl font-bold text-white mb-2">No upcoming matches</h2>
                        <p className="text-gray-400">Time to rest or schedule a new season!</p>
                    </div>
                )}

                {/* Upcoming Matches Grid (Always Visible) */}
                {upcomingMatches.length > 0 && (
                    <section ref={upcomingRef} className="scroll-mt-4 md:scroll-mt-6">
                        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2 px-2">Upcoming Matches</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {upcomingMatches.map((match, i) => (
                                <motion.div
                                    key={match.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <MatchCard
                                        match={match}
                                        currentPlayerId={playerId}
                                        allPlayers={players}
                                        onUpdate={loadData}
                                        variant="standard"
                                        onClick={() => setSelectedMatch(match)}
                                    />
                                </motion.div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Past Matches (Toggle) */}
                {pastMatches.length > 0 && (
                    <section>
                        <div className="flex items-center justify-between mb-6 px-2 border-t border-white/5 pt-8">
                            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Match History</h2>
                            <button
                                onClick={() => setShowHistory(!showHistory)}
                                className="text-xs font-medium text-primary hover:text-primary-glow transition-colors uppercase tracking-wider"
                            >
                                {showHistory ? 'Hide' : 'Show History'}
                            </button>
                        </div>

                        <AnimatePresence>
                            {showHistory && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-4 opacity-75 grayscale hover:grayscale-0 transition-all duration-500">
                                        {pastMatches.map((match, i) => (
                                            <motion.div
                                                key={match.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                            >
                                                <MatchCard
                                                    match={match}
                                                    currentPlayerId={playerId}
                                                    allPlayers={players}
                                                    onUpdate={loadData}
                                                    variant="standard"
                                                    onClick={() => setSelectedMatch(match)}
                                                />
                                            </motion.div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </section>
                )}
            </motion.div>

            <PlayerManagement
                isOpen={isManagementOpen}
                onClose={() => {
                    setIsManagementOpen(false);
                    loadData();
                }}
            />

            <MatchDetailsModal
                match={selectedMatch}
                currentPlayerId={playerId}
                allPlayers={players}
                onClose={() => setSelectedMatch(null)}
                onUpdate={async () => {
                    // Reload all data
                    try {
                        const [matchesData, playersData] = await Promise.all([
                            fetchMatches(playerId),
                            fetchPlayers()
                        ]);

                        // Sort by Date
                        matchesData.sort((a: any, b: any) => {
                            const dateA = new Date(a.date);
                            const dateB = new Date(b.date);
                            return dateA.getTime() - dateB.getTime();
                        });

                        setMatches(matchesData);
                        setPlayers(playersData);

                        // Update selectedMatch with the new data from the refreshed matches list
                        if (selectedMatch) {
                            const updatedMatch = matchesData.find((m: any) => m.id === selectedMatch.id);
                            if (updatedMatch) {
                                setSelectedMatch(updatedMatch);
                            }
                        }
                    } catch (e) {
                        console.error(e);
                    }
                }}
            />
        </div>
    );
}

