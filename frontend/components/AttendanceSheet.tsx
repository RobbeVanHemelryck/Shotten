'use client';

import { updateAttendance } from '@/lib/api';

interface AttendanceSheetProps {
    isOpen: boolean;
    onClose: () => void;
    currentStatus: string;
    matchId: number;
    playerId: number;
    onUpdate: () => void;
}

export default function AttendanceSheet({ isOpen, onClose, currentStatus, matchId, playerId, onUpdate }: AttendanceSheetProps) {
    if (!isOpen) return null;

    const handleStatusChange = async (status: string) => {
        try {
            await updateAttendance(matchId, playerId, status);
            onUpdate();
            onClose();
        } catch (e) {
            alert('Failed to update status');
            console.error(e);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

            <div className="relative w-full max-w-sm bg-[#1a1a24] border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-slide-up">
                <h3 className="text-xl font-bold text-center mb-6 text-white">Update Your Attendance</h3>

                <div className="flex flex-col gap-3">
                    <button
                        onClick={() => handleStatusChange('Present')}
                        className="p-4 rounded-xl font-semibold bg-accent-secondary text-black hover:scale-[0.98] transition-transform"
                    >
                        Present
                    </button>
                    <button
                        onClick={() => handleStatusChange('Maybe')}
                        className="p-4 rounded-xl font-semibold bg-yellow-500 text-black hover:scale-[0.98] transition-transform"
                    >
                        Maybe
                    </button>
                    <button
                        onClick={() => handleStatusChange('NotPresent')}
                        className="p-4 rounded-xl font-semibold bg-accent-tertiary text-white hover:scale-[0.98] transition-transform"
                    >
                        Not Present
                    </button>
                </div>

                <button className="mt-6 w-full py-3 text-gray-400 hover:text-white" onClick={onClose}>
                    Cancel
                </button>
            </div>

            <style jsx>{`
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
        </div>
    );
}
