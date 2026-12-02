import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members?: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>();
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch(() => setError('Unable to load teams'));
  }, []);

  if (error) return <CapabilityCard title="Teams" description="Manage teams and members." error={error} />;
  if (!teams) return <CapabilityCard title="Teams" description="Manage teams and members." loading />;
  if (teams.length === 0) return <CapabilityCard title="Teams" description="Manage teams and members." empty="No teams yet" />;

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        <p>Manage teams and members.</p>
        <ul>{teams.map((team, index) => <li key={index}>{team.name}</li>)}</ul>
      </div>
    </section>
  );
}
