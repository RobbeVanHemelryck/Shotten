'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { fetchAllScraperTeams, fetchScraperPlayers, fetchAllScraperPlayers, type ScraperTeam, type ScraperPlayer } from '@/lib/useData';
import { Loader2, ChevronDown, ChevronDown as ChevronDownIcon } from 'lucide-react';
import TeamDetailModal from './TeamDetailModal';

export default function LeagueView() {
    const [activeTab, setActiveTab] = useState<'standings' | 'players'>('standings');
    const [teams, setTeams] = useState<ScraperTeam[]>([]);
    const [allPlayers, setAllPlayers] = useState<ScraperPlayer[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTeam, setSelectedTeam] = useState<{ team: ScraperTeam, players: ScraperPlayer[] } | null>(null);
    const [selectedLeague, setSelectedLeague] = useState<string>('');
    const [visiblePlayers, setVisiblePlayers] = useState(100);

    // Extract unique leagues
    const leagues = useMemo(() => {
        const unique = Array.from(new Set(teams.map(t => t.leagueName).filter(Boolean))) as string[];
        return unique.sort();
    }, [teams]);

    // Set default league on load
    useEffect(() => {
        if (leagues.length > 0 && !selectedLeague) {
            setSelectedLeague(leagues[0]);
        }
    }, [leagues, selectedLeague]);

    // Reset visible players limit when changing tabs or leagues
    useEffect(() => {
        setVisiblePlayers(100);
    }, [activeTab, selectedLeague]);

    useEffect(() => {
        const loadData = async () => {
            try {
                // Fetch Teams (already sorted by rank from backend)
                const teamsData = await fetchAllScraperTeams();
                setTeams(teamsData);

                // Fetch players for all teams
                const playersData = await fetchAllScraperPlayers();
                setAllPlayers(playersData);
            } catch (err) {
                console.error('Failed to load league data:', err);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const handleTeamClick = async (team: ScraperTeam) => {
        const teamPlayers = allPlayers.filter(p => p.teamId === team.externalId);

        let finalPlayers = teamPlayers;
        if (finalPlayers.length === 0) {
            try {
                finalPlayers = await fetchScraperPlayers(team.externalId);
            } catch (e) { console.warn(e); }
        }

        setSelectedTeam({ team, players: finalPlayers });
    };

    const isOwnTeam = (name: string) => {
        const lower = name.toLowerCase();
        return lower.includes('degrad') || lower.includes('wille ma ni');
    };

    // Filter teams by selected league
    const filteredTeams = useMemo(() => {
        if (!selectedLeague) return [];
        return teams
            .filter(t => t.leagueName === selectedLeague)
            .sort((a, b) => (a.rank || 99) - (b.rank || 99));
    }, [teams, selectedLeague]);

    // Filter players by selected league (teams in that league)
    const filteredPlayers = useMemo(() => {
        if (!selectedLeague) return [];
        const validTeamIds = new Set(filteredTeams.map(t => t.externalId));
        return allPlayers
            .filter(p => validTeamIds.has(p.teamId))
            .sort((a, b) => b.goals - a.goals); // Sort by goals descending
    }, [allPlayers, filteredTeams, selectedLeague]);

    const handleShowMore = () => {
        setVisiblePlayers(prev => prev + 100);
    };

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#000' }}>
            {/* Header */}
            <div style={{
                padding: '16px 20px',
                paddingTop: 'max(16px, env(safe-area-inset-top))',
                background: 'rgba(28, 28, 30, 0.5)',
                backdropFilter: 'blur(20px)',
                position: 'sticky',
                top: 0,
                zIndex: 10
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0, color: 'white' }}>League</h1>
                </div>

                {/* Tabs */}
                <div style={{
                    display: 'flex',
                    background: 'rgba(118, 118, 128, 0.24)',
                    borderRadius: 9,
                    padding: 2,
                    marginTop: 16
                }}>
                    {(['standings', 'players'] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            style={{
                                flex: 1,
                                border: 'none',
                                background: activeTab === tab ? '#636366' : 'transparent',
                                color: activeTab === tab ? 'white' : 'rgba(255,255,255,0.6)',
                                padding: '6px 0',
                                borderRadius: 7,
                                fontSize: '0.9rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                            }}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {/* League Selector (Only show if multiple leagues) */}
                {leagues.length > 0 && (
                    <div style={{ marginTop: 12, position: 'relative' }}>
                        <select
                            value={selectedLeague}
                            onChange={(e) => setSelectedLeague(e.target.value)}
                            style={{
                                width: '100%',
                                appearance: 'none',
                                background: 'rgba(255,255,255,0.1)',
                                border: 'none',
                                borderRadius: 8,
                                padding: '10px 12px',
                                color: 'white',
                                fontSize: '0.9rem',
                                fontWeight: 500,
                                cursor: 'pointer'
                            }}
                        >
                            {leagues.map(league => (
                                <option key={league} value={league} style={{ color: 'black' }}>
                                    {league}
                                </option>
                            ))}
                        </select>
                        <ChevronDown
                            size={16}
                            color="rgba(255,255,255,0.5)"
                            style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                        />
                    </div>
                )}
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 100 }}>
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 40 }}>
                        <Loader2 className="animate-spin" color="white" />
                    </div>
                ) : activeTab === 'standings' ? (
                    <div style={{ padding: 16 }}>
                        <div style={{
                            background: '#1c1c1e',
                            borderRadius: 16,
                            overflow: 'hidden',
                            border: '0.5px solid rgba(255,255,255,0.1)'
                        }}>
                            {/* Table Header */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '30px 1fr 30px 30px 35px 35px',
                                gap: 8,
                                padding: '12px 10px',
                                borderBottom: '0.5px solid rgba(255,255,255,0.1)',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                color: 'rgba(255,255,255,0.4)',
                                textTransform: 'uppercase'
                            }}>
                                <div style={{ textAlign: 'center' }}>#</div>
                                <div>Team</div>
                                <div style={{ textAlign: 'center' }}>MP</div>
                                <div style={{ textAlign: 'center' }}>GD</div>
                                <div style={{ textAlign: 'center' }}>Pts</div>
                                <div style={{ textAlign: 'center' }}>%</div>
                            </div>

                            {/* Table Rows */}
                            {filteredTeams.length > 0 ? filteredTeams.map((team) => {
                                const isHighlighted = isOwnTeam(team.name);
                                return (
                                    <motion.div
                                        key={team.externalId}
                                        onClick={() => handleTeamClick(team)}
                                        whileTap={{ background: 'rgba(255,255,255,0.08)' }}
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns: '30px 1fr 30px 30px 35px 35px',
                                            gap: 8,
                                            padding: '14px 10px',
                                            borderBottom: '0.5px solid rgba(255,255,255,0.05)',
                                            fontSize: '0.9rem',
                                            color: 'white',
                                            alignItems: 'center',
                                            cursor: 'pointer',
                                            background: isHighlighted ? 'rgba(10, 132, 255, 0.15)' : 'transparent',
                                            position: 'relative'
                                        }}
                                    >
                                        {isHighlighted && (
                                            <div style={{
                                                position: 'absolute',
                                                left: 0,
                                                top: 0,
                                                bottom: 0,
                                                width: 3,
                                                background: '#0a84ff'
                                            }} />
                                        )}
                                        <div style={{ textAlign: 'center', fontWeight: 700, color: team.rank === 1 ? '#ffd60a' : 'rgba(255,255,255,0.5)' }}>
                                            {team.rank}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
                                            {/* Minimal Team Logo */}
                                            {team.imageBase64 ? (
                                                <img src={team.imageBase64} style={{ width: 24, height: 24, borderRadius: 6, objectFit: 'cover' }} />
                                            ) : (
                                                <div style={{ width: 24, height: 24, borderRadius: 6, background: '#3a3a3c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 700 }}>
                                                    {team.name.charAt(0)}
                                                </div>
                                            )}
                                            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: isHighlighted ? 700 : 600 }}>
                                                {team.name}
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>{team.matchesPlayed}</div>
                                        <div style={{ textAlign: 'center', color: (team.goalDifference || 0) > 0 ? '#30d158' : (team.goalDifference || 0) < 0 ? '#ff453a' : 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontWeight: 600 }}>
                                            {(team.goalDifference || 0) > 0 ? '+' : ''}{team.goalDifference || 0}
                                        </div>
                                        <div style={{ textAlign: 'center', fontWeight: 800 }}>{team.points}</div>
                                        <div style={{ textAlign: 'center', color: '#0a84ff', fontSize: '0.8rem' }}>
                                            {team.pointsPerMatch?.toFixed(1)}
                                        </div>
                                    </motion.div>
                                );
                            }) : (
                                <div style={{ padding: 20, textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
                                    No teams found for this league
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    // Players Tab
                    <div style={{ padding: 16 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {filteredPlayers.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.4)' }}>
                                    No player data available for this league
                                </div>
                            ) : (
                                <>
                                    {filteredPlayers.slice(0, visiblePlayers).map((player, index) => {
                                        const team = teams.find(t => t.externalId === player.teamId);
                                        const isHighlighted = team ? isOwnTeam(team.name) : false;

                                        return (
                                            <motion.div
                                                key={player.externalId}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.03 }}
                                                viewport={{ once: true }} // Should improve performance by only animating once
                                                style={{
                                                    background: isHighlighted ? 'rgba(10, 132, 255, 0.15)' : '#1c1c1e',
                                                    borderRadius: 14,
                                                    padding: '12px 14px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    border: '0.5px solid rgba(255,255,255,0.05)',
                                                    position: 'relative',
                                                    overflow: 'hidden'
                                                }}
                                            >
                                                {isHighlighted && (
                                                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: '#0a84ff' }} />
                                                )}
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                                    <div style={{
                                                        width: 24,
                                                        textAlign: 'center',
                                                        fontSize: '0.9rem',
                                                        fontWeight: 700,
                                                        color: index < 3 ? '#ffd60a' : 'rgba(255,255,255,0.4)'
                                                    }}>
                                                        {index + 1}
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: 600, color: 'white' }}>{player.name}</div>
                                                        <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
                                                            {team?.name || 'Unknown Team'}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                        <div style={{ fontSize: '1rem', fontWeight: 700, color: '#30d158' }}>{player.goals}</div>
                                                        <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase' }}>Goals</div>
                                                    </div>
                                                    <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.1)' }} />
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                        <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0a84ff' }}>{player.assists}</div>
                                                        <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase' }}>Asts</div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}

                                    {/* Show More Button */}
                                    {visiblePlayers < filteredPlayers.length && (
                                        <button
                                            onClick={handleShowMore}
                                            style={{
                                                padding: '12px',
                                                background: 'rgba(255,255,255,0.1)',
                                                border: 'none',
                                                borderRadius: 12,
                                                color: 'white',
                                                fontSize: '0.9rem',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                marginTop: 10,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 8
                                            }}
                                        >
                                            Show More <ChevronDownIcon size={16} />
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal */}
            {selectedTeam && (
                <TeamDetailModal
                    team={selectedTeam.team}
                    players={selectedTeam.players}
                    onClose={() => setSelectedTeam(null)}
                />
            )}
        </div>
    );
}
