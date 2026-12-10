import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="empty card">
      <p className="empty-icon" aria-hidden="true">🧭</p>
      <h1>Page not found</h1>
      <p>
        <Link to="/">Go back to your trips</Link>
      </p>
    </div>
  );
}
