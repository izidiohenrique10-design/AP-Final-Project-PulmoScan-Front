import { AlertIcon } from './Icons.jsx'

// Mensagem de carregamento, erro ou lista vazia.
export default function StateMessage({ kind, children, onRetry }) {
  if (kind === 'loading') {
    return (
      <div className="state" role="status">
        <span className="spinner" aria-hidden="true" />
        <p>{children}</p>
      </div>
    )
  }

  if (kind === 'error') {
    return (
      <div className="state state--error" role="alert">
        <AlertIcon size={28} />
        <p>{children}</p>
        {onRetry && (
          <button type="button" className="button" onClick={onRetry}>
            Tentar novamente
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="state">
      <p>{children}</p>
    </div>
  )
}
