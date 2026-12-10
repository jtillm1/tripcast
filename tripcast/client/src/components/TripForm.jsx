import { useState } from 'react';
import { ApiError } from '../api.js';

const EMPTY = { title: '', city: '', start_date: '', end_date: '', notes: '' };

// Used for both creating (POST) and editing (PUT) a trip.
export default function TripForm({ initial = EMPTY, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState({ ...EMPTY, ...initial });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setFormError('');
    try {
      await onSubmit(values);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.details).length) {
        setErrors(err.details);
      } else {
        setFormError(err.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const field = (name, label, props = {}) => (
    <div className="field">
      <label htmlFor={`trip-${name}`}>{label}</label>
      <input
        id={`trip-${name}`}
        name={name}
        value={values[name]}
        onChange={update}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `trip-${name}-error` : undefined}
        {...props}
      />
      {errors[name] && (
        <p className="field-error" id={`trip-${name}-error`}>{errors[name]}</p>
      )}
    </div>
  );

  return (
    <form className="trip-form" onSubmit={handleSubmit} noValidate>
      {formError && <p className="alert" role="alert">{formError}</p>}
      <div className="form-grid">
        {field('title', 'Trip name', { required: true, maxLength: 100, placeholder: 'Spring break' })}
        {field('city', 'Destination city', { required: true, maxLength: 100, placeholder: 'Charleston' })}
        {field('start_date', 'Start date', { type: 'date', required: true })}
        {field('end_date', 'End date', { type: 'date', required: true, min: values.start_date || undefined })}
      </div>
      <div className="field">
        <label htmlFor="trip-notes">Notes <span className="optional">(optional)</span></label>
        <textarea
          id="trip-notes"
          name="notes"
          rows={3}
          maxLength={2000}
          value={values.notes}
          onChange={update}
          placeholder="Packing list, reservations, ideas…"
        />
        {errors.notes && <p className="field-error">{errors.notes}</p>}
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-ghost-dark" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
