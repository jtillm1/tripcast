import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import TripForm from '../components/TripForm.jsx';
import Forecast from '../components/Forecast.jsx';
import { formatRange, tripStatus } from '../dates.js';

export default function TripDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [forecastKey, setForecastKey] = useState(0);

  useEffect(() => {
    api
      .getTrip(id)
      .then((data) => setTrip(data.trip))
      .catch((err) => setError(err.status === 404 ? 'That trip does not exist.' : err.message));
  }, [id]);

  const handleUpdate = async (values) => {
    const { trip: updated } = await api.updateTrip(id, values);
    setTrip(updated);
    setEditing(false);
    setMessage('Trip updated.');
    setForecastKey((k) => k + 1); // re-fetch forecast in case the city or dates changed
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${trip.title}"? This can't be undone.`)) return;
    try {
      await api.deleteTrip(id);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  if (error) {
    return (
      <>
        <p className="alert" role="alert">{error}</p>
        <Link to="/">← Back to my trips</Link>
      </>
    );
  }
  if (!trip) return <p className="status" role="status">Loading trip…</p>;

  const status = tripStatus(trip.start_date, trip.end_date);

  return (
    <>
      <Link to="/" className="back-link">← All trips</Link>

      <section className="card trip-hero" aria-labelledby="trip-heading">
        <span className={`badge badge-${status.tone}`}>{status.label}</span>
        <h1 id="trip-heading">{trip.title}</h1>
        <p className="trip-place">
          📍 {trip.city}
          {trip.country && <span className="muted">, {trip.country}</span>}
        </p>
        <p className="trip-dates">{formatRange(trip.start_date, trip.end_date)}</p>
        {trip.notes && <p className="trip-notes">{trip.notes}</p>}

        <p className="sr-only" role="status" aria-live="polite">{message}</p>
        {message && <p className="notice" aria-hidden="true">{message}</p>}

        {!editing && (
          <div className="trip-actions">
            <button type="button" className="btn" onClick={() => { setEditing(true); setMessage(''); }}>
              Edit trip
            </button>
            <button type="button" className="btn btn-danger" onClick={handleDelete}>
              Delete trip
            </button>
          </div>
        )}
      </section>

      {editing && (
        <section className="card" aria-labelledby="edit-heading">
          <h2 id="edit-heading">Edit trip</h2>
          <TripForm
            initial={{
              title: trip.title,
              city: trip.city,
              start_date: trip.start_date,
              end_date: trip.end_date,
              notes: trip.notes,
            }}
            submitLabel="Save changes"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
          />
        </section>
      )}

      <Forecast tripId={trip.id} refreshKey={forecastKey} />
    </>
  );
}
