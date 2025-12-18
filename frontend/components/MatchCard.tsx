'use client';

import { useState, useEffect, useCallback } from 'react';
import { updateAttendance } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, Check, X, HelpCircle, Users, Clock, Info, CalendarPlus, Timer } from 'lucide-react';

// Helper to format date for Google Calendar (YYYYMMDDTHHmmss format, no separators)
const formatGoogleCalendarDate = (date: Date): string => {
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
};

// Generate Google Calendar URL
const getGoogleCalendarUrl = (match: Match, dateObj: Date): string => {
    const endDate = new Date(dateObj.getTime() + 90 * 60 * 1000); // +1.5 hours default duration
    const title = encodeURIComponent(`⚽ Confirmed: Voetbal 🔥`);
    const details = encodeURIComponent(`Match: ${match.name}\n\nAdded via Shotten 📱`);
    const location = encodeURIComponent(match.location || '');
    const startStr = formatGoogleCalendarDate(dateObj);
    const endStr = formatGoogleCalendarDate(endDate);

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startStr}/${endStr}&details=${details}&location=${location}`;
};

interface Player {
    id: number;
    name: string;
    teamIds: number[];
}

interface Attendance {
    playerId: number;
    status: 'Present' | 'NotPresent' | 'Maybe';
}

interface Match {
    id: number;
    name: string; // Used as the primary name/opponent
    date: string;
    location?: string;
    teamId: number;
    attendances: Attendance[];
}

interface MatchCardProps {
    match: Match;
    currentPlayerId: number;
    allPlayers: Player[];
    onUpdate: () => void;
    variant?: 'hero' | 'standard';
    onClick?: () => void;
}

export default function MatchCard({ match, currentPlayerId, allPlayers, onUpdate, variant = 'standard', onClick }: MatchCardProps) {
    const [updating, setUpdating] = useState<string | null>(null);
    const [showConfetti, setShowConfetti] = useState(false);
    const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    // Parse date correctly - append 'Z' if not present to treat as UTC
    const dateObj = new Date(match.date + (match.date?.endsWith('Z') ? '' : 'Z'));

    // Countdown timer effect
    useEffect(() => {
        const updateCountdown = () => {
            const now = new Date();
            const diff = dateObj.getTime() - now.getTime();

            if (diff > 0) {
                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((diff % (1000 * 60)) / 1000);
                setCountdown({ days, hours, minutes, seconds });
            } else {
                setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
            }
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);
        return () => clearInterval(interval);
    }, [dateObj.getTime()]);

    // Get all players that belong to this match's team
    const teamPlayers = allPlayers.filter(p => p.teamIds && p.teamIds.includes(match.teamId));

    // Map each team player to their status for this match
    const roster = teamPlayers.map(player => {
        const attendance = match.attendances?.find(a => a.playerId === player.id);
        const status = attendance ? attendance.status : 'Unknown';
        return { ...player, status };
    });

    const myStatus = roster.find(p => p.id === currentPlayerId)?.status || 'Unknown';

    const handleStatusUpdate = async (status: 'Present' | 'NotPresent' | 'Maybe') => {
        if (myStatus === status) return;
        setUpdating(status);
        try {
            await updateAttendance(match.id, currentPlayerId, status);

            // Trigger confetti when selecting "Present"
            if (status === 'Present') {
                setShowConfetti(true);
                setTimeout(() => setShowConfetti(false), 1500);
            }

            onUpdate();
        } catch (e) {
            console.error(e);
            alert('Failed to update status');
        } finally {
            setUpdating(null);
        }
    };

    // Date formatting (dateObj declared earlier for countdown)
    const dateStr = dateObj.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    const timeStr = dateObj.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const calendarUrl = getGoogleCalendarUrl(match, dateObj);

    // Roster Groups
    const present = roster.filter(p => p.status === 'Present');
    const maybe = roster.filter(p => p.status === 'Maybe');
    const notPresent = roster.filter(p => p.status === 'NotPresent');
    const unknown = roster.filter(p => p.status === 'Unknown');

    // Sort: My user first, then alphabetical
    const sortPlayers = (players: typeof roster) => {
        return players.sort((a, b) => {
            if (a.id === currentPlayerId) return -1;
            if (b.id === currentPlayerId) return 1;
            return a.name.localeCompare(b.name);
        });
    };

    const sortedPresent = sortPlayers(present);
    const sortedMaybe = sortPlayers(maybe);
    const sortedNotPresent = sortPlayers(notPresent);
    const sortedUnknown = sortPlayers(unknown);

    const mapLink = match.location
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(match.location)}`
        : '#';

    if (variant === 'hero') {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-heavy gradient-border glow-border rounded-2xl md:rounded-3xl p-4 md:p-6 relative group max-h-[calc(100dvh-180px)] md:max-h-none overflow-y-auto md:overflow-visible scrollbar-hide flex flex-col justify-between"
            >
                {/* Ambient Glow */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[80px] rounded-full pointer-events-none -mr-20 -mt-20"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 blur-[60px] rounded-full pointer-events-none -ml-10 -mb-10"></div>

                {/* Confetti Burst */}
                <AnimatePresence>
                    {showConfetti && (
                        <div className="absolute inset-0 pointer-events-none overflow-hidden z-50 flex items-center justify-center">
                            {[...Array(30)].map((_, i) => {
                                const angle = (i / 30) * Math.PI * 2;
                                const distance = 150 + Math.random() * 200;
                                const targetX = Math.cos(angle) * distance;
                                const targetY = Math.sin(angle) * distance;
                                return (
                                    <motion.div
                                        key={i}
                                        initial={{
                                            x: 0,
                                            y: 0,
                                            scale: 0,
                                            rotate: 0,
                                            opacity: 1
                                        }}
                                        animate={{
                                            x: targetX,
                                            y: targetY,
                                            scale: [0, 1.5, 1],
                                            rotate: Math.random() * 720,
                                            opacity: [1, 1, 0]
                                        }}
                                        transition={{
                                            duration: 1.2,
                                            ease: "easeOut",
                                            delay: i * 0.015
                                        }}
                                        className="absolute"
                                        style={{
                                            width: 8 + Math.random() * 8,
                                            height: 8 + Math.random() * 8,
                                            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
                                            backgroundColor: ['#10b981', '#8b5cf6', '#06b6d4', '#f59e0b', '#ef4444', '#ec4899'][i % 6]
                                        }}
                                    />
                                );
                            })}
                        </div>
                    )}
                </AnimatePresence>

                <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-start gap-6">
                    <div className="flex-1">
                        {/* Countdown Timer */}
                        {(countdown.days > 0 || countdown.hours > 0 || countdown.minutes > 0) && (
                            <div className="flex items-center gap-2 mb-4">
                                <Timer size={14} className="text-accent" />
                                <div className="flex items-center gap-1 text-xs">
                                    {countdown.days > 0 && (
                                        <div className="countdown-segment">
                                            <span className="text-lg font-bold text-white">{countdown.days}</span>
                                            <span className="text-gray-500 ml-1">d</span>
                                        </div>
                                    )}
                                    <div className="countdown-segment">
                                        <span className="text-lg font-bold text-white">{String(countdown.hours).padStart(2, '0')}</span>
                                        <span className="text-gray-500 ml-1">h</span>
                                    </div>
                                    <div className="countdown-segment">
                                        <span className="text-lg font-bold text-white">{String(countdown.minutes).padStart(2, '0')}</span>
                                        <span className="text-gray-500 ml-1">m</span>
                                    </div>
                                    <div className="countdown-segment">
                                        <span className="text-lg font-bold text-accent">{String(countdown.seconds).padStart(2, '0')}</span>
                                        <span className="text-gray-500 ml-1">s</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex items-center gap-2 text-primary-glow font-bold tracking-wider text-[10px] md:text-xs uppercase mb-1">
                            <Clock size={12} className="md:w-[14px] md:h-[14px]" />
                            <span className="text-glow">NEXT MATCH</span>
                        </div>
                        <h2 className="text-xl md:text-3xl font-bold text-white mb-1 leading-tight break-words max-w-2xl">
                            {match.name.replace(/-/g, ' - ')}
                        </h2>
                        <div className="flex items-center gap-3 md:gap-4 text-gray-400 text-xs md:text-base flex-wrap">
                            <div className="flex items-center gap-1.5 md:gap-2">
                                <Calendar size={14} className="md:w-[16px] md:h-[16px]" />
                                <span>{dateStr}</span>
                            </div>
                            <div className="flex items-center gap-1.5 md:gap-2">
                                <Clock size={14} className="md:w-[16px] md:h-[16px]" />
                                <span>{timeStr}</span>
                            </div>
                        </div>
                        {match.location && (
                            <a
                                href={mapLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-gray-500 hover:text-primary transition-colors mt-2 group/location cursor-pointer"
                            >
                                <MapPin size={14} />
                                <span className="underline decoration-transparent group-hover/location:decoration-primary underline-offset-4 transition-all text-xs md:text-sm">
                                    {match.location}
                                </span>
                            </a>
                        )}
                    </div>

                    <div className="flex flex-col gap-3 min-w-[200px]">
                        <span className="text-[10px] md:text-xs font-medium text-gray-500 uppercase tracking-widest text-center md:text-left">Are you coming?</span>
                        <div className="grid grid-cols-3 gap-2">
                            <StatusButton
                                type="Present"
                                current={myStatus}
                                icon={<Check size={18} />}
                                loading={updating === 'Present'}
                                onClick={() => handleStatusUpdate('Present')}
                            />
                            <StatusButton
                                type="Maybe"
                                current={myStatus}
                                icon={<HelpCircle size={18} />}
                                loading={updating === 'Maybe'}
                                onClick={() => handleStatusUpdate('Maybe')}
                            />
                            <StatusButton
                                type="NotPresent"
                                current={myStatus}
                                icon={<X size={18} />}
                                loading={updating === 'NotPresent'}
                                onClick={() => handleStatusUpdate('NotPresent')}
                            />
                        </div>
                        <div className="text-center md:text-left mt-1 h-5">
                            {myStatus === 'Present' && <span className="text-success text-sm font-medium animate-pulse">You are IN! 🔥</span>}
                            {myStatus === 'Maybe' && <span className="text-warning text-sm font-medium">Miss Maybe 🤔</span>}
                            {myStatus === 'NotPresent' && <span className="text-danger text-sm font-medium">You are OUT 💀</span>}
                            {myStatus === 'Unknown' && <span className="text-gray-500 text-sm">Tap to select</span>}
                        </div>
                        {/* Calendar Button */}
                        <a
                            href={calendarUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 text-xs text-gray-600 hover:text-primary transition-colors flex items-center justify-center md:justify-start gap-2"
                            title="Add to Google Calendar"
                        >
                            <CalendarPlus size={14} />
                            <span>Add to Calendar</span>
                        </a>
                    </div>
                </div>

                <div className="h-px bg-white/10 my-3 md:my-4"></div>

                {/* Football Pitch Roster */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-white/80">
                            <Users size={14} />
                            <span className="font-medium text-xs md:text-sm">Squad</span>
                        </div>
                        <span className="text-[10px] md:text-xs bg-success/20 text-success px-2 py-0.5 rounded-full font-bold">
                            {present.length} on pitch
                        </span>
                    </div>

                    {/* Football Pitch SVG */}
                    <div className="relative w-full aspect-[2.5/1] md:aspect-[3.5/1] rounded-lg overflow-hidden bg-gradient-to-b from-emerald-900/40 to-emerald-950/40 border border-emerald-700/30">
                        {/* Field markings */}
                        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 60" preserveAspectRatio="xMidYMid slice">
                            {/* Field border */}
                            <rect x="2" y="2" width="96" height="56" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />
                            {/* Center line */}
                            <line x1="50" y1="2" x2="50" y2="58" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
                            {/* Center circle */}
                            <circle cx="50" cy="30" r="10" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
                            <circle cx="50" cy="30" r="1" fill="rgba(255,255,255,0.2)" />
                            {/* Left penalty area */}
                            <rect x="2" y="15" width="12" height="30" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
                            <rect x="2" y="22" width="5" height="16" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
                            {/* Right penalty area */}
                            <rect x="86" y="15" width="12" height="30" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
                            <rect x="93" y="22" width="5" height="16" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
                        </svg>

                        {/* Players on Pitch (Present) */}
                        <div className="absolute inset-0 p-2">
                            {sortedPresent.slice(0, 11).map((p, i) => {
                                // Position players in a 4-3-3 formation
                                const positions = [
                                    { x: 8, y: 50 },   // GK
                                    { x: 25, y: 20 },  // LB
                                    { x: 25, y: 40 },  // CB1
                                    { x: 25, y: 60 },  // CB2
                                    { x: 25, y: 80 },  // RB
                                    { x: 50, y: 25 },  // CM1
                                    { x: 50, y: 50 },  // CM2
                                    { x: 50, y: 75 },  // CM3
                                    { x: 75, y: 20 },  // LW
                                    { x: 75, y: 50 },  // ST
                                    { x: 75, y: 80 },  // RW
                                ];
                                const pos = positions[i] || { x: 50, y: 50 };
                                return (
                                    <motion.div
                                        key={p.id}
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: i * 0.05 }}
                                        className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group/player flex flex-col items-center`}
                                        style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                                        title={p.name}
                                    >
                                        <div className={`
                                            w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center 
                                            text-[8px] md:text-[10px] font-bold bg-success text-black
                                            shadow-md shadow-success/30 ring-1 ring-white/20
                                            ${p.id === currentPlayerId ? 'ring-2 ring-white animate-pulse' : ''}
                                            group-hover/player:scale-110 transition-transform
                                        `}>
                                            {p.name.charAt(0)}
                                        </div>
                                        {/* Name always visible on mobile, enhanced on hover for desktop */}
                                        <div className="text-[6px] md:text-[8px] text-white/70 whitespace-nowrap md:opacity-0 md:group-hover/player:opacity-100 transition-opacity max-w-[35px] truncate text-center leading-tight">
                                            {p.name.split(' ')[0]}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>

                        {/* Bench Area (Maybe + Subs) */}
                        {(sortedMaybe.length > 0 || sortedPresent.length > 11) && (
                            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full">
                                <span className="text-[8px] text-warning uppercase font-bold mr-1">Bench</span>
                                {[...sortedPresent.slice(11), ...sortedMaybe].slice(0, 5).map((p) => (
                                    <div
                                        key={p.id}
                                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold
                                            ${p.status === 'Maybe' ? 'bg-warning/80 text-black' : 'bg-success/60 text-black'}
                                            ${p.id === currentPlayerId ? 'ring-1 ring-white' : ''}
                                        `}
                                        title={p.name}
                                    >
                                        {p.name.charAt(0)}
                                    </div>
                                ))}
                                {([...sortedPresent.slice(11), ...sortedMaybe].length > 5) && (
                                    <span className="text-[8px] text-gray-400">+{[...sortedPresent.slice(11), ...sortedMaybe].length - 5}</span>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Players Below Pitch - Unknown & Not Coming */}
                    {(sortedUnknown.length > 0 || sortedNotPresent.length > 0) && (
                        <div className="mt-3 space-y-2">
                            {/* Unknown / No Response */}
                            {sortedUnknown.length > 0 && (
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[10px] text-gray-500 uppercase font-bold w-16 shrink-0">Onbekend</span>
                                    {sortedUnknown.map((p) => (
                                        <div
                                            key={p.id}
                                            className={`flex items-center gap-1 bg-gray-700/50 px-2 py-0.5 rounded-full ${p.id === currentPlayerId ? 'ring-1 ring-white' : ''}`}
                                        >
                                            <div className="w-4 h-4 rounded-full bg-gray-500 flex items-center justify-center text-[8px] font-bold text-white">
                                                {p.name.charAt(0)}
                                            </div>
                                            <span className="text-[10px] text-gray-400">{p.name.split(' ')[0]}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Not Coming */}
                            {sortedNotPresent.length > 0 && (
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[10px] text-danger uppercase font-bold w-16 shrink-0">Afgezegd</span>
                                    {sortedNotPresent.map((p) => (
                                        <div
                                            key={p.id}
                                            className={`flex items-center gap-1 bg-danger/20 px-2 py-0.5 rounded-full ${p.id === currentPlayerId ? 'ring-1 ring-white' : ''}`}
                                        >
                                            <div className="w-4 h-4 rounded-full bg-danger/60 flex items-center justify-center text-[8px] font-bold text-white">
                                                {p.name.charAt(0)}
                                            </div>
                                            <span className="text-[10px] text-danger/80">{p.name.split(' ')[0]}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Legend */}
                    <div className="flex items-center justify-center gap-4 mt-2 text-[10px] text-gray-500">
                        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-success"></div> Playing</div>
                        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-warning"></div> Maybe</div>
                        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-gray-600"></div> Unknown</div>
                    </div>
                </div>
            </motion.div>
        );
    }

    // Format name with spaces around hyphen
    const formattedName = match.name.replace(/-/g, ' - ');

    // Standard Variant (Collapsed view)
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass p-5 rounded-2xl flex flex-col justify-between group hover:border-white/20 transition-all h-full relative cursor-pointer shimmer-hover"
            onClick={onClick}
        >
            <div className="flex justify-between items-start mb-4">
                <div className="flex-1 min-w-0 pr-2">
                    <div className="text-xs text-primary font-bold uppercase mb-1">{dateStr}</div>
                    <h3 className="text-lg font-bold text-white group-hover:text-primary-glow transition-colors truncate" title={formattedName}>
                        {formattedName}
                    </h3>
                    <div className="text-gray-500 text-sm mt-1">{timeStr}</div>

                    {match.location && (
                        <a
                            href={mapLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-gray-600 hover:text-primary mt-1 block truncate transition-colors"
                            title={match.location}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <MapPin size={10} className="inline mr-1" />
                            {match.location}
                        </a>
                    )}
                </div>
                {/* Mini Status Indicator */}
                <div className={`
                    w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center border
                    ${myStatus === 'Present' ? 'bg-success/20 border-success text-success' :
                        myStatus === 'Maybe' ? 'bg-warning/20 border-warning text-warning' :
                            myStatus === 'NotPresent' ? 'bg-danger/20 border-danger text-danger' : 'bg-white/5 border-white/10 text-gray-600'}
                `}>
                    {myStatus === 'Present' ? <Check size={14} /> :
                        myStatus === 'Maybe' ? <HelpCircle size={14} /> :
                            myStatus === 'NotPresent' ? <X size={14} /> : <div className="w-2 h-2 rounded-full bg-current" />}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-2 mt-auto mb-4">
                <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate('Present'); }} className={`h-8 rounded-lg flex items-center justify-center transition-all ${myStatus === 'Present' ? 'bg-success text-black' : 'bg-white/5 hover:bg-white/10 text-gray-500'}`}><Check size={14} /></button>
                <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate('Maybe'); }} className={`h-8 rounded-lg flex items-center justify-center transition-all ${myStatus === 'Maybe' ? 'bg-warning text-black' : 'bg-white/5 hover:bg-white/10 text-gray-500'}`}><HelpCircle size={14} /></button>
                <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate('NotPresent'); }} className={`h-8 rounded-lg flex items-center justify-center transition-all ${myStatus === 'NotPresent' ? 'bg-danger text-white' : 'bg-white/5 hover:bg-white/10 text-gray-500'}`}><X size={14} /></button>
            </div>

            {/* Mini Roster Summary (Interactive Tooltipish) */}
            <div className="pt-3 border-t border-white/5">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                    <div className="flex items-center gap-1">
                        <Users size={12} />
                        <span>{present.length} in</span>
                    </div>
                    {/* Subtle Calendar Button */}
                    <a
                        href={calendarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-gray-600 hover:text-primary transition-colors"
                        title="Add to Google Calendar"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <CalendarPlus size={12} />
                    </a>
                </div>

                {present.length > 0 ? (
                    <div className="flex items-center gap-1 overflow-hidden">
                        {present.map(p => (
                            <div key={p.id} className="w-5 h-5 rounded-full bg-success text-black flex items-center justify-center text-[8px] font-bold ring-1 ring-black cursor-help" title={p.name}>
                                {p.name.charAt(0)}
                            </div>
                        ))}
                    </div>
                ) : (
                    <span className="text-[10px] text-gray-700 italic">No one yet</span>
                )}
            </div>
        </motion.div>
    );
}

// ---------------- Helper Components ----------------

interface StatusButtonProps {
    type: 'Present' | 'NotPresent' | 'Maybe';
    current: string;
    icon: React.ReactNode;
    loading: boolean;
    onClick: () => void;
}

function StatusButton({ type, current, icon, loading, onClick }: StatusButtonProps) {
    const isActive = current === type;
    const colors = {
        Present: 'bg-success text-black shadow-[0_0_15px_rgba(16,185,129,0.4)]',
        Maybe: 'bg-warning text-black shadow-[0_0_15px_rgba(245,158,11,0.4)]',
        NotPresent: 'bg-danger text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]'
    };

    const baseColors = {
        Present: 'hover:bg-success/20 hover:text-success hover:border-success/50',
        Maybe: 'hover:bg-warning/20 hover:text-warning hover:border-warning/50',
        NotPresent: 'hover:bg-danger/20 hover:text-danger hover:border-danger/50'
    };

    return (
        <button
            onClick={onClick}
            disabled={loading}
            className={`
                h-10 rounded-xl border flex items-center justify-center transition-all duration-300 relative overflow-hidden
                ${isActive ? `border-transparent ${colors[type]}` : `bg-white/5 border-white/10 text-gray-400 ${baseColors[type]}`}
            `}
        >
            {loading ? <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" /> : icon}
        </button>
    );
}

function PlayerBubble({ player, status, isMe }: { player: Player; status: string; isMe: boolean }) {
    const styles = {
        Present: 'bg-success/10 border-success/30 text-success',
        Maybe: 'bg-warning/10 border-warning/30 text-warning',
        NotPresent: 'bg-danger/10 border-danger/30 text-danger opacity-70',
        Unknown: 'bg-white/5 border-white/10 text-gray-400'
    };

    const dots = {
        Present: 'bg-success',
        Maybe: 'bg-warning',
        NotPresent: 'bg-danger',
        Unknown: 'bg-gray-500'
    };

    return (
        <div className={`
            flex items-center gap-2 pl-1 pr-3 py-1 rounded-full border transition-all text-sm mb-1
            ${styles[status as keyof typeof styles]}
            ${isMe ? 'ring-1 ring-white/50' : ''}
        `}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-black ${dots[status as keyof typeof dots]}`}>
                {player.name.charAt(0)}
            </div>
            <span className="truncate max-w-[100px]">{player.name}</span>
        </div>
    );
}
