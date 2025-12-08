export const BASE_URL = 'https://shotten-be.taltiko.com';

export async function fetchPlayers() {
    const res = await fetch(`${BASE_URL}/api/Players`);
    if (!res.ok) throw new Error('Failed to fetch players');
    return res.json();
}

export async function fetchMatches(playerId: number) {
    const res = await fetch(`${BASE_URL}/api/Matches?playerId=${playerId}`);
    if (!res.ok) throw new Error('Failed to fetch matches');
    return res.json();
}

export async function updateAttendance(matchId: number, playerId: number, status: string) {
    const res = await fetch(`${BASE_URL}/api/matches/${matchId}/players/${playerId}/attendance?status=${status}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        }
    });
    if (!res.ok) throw new Error('Failed to update attendance');
    return res;
}

export async function fetchTeams() {
    const res = await fetch(`${BASE_URL}/api/Teams`);
    if (!res.ok) throw new Error('Failed to fetch teams');
    return res.json();
}

export async function createPlayer(name: string) {
    const res = await fetch(`${BASE_URL}/api/Players`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, teamIds: [] })
    });
    if (!res.ok) throw new Error('Failed to create player');
    return res.json();
}

export async function updatePlayer(player: any) {
    const res = await fetch(`${BASE_URL}/api/Players/${player.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(player)
    });
    if (!res.ok) throw new Error('Failed to update player');
    return res;
}

export async function deletePlayer(id: number) {
    const res = await fetch(`${BASE_URL}/api/Players/${id}`, {
        method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete player');
    return res;
}
