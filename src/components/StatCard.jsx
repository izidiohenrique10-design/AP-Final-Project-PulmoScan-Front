// Cartão informativo. `tone` escolhe a cor do ícone: blue | teal | green.
export default function StatCard({ label, value, icon: CardIcon, tone = 'blue' }) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      <span className="stat-card__icon">
        <CardIcon size={24} />
      </span>
      <div>
        <span className="stat-card__label">{label}</span>
        <strong className="stat-card__value">{value}</strong>
      </div>
    </div>
  )
}
