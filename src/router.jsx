import { useEffect, useState } from 'react'

// Roteamento mínimo baseado em hash (#/patients/new), sem biblioteca externa.

const currentPath = () => window.location.hash.replace(/^#/, '') || '/dashboard'

export function useRoute() {
  const [path, setPath] = useState(currentPath)

  useEffect(() => {
    const onChange = () => setPath(currentPath())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return path
}

export function navigate(path) {
  window.location.hash = path
}

export function Link({ to, children, ...props }) {
  return (
    <a href={`#${to}`} {...props}>
      {children}
    </a>
  )
}
