import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import TripForm from '../components/TripForm.jsx';
import { formatRange, tripStatus } from '../dates.js';

export default function TripsPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');

  const loadTrips = () => {
    setLoading(true);
    api
      .listTrips()
      .then((data) => setTrips(data.trips))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(loadTrips, []);

  const handleCreate = async (values) => {
    const { trip } = await api.createTrip(values);
    setTrips((prev) =>
      [...prev, trip].sort((a, b) => a.start_date.localeCompare(b.start_date) || a.id - b.id)
    );
    setShowForm(false);
    setMessage(`Added "${trip.title}" to ${trip.city}.`);
  };

  const handleDelete = async (trip) => {
    if (!window.confirm(`Delete "${trip.title}"? This can't be undone.`)) return;
    try {
      await api.deleteTrip(trip.id);
      setTrips((prev) => prev.filter((t) => t.id !== trip.id));
      setMessage(`Deleted "${trip.title}".`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>My trips</h1>
        {!showForm && (
          <button type="button" className="btn btn-primary" onClick={() => { setShowForm(true); setMessage(''); }}>
            + New trip
          </button>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">{message}</p>
      {message && <p className="notice" aria-hidden="true">{message}</p>}
      {error && <p className="alert" role="alert">{error}</p>}

      {showForm && (
        <section className="card" aria-labelledby="new-trip-heading">
          <h2 id="new-trip-heading">Plan a new trip</h2>
          <TripForm submitLabel="Save trip" onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </section>
      )}

      {loading ? (
        <p className="status" role="status">Loading your trips…</p>
      ) : trips.length === 0 ? (
        !showForm && (
          <div className="empty card">
            <p className="empty-icon" aria-hidden="true">🗺️</p>
            <h2>No trips yet</h2>
            <p>Add your first trip to see its forecast.</p>
          </div>
        )
      ) : (
        <ul className="trip-grid" aria-label="Your trips">
          {trips.map((trip) => {
            const status = tripStatus(trip.start_date, trip.end_date);
            return (
              <li key={trip.id} className="card trip-card">
                <span className={`badge badge-${status.tone}`}>{status.label}</span>
                <h2 className="trip-title">
                  <Link to={`/trips/${trip.id}`}>{trip.title}</Link>
                </h2>
                <p className="trip-place">
                  📍 {trip.city}
                  {trip.country && <span className="muted">, {trip.country}</span>}
                </p>
                <p className="trip-dates">{formatRange(trip.start_date, trip.end_date)}</p>
                <div className="trip-actions">
                  <Link to={`/trips/${trip.id}`} className="btn btn-small">
                    View forecast<span className="sr-only"> for {trip.title}</span>
                  </Link>
                  <button type="button" className="btn btn-small btn-danger" onClick={() => handleDelete(trip)}>
                    Delete<span className="sr-only"> {trip.title}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
