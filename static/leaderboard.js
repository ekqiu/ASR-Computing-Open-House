document.addEventListener('DOMContentLoaded', () => {
    fetchLeaderboard();
});

async function fetchLeaderboard() {
    try {
        const response = await fetch('/api/leaderboard');
        const data = await response.json();

        if (response.ok) {
            renderTable('best-time-table', data.bestTime, 'time');
            renderTable('least-moves-table', data.leastMoves, 'moves');
        } else {
            console.error('Failed to fetch leaderboard:', data.error);
        }
    } catch (error) {
        console.error('Error fetching leaderboard:', error);
    }
}

function renderTable(tableId, data, type) {
    const tbody = document.querySelector(`#${tableId} tbody`);
    tbody.innerHTML = '';

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">No scores yet!</td></tr>';
        return;
    }

    data.forEach((score, index) => {
        const row = document.createElement('tr');
        const rank = index + 1;
        const timeString = formatTime(score.time_seconds);

        if (type === 'time') {
            row.innerHTML = `
                <td>${rank}</td>
                <td>${escapeHtml(score.name)}</td>
                <td>${timeString}</td>
                <td>${score.moves}</td>
            `;
        } else {
            row.innerHTML = `
                <td>${rank}</td>
                <td>${escapeHtml(score.name)}</td>
                <td>${score.moves}</td>
                <td>${timeString}</td>
            `;
        }

        tbody.appendChild(row);
    });
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
