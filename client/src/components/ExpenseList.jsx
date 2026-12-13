const money = (n) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ExpenseList({ expenses, loading, onEdit, onDelete }) {
  if (loading) return <p className="muted">Loading expenses…</p>;
  if (!expenses.length) return <p className="muted">No expenses match. Add your first one using the form above.</p>;

  return (
    <ul className="list">
      {expenses.map((e) => (
        <li key={e._id}>
          <div>
            <strong>{e.title}</strong>
            <span className="muted">{e.category} · {new Date(e.date).toLocaleDateString('en-IN')}{e.note ? ` · ${e.note}` : ''}</span>
          </div>
          <div className="amount">{money(e.amount)}</div>
          <div className="actions">
            <button className="ghost" onClick={() => onEdit(e)}>Edit</button>
            <button className="danger" onClick={() => onDelete(e._id)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
