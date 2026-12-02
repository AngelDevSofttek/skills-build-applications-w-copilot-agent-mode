import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>();
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch(() => setError('Unable to load leaderboard'));
  }, []);

  if (error) return <CapabilityCard title="Leaderboard" description="Compare team point totals." error={error} />;
  if (!leaderboard) return <CapabilityCard title="Leaderboard" description="Compare team point totals." loading />;
  if (leaderboard.length === 0) return <CapabilityCard title="Leaderboard" description="Compare team point totals." empty="No leaderboard rankings yet" />;

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Leaderboard</h2>
        <p>Compare team point totals.</p>
        <ol>{leaderboard.map((entry) => <li key={entry.teamName}>{entry.teamName}: {entry.totalPoints}</li>)}</ol>
      </div>
    </section>
  );
}
