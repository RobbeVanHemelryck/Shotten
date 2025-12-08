'use client';

import { useEffect, useState } from 'react';
import { fetchPlayers, fetchTeams, createPlayer, updatePlayer, deletePlayer } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, Check, User, Users } from 'lucide-react';

interface PlayerManagementProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function PlayerManagement({ isOpen, onClose }: PlayerManagementProps) {
    const [players, setPlayers] = useState<any[]>([]);
    const [teams, setTeams] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [newPlayerName, setNewPlayerName] = useState('');

    const load = async () => {
        setLoading(true);
        try {
            const [p, t] = await Promise.all([fetchPlayers(), fetchTeams()]);
            setPlayers(p);
            setTeams(t);
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    };

    useEffect(() => {
        if (isOpen) load();
    }, [isOpen]);

    const handleAddPlayer = async () => {
        if (!newPlayerName.trim()) return;
        try {
            await createPlayer(newPlayerName);
            setNewPlayerName('');
            load();
        } catch (e) {
            alert('Failed to add player');
        }
    };

    const handleUpdateName = async (player: any, newName: string) => {
        if (player.name === newName) return;
        try {
            await updatePlayer({ ...player, name: newName });
            load();
        } catch (e) {
            alert('Failed to update name');
        }
    };

    const handleToggleTeam = async (player: any, teamId: number) => {
        const currentTeams = player.teamIds || [];
        let newTeams;
        if (currentTeams.includes(teamId)) {
            newTeams = currentTeams.filter((id: number) => id !== teamId);
        } else {
            newTeams = [...currentTeams, teamId];
        }
        try {
            await updatePlayer({ ...player, teamIds: newTeams });
            load();
        } catch (e) {
            alert('Failed to update teams');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this player?')) return;
        try {
            await deletePlayer(id);
            load();
        } catch (e) {
            alert('Failed to delete player');
        }
    };

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!mounted) return null;

    // Use a portal to render outside of the parent stacking context (which is broken by framer motion filters)
    const { createPortal } = require('react-dom');

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        className="bg-[#0f0f13] border border-white/10 w-full max-w-5xl h-[85vh] rounded-3xl shadow-2xl relative z-10 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#0f0f13]">
                            <div className="flex items-center gap-3">
                                <div className="bg-primary/20 p-2 rounded-lg text-primary">
                                    <Users size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">Manage Roster</h2>
                                    <p className="text-sm text-gray-500">Add players and assign teams</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-auto custom-scrollbar bg-[#0a0a0c]">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-[#0f0f13] sticky top-0 z-20 shadow-md">
                                    <tr>
                                        <th className="p-4 pl-6 border-b border-white/5 font-semibold text-gray-400 w-1/3">
                                            <div className="flex items-center gap-2">
                                                <User size={14} />
                                                <span>Player Name</span>
                                            </div>
                                        </th>
                                        {teams.map(team => (
                                            <th key={team.id} className="p-4 border-b border-white/5 font-semibold text-gray-400 text-center" title={team.name}>
                                                <span className="bg-white/5 px-2 py-1 rounded text-xs uppercase tracking-wider">{team.name}</span>
                                            </th>
                                        ))}
                                        <th className="p-4 border-b border-white/5 w-16"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {players.map((player, idx) => (
                                        <motion.tr
                                            initial={{ opacity: 0, y: 5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.02 }}
                                            key={player.id}
                                            className="group hover:bg-white/[0.02] transition-colors border-b border-white/5 last:border-0"
                                        >
                                            <td className="p-4 pl-6">
                                                <input
                                                    type="text"
                                                    defaultValue={player.name}
                                                    onBlur={(e) => handleUpdateName(player, e.target.value)}
                                                    className="bg-transparent border border-transparent hover:border-white/10 focus:border-primary rounded-lg px-3 py-2 w-full outline-none transition-all text-gray-200"
                                                />
                                            </td>
                                            {teams.map(team => {
                                                const isLinked = player.teamIds && player.teamIds.includes(team.id);
                                                return (
                                                    <td
                                                        key={team.id}
                                                        className="p-4 text-center cursor-pointer"
                                                        onClick={() => handleToggleTeam(player, team.id)}
                                                    >
                                                        <div className={`
                                                            w-8 h-8 rounded mx-auto flex items-center justify-center transition-all duration-200
                                                            ${isLinked ? 'bg-primary text-white shadow-[0_0_10px_rgba(91,33,182,0.5)]' : 'bg-white/5 text-transparent hover:bg-white/10'}
                                                        `}>
                                                            <Check size={16} className={isLinked ? 'scale-100' : 'scale-75'} />
                                                        </div>
                                                    </td>
                                                );
                                            })}
                                            <td className="p-4 text-center">
                                                <button
                                                    onClick={() => handleDelete(player.id)}
                                                    className="text-gray-600 hover:text-danger p-2 rounded-lg hover:bg-danger/10 transition-all opacity-0 group-hover:opacity-100"
                                                    title="Delete Player"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </motion.tr>
                                    ))}

                                    {/* Add New Row */}
                                    <tr className="bg-gradient-to-r from-primary/5 to-transparent">
                                        <td className="p-4 pl-6">
                                            <div className="relative">
                                                <Plus size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary" />
                                                <input
                                                    type="text"
                                                    placeholder="Add new player..."
                                                    value={newPlayerName}
                                                    onChange={(e) => setNewPlayerName(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
                                                    className="bg-white/5 border border-white/5 rounded-lg pl-9 pr-3 py-2 w-full outline-none focus:border-primary focus:bg-white/10 placeholder:text-gray-600 transition-all"
                                                />
                                            </div>
                                        </td>
                                        <td colSpan={teams.length + 1} className="p-4 text-gray-500 text-sm italic pl-6">
                                            Press Enter to create
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    );
}
