export default function Filters({ filters, categories, onChange }) {
  const set = (k) => (e) => onChange({ ...filters, [k]: e.target.value });
  return (
    <div className="filters">
      <input placeholder="Search title" value={filters.q} onChange={set('q')} />
      <select value={filters.category} onChange={set('category')}>
        <option value="">All categories</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
      <input type="date" value={filters.from} onChange={set('from')} aria-label="From date" />
      <input type="date" value={filters.to} onChange={set('to')} aria-label="To date" />
    </div>
  );
}
