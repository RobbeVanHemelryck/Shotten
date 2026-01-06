'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserCircle, ChevronRight } from 'lucide-react';
import type { ScraperTeam, ScraperPlayer } from '@/lib/useData';

interface TeamDetailModalProps {
    team: ScraperTeam;
    players: ScraperPlayer[];
    onClose: () => void;
}

export default function TeamDetailModal({ team, players, onClose }: TeamDetailModalProps) {
    const [showImage, setShowImage] = useState(false);

    return (
        <AnimatePresence>
            <div style={{
                position: 'fixed',
                inset: 0,
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
                padding: 20,
            }}>
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(0,0,0,0.85)',
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)',
                        pointerEvents: 'auto'
                    }}
                />

                {/* Modal */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    transition={{ type: 'spring', damping: 30, stiffness: 400 }}
                    style={{
                        position: 'relative',
                        width: '100%',
                        maxWidth: 600,
                        maxHeight: 'calc(100dvh - 100px)',
                        display: 'flex',
                        flexDirection: 'column',
                        pointerEvents: 'auto',
                        background: 'rgba(25, 25, 30, 0.98)',
                        backdropFilter: 'blur(60px)',
                        WebkitBackdropFilter: 'blur(60px)',
                        borderRadius: 24,
                        border: '0.5px solid rgba(255, 255, 255, 0.12)',
                        boxShadow: '0 24px 80px rgba(0, 0, 0, 0.8)',
                        overflow: 'hidden',
                    }}
                >
                    {/* Header */}
                    <div style={{ padding: 16, display: 'flex', justifyContent: 'flex-end', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                        <button onClick={onClose} style={{
                            background: 'rgba(255,255,255,0.1)', border: 'none',
                            borderRadius: '50%', width: 30, height: 30,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'white', cursor: 'pointer'
                        }}>
                            <X size={18} />
                        </button>
                    </div>

                    <div style={{ padding: 20, overflowY: 'auto', paddingBottom: 40 }}>
                        {/* Team Header with Image */}
                        <div style={{ display: 'flex', gap: 16, marginBottom: 20, alignItems: 'center' }}>
                            {team.imageBase64 ? (
                                <img
                                    src={team.imageBase64}
                                    alt={team.name}
                                    onClick={() => setShowImage(true)}
                                    style={{
                                        width: 80, height: 80,
                                        borderRadius: 16,
                                        objectFit: 'cover',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        cursor: 'zoom-in'
                                    }}
                                />
                            ) : (
                                <div style={{
                                    width: 80, height: 80,
                                    borderRadius: 16,
                                    background: 'linear-gradient(135deg, #5e5ce6, #0a84ff)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '2rem', fontWeight: 700, color: 'white'
                                }}>
                                    {team.name.charAt(0)}
                                </div>
                            )}
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'white' }}>
                                    {team.name}
                                </div>
                                {team.leagueName && (
                                    <div style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>
                                        {team.leagueName}
                                    </div>
                                )}
                                {team.colors && (
                                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>
                                        🎨 {team.colors}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Stats Grid */}
                        {team.rank !== undefined && (
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(4, 1fr)',
                                gap: 1,
                                background: 'rgba(255,255,255,0.1)',
                                borderRadius: 12,
                                overflow: 'hidden',
                                marginBottom: 20
                            }}>
                                <div style={{ background: 'rgba(35,35,40,0.8)', padding: 12, textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffd60a' }}>#{team.rank}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>RANK</div>
                                </div>
                                <div style={{ background: 'rgba(35,35,40,0.8)', padding: 12, textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'white' }}>{team.points || 0}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>PTS</div>
                                </div>
                                <div style={{ background: 'rgba(35,35,40,0.8)', padding: 12, textAlign: 'center' }}>
                                    <div style={{ fontSize: '1rem', fontWeight: 600, color: 'white' }}>
                                        <span style={{ color: '#30d158' }}>{team.wins || 0}</span>
                                        <span style={{ color: 'rgba(255,255,255,0.3)' }}>/</span>
                                        <span style={{ color: '#ffd60a' }}>{team.draws || 0}</span>
                                        <span style={{ color: 'rgba(255,255,255,0.3)' }}>/</span>
                                        <span style={{ color: '#ff453a' }}>{team.losses || 0}</span>
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>W/D/L</div>
                                </div>
                                <div style={{ background: 'rgba(35,35,40,0.8)', padding: 12, textAlign: 'center' }}>
                                    <div style={{ fontSize: '1rem', fontWeight: 600, color: (team.goalDifference || 0) >= 0 ? '#30d158' : '#ff453a' }}>
                                        {(team.goalDifference || 0) >= 0 ? '+' : ''}{team.goalDifference || 0}
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>GD</div>
                                </div>
                            </div>
                        )}

                        {/* Manager & Description */}
                        {(team.manager || team.description) && (
                            <div style={{
                                padding: 16,
                                background: 'rgba(255,255,255,0.05)',
                                borderRadius: 12,
                                marginBottom: 20
                            }}>
                                {team.manager && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: team.description ? 12 : 0 }}>
                                        <UserCircle size={16} style={{ color: 'rgba(255,255,255,0.4)' }} />
                                        <span style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)' }}>
                                            Manager: <strong>{team.manager}</strong>
                                        </span>
                                    </div>
                                )}
                                {team.description && (
                                    <div style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', fontStyle: 'italic', lineHeight: 1.5 }}>
                                        "{team.description}"
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Players */}
                        {players.length > 0 ? (
                            <div style={{ marginBottom: 20 }}>
                                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'rgba(255,255,255,0.4)', marginBottom: 12, textTransform: 'uppercase' }}>
                                    Top Scorers
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {players.map((player, i) => (
                                        <div key={player.externalId} style={{
                                            display: 'flex', alignItems: 'center', gap: 12,
                                            padding: '8px 12px',
                                            background: i < 3 ? 'rgba(255,214,10,0.1)' : 'rgba(255,255,255,0.03)',
                                            borderRadius: 10,
                                        }}>
                                            <div style={{
                                                width: 28, height: 28, borderRadius: '50%',
                                                background: i < 3 ? '#ffd60a' : 'rgba(255,255,255,0.1)',
                                                color: i < 3 ? 'black' : 'white',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontSize: '0.8rem', fontWeight: 700, flexShrink: 0
                                            }}>
                                                {player.number || i + 1}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 500 }}>
                                                    {player.name}
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: 12, fontSize: '0.9rem' }}>
                                                <span style={{ color: '#30d158', fontWeight: 600 }}>⚽ {player.goals}</span>
                                                <span style={{ color: '#0a84ff', fontWeight: 600 }}>🎯 {player.assists}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: 20 }}>
                                No player stats available
                            </div>
                        )}

                        {/* Link to LZV */}
                        <a
                            href={`https://www.lzvcup.be/teams/detail/${team.externalId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                padding: 16, gap: 8,
                                background: 'rgba(10,132,255,0.15)',
                                borderRadius: 12,
                                color: '#0a84ff', fontSize: '0.9rem', fontWeight: 600,
                                textDecoration: 'none'
                            }}
                        >
                            View on LZV Cup <ChevronRight size={16} />
                        </a>
                    </div>
                </motion.div>

                {/* Full Image Overlay */}
                <AnimatePresence>
                    {showImage && team.imageBase64 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowImage(false)}
                            style={{
                                position: 'fixed',
                                inset: 0,
                                zIndex: 10000,
                                background: 'rgba(0,0,0,0.9)',
                                backdropFilter: 'blur(10px)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                pointerEvents: 'auto',
                                padding: 20
                            }}
                        >
                            <motion.img
                                layoutId="team-image-full"
                                initial={{ scale: 0.8 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0.8 }}
                                src={team.imageBase64}
                                style={{
                                    maxWidth: '100%',
                                    maxHeight: '80vh',
                                    borderRadius: 16,
                                    objectFit: 'contain'
                                }}
                            />
                            <button
                                style={{
                                    position: 'absolute',
                                    top: 20,
                                    right: 20,
                                    background: 'rgba(255,255,255,0.2)',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: 40,
                                    height: 40,
                                    color: 'white',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer'
                                }}
                            >
                                <X size={24} />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </AnimatePresence>
    );
}
