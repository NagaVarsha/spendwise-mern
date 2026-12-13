import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Summary from './components/Summary';
import Filters from './components/Filters';

export default function App() {
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ total: 0, count: 0, byCategory: [] });
  const [filters, setFilters] = useState({ category: '', q: '', from: '', to: '' });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const [list, sum] = await Promise.all([api.list(filters), api.summary(filters)]);
      setExpenses(list);
      setSummary(sum);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { api.categories().then(setCategories).catch((e) => setError(e.message)); }, []);
  useEffect(() => { load(); }, [load]);

  const save = async (data) => {
    if (editing) await api.update(editing._id, data);
    else await api.create(data);
    setEditing(null);
    await load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try { await api.remove(id); await load(); } catch (e) { setError(e.message); }
  };

  return (
    <main className="shell">
      <header>
        <h1>SpendWise</h1>
        <p>Log what you spend, see where it goes.</p>
      </header>

      {error && <div className="banner" role="alert">{error}</div>}

      <div className="grid">
        <section className="panel">
          <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>
          <ExpenseForm
            key={editing?._id || 'new'}
            categories={categories}
            initial={editing}
            onSave={save}
            onCancel={() => setEditing(null)}
          />
        </section>

        <section className="panel">
          <h2>Spending summary</h2>
          <Summary summary={summary} />
        </section>
      </div>

      <section className="panel">
        <h2>Expenses</h2>
        <Filters filters={filters} categories={categories} onChange={setFilters} />
        <ExpenseList expenses={expenses} loading={loading} onEdit={setEditing} onDelete={remove} />
      </section>
    </main>
  );
}
