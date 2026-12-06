// Título da página: ícone em destaque + título + subtítulo (+ ação opcional à direita).
export default function PageTitle({ icon: TitleIcon, title, subtitle, action }) {
  return (
    <div className="page-title">
      <span className="page-title__icon">
        <TitleIcon size={30} />
      </span>
      <div className="page-title__text">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action && <div className="page-title__action">{action}</div>}
    </div>
  )
}
