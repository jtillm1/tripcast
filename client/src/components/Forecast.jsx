import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { describeWeather } from '../weatherCodes.js';
import { formatDate } from '../dates.js';

export default function Forecast({ tripId, refreshKey }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api
      .getForecast(tripId)
      .then((res) => !cancelled && setData(res))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [tripId, refreshKey]);

  return (
    <section className="card forecast" aria-labelledby="forecast-heading" aria-busy={loading}>
      <h2 id="forecast-heading">Forecast</h2>
      {loading && <p className="status" role="status">Fetching the latest forecast…</p>}
      {error && <p className="alert" role="alert">{error}</p>}
      {!loading && data && (
        <>
          <p className="forecast-note">
            {data.inRange
              ? 'Your trip is within the 16-day forecast window. Here are your travel days:'
              : 'Your trip is outside the 16-day forecast window, so here is the current 7-day outlook:'}
          </p>
          <ul className="forecast-list">
            {data.days.map((day) => {
              const { label, icon } = describeWeather(day.code);
              return (
                <li key={day.date} className="forecast-day">
                  <p className="forecast-date">
                    {formatDate(day.date, { weekday: 'short', month: 'short', day: 'numeric' })}
                  </p>
                  <p className="forecast-icon" aria-hidden="true">{icon}</p>
                  <p className="forecast-label">{label}</p>
                  <p className="forecast-temps">
                    <span aria-label={`High ${Math.round(day.high)} degrees`}>{Math.round(day.high)}°</span>
                    <span className="low" aria-label={`Low ${Math.round(day.low)} degrees`}>
                      {Math.round(day.low)}°
                    </span>
                  </p>
                  {day.precipChance != null && (
                    <p className="forecast-precip">💧 {day.precipChance}%</p>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
