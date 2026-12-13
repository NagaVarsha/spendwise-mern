const money = (n) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function Summary({ summary }) {
  const { total, count, byCategory } = summary;
  return (
    <div>
      <p className="total">{money(total)}</p>
      <p className="muted">{count} {count === 1 ? 'expense' : 'expenses'} in view</p>
      <ul className="bars">
        {byCategory.map((c) => (
          <li key={c.category}>
            <span>{c.category}</span>
            <div className="track"><div className="fill" style={{ width: `${(c.total / total) * 100}%` }} /></div>
            <span>{money(c.total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
