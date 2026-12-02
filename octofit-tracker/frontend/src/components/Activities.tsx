import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes?: number; points?: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>();
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch(() => setError('Unable to load activities'));
  }, []);

  if (error) return <CapabilityCard title="Activities" description="Track student activity minutes and points." error={error} />;
  if (!activities) return <CapabilityCard title="Activities" description="Track student activity minutes and points." loading />;
  if (activities.length === 0) return <CapabilityCard title="Activities" description="Track student activity minutes and points." empty="No activities yet" />;

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Activities</h2>
        <p>Track student activity minutes and points.</p>
        <ul>{activities.map((activity, index) => (
          <li key={index}>{activity.type} - {activity.minutes ?? 0} minutes, {activity.points ?? 0} points</li>
        ))}</ul>
      </div>
    </section>
  );
}
