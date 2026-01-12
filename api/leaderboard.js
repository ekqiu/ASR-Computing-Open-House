import { sql } from '@vercel/postgres';

export default async function handler(request, response) {
    if (request.method === 'GET') {
        try {
            // Fetch top 10 by best time (ascending time)
            const bestTimeResult = await sql`
        SELECT name, moves, time_seconds, to_char(created_at, 'YYYY-MM-DD HH24:MI') as date
        FROM scores
        ORDER BY time_seconds ASC, moves ASC
        LIMIT 10;
      `;

            // Fetch top 10 by least moves (ascending moves)
            const leastMovesResult = await sql`
        SELECT name, moves, time_seconds, to_char(created_at, 'YYYY-MM-DD HH24:MI') as date
        FROM scores
        ORDER BY moves ASC, time_seconds ASC
        LIMIT 10;
      `;

            return response.status(200).json({
                bestTime: bestTimeResult.rows,
                leastMoves: leastMovesResult.rows
            });
        } catch (error) {
            return response.status(500).json({ error: error.message });
        }
    } else if (request.method === 'POST') {
        try {
            const { name, moves, time } = request.body;

            if (!name || moves === undefined || time === undefined) {
                return response.status(400).json({ error: 'Missing required fields' });
            }

            await sql`
        INSERT INTO scores (name, moves, time_seconds)
        VALUES (${name}, ${moves}, ${time});
      `;

            return response.status(200).json({ message: 'Score submitted successfully' });
        } catch (error) {
            return response.status(500).json({ error: error.message });
        }
    } else {
        return response.status(405).json({ error: 'Method not allowed' });
    }
}
