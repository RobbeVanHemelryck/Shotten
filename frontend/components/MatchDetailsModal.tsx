'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import MatchCard from './MatchCard';

interface MatchDetailsModalProps {
    match: any | null;
    currentPlayerId: number;
    allPlayers: any[];
    onClose: () => void;
    onUpdate: () => void;
}

export default function MatchDetailsModal({ match, currentPlayerId, allPlayers, onClose, onUpdate }: MatchDetailsModalProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!mounted) return null;

    return createPortal(
        <AnimatePresence>
            {match && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar rounded-3xl"
                    >
                        <button
                            onClick={onClose}
                            className="absolute z-50 top-4 right-4 w-10 h-10 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/40 transition-all border border-white/10"
                        >
                            <X size={20} />
                        </button>

                        <MatchCard
                            match={match}
                            currentPlayerId={currentPlayerId}
                            allPlayers={allPlayers}
                            onUpdate={onUpdate}
                            variant="hero"
                        />
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    );
}
