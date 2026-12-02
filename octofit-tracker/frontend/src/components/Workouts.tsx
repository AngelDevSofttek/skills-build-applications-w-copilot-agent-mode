import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = { title: string; reason?: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[]>();
  const [error, setError] = useState('');

  useEffect(() => {
    const email = encodeURIComponent('mona@example.com');
    getJson<{ suggestions: WorkoutSuggestion[] }>(`/api/workouts/suggestions/${email}`)
      .then((data) => setSuggestions(data.suggestions))
      .catch(() => setError('Unable to load workout suggestions'));
  }, []);

  if (error) return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." error={error} />;
  if (!suggestions) return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." loading />;
  if (suggestions.length === 0) return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." empty="No workout suggestions" />;

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        <p>Recommend workouts from activity patterns.</p>
        <ul>{suggestions.map((suggestion, index) => (
          <li key={index}>{suggestion.title}{suggestion.reason ? ` - ${suggestion.reason}` : ''}</li>
        ))}</ul>
      </div>
    </section>
  );
}
