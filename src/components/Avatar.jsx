import { useState } from 'react'
import { getPhotoUrl } from '../services/api.js'
import { StethoscopeIcon, UserIcon } from './Icons.jsx'

// Foto de paciente/médico; sem foto (ou se falhar ao carregar) mostra um ícone.
// size: sm | md | xl     kind: patient | doctor
export default function Avatar({ photoPath, name, size = 'md', kind = 'patient' }) {
  const [failed, setFailed] = useState(false)
  const url = getPhotoUrl(photoPath)
  const iconSize = { sm: 18, md: 20, xl: 52 }[size]

  if (!url || failed) {
    const FallbackIcon = kind === 'doctor' ? StethoscopeIcon : UserIcon
    return (
      <span className={`avatar avatar--${size} avatar--placeholder`} aria-hidden="true">
        <FallbackIcon size={iconSize} />
      </span>
    )
  }

  return (
    <img
      className={`avatar avatar--${size}`}
      src={url}
      alt={`Foto de ${name}`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
