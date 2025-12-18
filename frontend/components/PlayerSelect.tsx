'use client';

import { useEffect, useState, useMemo } from 'react';
import { fetchPlayers } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronRight, User } from 'lucide-react';

interface Player {
    id: number;
    name: string;
}

export default function PlayerSelect({ onSelect }: { onSelect: (id: number) => void }) {
    const [players, setPlayers] = useState<Player[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedId, setSelectedId] = useState<number | null>(null);

    useEffect(() => {
        fetchPlayers().then(data => {
            data.sort((a: Player, b: Player) => a.name.localeCompare(b.name));
            setPlayers(data);
            setLoading(false);
        });
    }, []);

    const filteredPlayers = useMemo(() => {
        return players.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    }, [players, search]);

    const handleSelect = (id: number) => {
        setSelectedId(id);
        // Add a small delay for the selection animation before triggering the callback
        setTimeout(() => onSelect(id), 600);
    };

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 relative z-10">
            <div className="w-full max-w-md">
                {/* Skeleton Header */}
                <div className="text-center mb-10">
                    <div className="skeleton h-6 w-32 mx-auto mb-4 rounded-full"></div>
                    <div className="skeleton h-10 w-64 mx-auto mb-2"></div>
                    <div className="skeleton h-5 w-48 mx-auto"></div>
                </div>

                {/* Skeleton Search */}
                <div className="glass rounded-2xl p-2 mb-6">
                    <div className="skeleton h-12 w-full"></div>
                </div>

                {/* Skeleton Player Cards */}
                <div className="space-y-2">
                    {[...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center gap-4"
                            style={{ animationDelay: `${i * 0.1}s` }}
                        >
                            <div className="skeleton w-10 h-10 rounded-full"></div>
                            <div className="skeleton h-5 flex-1"></div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 relative z-10">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-full max-w-md"
            >
                <div className="text-center mb-10">
                    <span className="inline-block px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium tracking-wider uppercase text-gray-400 mb-4 backdrop-blur-md">
                        Welcome Back
                    </span>
                    <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent mb-2">
                        Profile Selection
                    </h1>
                    <p className="text-gray-400 text-lg">Select your profile to sync.</p>
                </div>

                <div className="glass rounded-2xl p-2 mb-6 shadow-2xl relative overflow-hidden group">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-white transition-colors">
                        <Search size={20} />
                    </div>
                    <input
                        type="text"
                        placeholder="Search players..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-transparent border-none text-white p-4 pl-12 placeholder-gray-600 focus:ring-0 text-lg outline-none"
                    />
                </div>

                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    <AnimatePresence>
                        {filteredPlayers.map((player, i) => (
                            <motion.button
                                key={player.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ delay: i * 0.03 }}
                                onClick={() => handleSelect(player.id)}
                                disabled={selectedId !== null}
                                className={`
                                    w-full flex items-center justify-between p-4 rounded-xl border transition-all duration-300 group
                                    ${selectedId === player.id
                                        ? 'bg-primary border-primary shadow-[0_0_30px_rgba(139,92,246,0.5)] scale-[1.02] z-20'
                                        : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10 hover:scale-[1.01]'
                                    }
                                    ${selectedId !== null && selectedId !== player.id ? 'opacity-40 blur-[1px]' : 'opacity-100'}
                                `}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`
                                        w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-colors
                                        ${selectedId === player.id ? 'bg-white text-primary' : 'bg-gradient-to-br from-gray-800 to-black text-gray-300 group-hover:from-gray-700'}
                                    `}>
                                        {player.name.charAt(0)}
                                    </div>
                                    <span className={`text-lg font-medium transition-colors ${selectedId === player.id ? 'text-white' : 'text-gray-200'}`}>
                                        {player.name}
                                    </span>
                                </div>

                                {selectedId === player.id ? (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="bg-white text-primary rounded-full p-1"
                                    >
                                        <ChevronRight size={20} />
                                    </motion.div>
                                ) : (
                                    <User size={18} className="text-gray-600 group-hover:text-gray-400 transition-colors" />
                                )}
                            </motion.button>
                        ))}
                    </AnimatePresence>

                    {filteredPlayers.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            No players found.
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
