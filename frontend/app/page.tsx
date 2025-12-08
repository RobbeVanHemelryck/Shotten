'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import PlayerSelect from '@/components/PlayerSelect';
import MatchList from '@/components/MatchList';

export default function Home() {
  const [selectedPlayerId, setSelectedPlayerId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for persistent login
    const stored = localStorage.getItem('selectedPlayerId');
    if (stored) {
      setSelectedPlayerId(parseInt(stored));
    }
    setLoading(false);
  }, []);

  const handlePlayerSelect = (id: number) => {
    localStorage.setItem('selectedPlayerId', id.toString());
    setSelectedPlayerId(id);
  };

  const handleLogout = () => {
    localStorage.removeItem('selectedPlayerId');
    setSelectedPlayerId(null);
  };

  if (loading) return null;

  return (
    <main className="min-h-screen relative overflow-hidden">
      <AnimatePresence mode='wait'>
        {!selectedPlayerId ? (
          <motion.div
            key="selector"
            exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            transition={{ duration: 0.5 }}
          >
            <PlayerSelect onSelect={handlePlayerSelect} />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, filter: 'blur(20px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.8 }}
          >
            <MatchList playerId={selectedPlayerId} onLogout={handleLogout} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
