import { useState } from 'react';

const today = () => new Date().toISOString().slice(0, 10);

export default function ExpenseForm({ categories, initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    amount: initial?.amount ?? '',
    category: initial?.category || 'Other',
    date: initial ? initial.date.slice(0, 10) : today(),
    note: initial?.note || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Client-side validation mirrors the server rules for fast feedback
  const validate = () => {
    if (form.title.trim().length < 2) return 'Title must be at least 2 characters';
    if (!(Number(form.amount) > 0)) return 'Amount must be greater than 0';
    return '';
  };

  const submit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);
    setBusy(true);
    setError('');
    try {
      await onSave({ ...form, title: form.title.trim(), amount: Number(form.amount) });
      if (!initial) setForm({ title: '', amount: '', category: 'Other', date: today(), note: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="form">
      <label>Title
        <input value={form.title} onChange={set('title')} placeholder="e.g. Metro card top-up" maxLength={100} />
      </label>
      <div className="row">
        <label>Amount (₹)
          <input type="number" step="0.01" min="0" value={form.amount} onChange={set('amount')} />
        </label>
        <label>Date
          <input type="date" value={form.date} onChange={set('date')} />
        </label>
      </div>
      <label>Category
        <select value={form.category} onChange={set('category')}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>Note (optional)
        <input value={form.note} onChange={set('note')} maxLength={300} />
      </label>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="row">
        <button className="primary" disabled={busy}>{busy ? 'Saving…' : initial ? 'Save changes' : 'Add expense'}</button>
        {initial && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
