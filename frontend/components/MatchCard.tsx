'use client';

import { useState } from 'react';
import { updateAttendance } from '@/lib/api';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Check, X, HelpCircle, Users, Clock, Info, CalendarPlus } from 'lucide-react';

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
            onUpdate();
        } catch (e) {
            console.error(e);
            alert('Failed to update status');
        } finally {
            setUpdating(null);
        }
    };

    // Parse date correctly - append 'Z' if not present to treat as UTC (same as old FE)
    const dateObj = new Date(match.date + (match.date?.endsWith('Z') ? '' : 'Z'));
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
                className="glass-heavy rounded-3xl p-6 md:p-8 relative overflow-hidden group"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[80px] rounded-full pointer-events-none -mr-20 -mt-20"></div>

                <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-start gap-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 text-primary-glow font-bold tracking-wider text-sm uppercase mb-2">
                            <Clock size={14} />
                            <span>NEXT MATCH</span>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-2 leading-tight break-words max-w-2xl">
                            {match.name.replace(/-/g, ' - ')}
                        </h2>
                        <div className="flex items-center gap-4 text-gray-400 text-lg flex-wrap">
                            <div className="flex items-center gap-2">
                                <Calendar size={18} />
                                <span>{dateStr}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock size={18} />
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
                                <MapPin size={16} />
                                <span className="underline decoration-transparent group-hover/location:decoration-primary underline-offset-4 transition-all">
                                    {match.location}
                                </span>
                            </a>
                        )}
                    </div>

                    <div className="flex flex-col gap-3 min-w-[200px]">
                        <span className="text-xs font-medium text-gray-500 uppercase tracking-widest text-center md:text-left">Are you coming?</span>
                        <div className="grid grid-cols-3 gap-2">
                            <StatusButton
                                type="Present"
                                current={myStatus}
                                icon={<Check size={20} />}
                                loading={updating === 'Present'}
                                onClick={() => handleStatusUpdate('Present')}
                            />
                            <StatusButton
                                type="Maybe"
                                current={myStatus}
                                icon={<HelpCircle size={20} />}
                                loading={updating === 'Maybe'}
                                onClick={() => handleStatusUpdate('Maybe')}
                            />
                            <StatusButton
                                type="NotPresent"
                                current={myStatus}
                                icon={<X size={20} />}
                                loading={updating === 'NotPresent'}
                                onClick={() => handleStatusUpdate('NotPresent')}
                            />
                        </div>
                        <div className="text-center md:text-left mt-1 h-5">
                            {myStatus === 'Present' && <span className="text-success text-sm font-medium animate-pulse">You are IN! 🔥</span>}
                            {myStatus === 'Maybe' && <span className="text-warning text-sm font-medium">Undefined ⚠️</span>}
                            {myStatus === 'NotPresent' && <span className="text-danger text-sm font-medium">You are OUT 💀</span>}
                            {myStatus === 'Unknown' && <span className="text-gray-500 text-sm">Tap to select</span>}
                        </div>
                        {/* Calendar Button */}
                        <a
                            href={calendarUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 text-xs text-gray-600 hover:text-primary transition-colors flex items-center justify-center md:justify-start gap-1.5"
                            title="Add to Google Calendar"
                        >
                            <CalendarPlus size={13} />
                            <span>Add to Calendar 📅</span>
                        </a>
                    </div>
                </div>

                <div className="h-px bg-white/10 my-6"></div>

                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-white/80">
                            <Users size={18} />
                            <span className="font-medium">Team Roster</span>
                        </div>
                        <span className="text-sm bg-white/10 px-2 py-1 rounded text-gray-300">
                            {present.length} Confirmed
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {/* Present */}
                        {sortedPresent.map(p => <PlayerBubble key={p.id} player={p} status="Present" isMe={p.id === currentPlayerId} />)}
                        {/* Maybe */}
                        {sortedMaybe.map(p => <PlayerBubble key={p.id} player={p} status="Maybe" isMe={p.id === currentPlayerId} />)}
                        {/* Unknown */}
                        {sortedUnknown.map(p => <PlayerBubble key={p.id} player={p} status="Unknown" isMe={p.id === currentPlayerId} />)}
                        {/* Not Present */}
                        {sortedNotPresent.map(p => <PlayerBubble key={p.id} player={p} status="NotPresent" isMe={p.id === currentPlayerId} />)}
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
            className="glass p-5 rounded-2xl flex flex-col justify-between group hover:border-white/20 transition-colors h-full relative cursor-pointer"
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
                h-12 rounded-xl border flex items-center justify-center transition-all duration-300 relative overflow-hidden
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
