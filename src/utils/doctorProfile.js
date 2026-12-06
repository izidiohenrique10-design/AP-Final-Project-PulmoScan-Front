const STORAGE_KEY = 'pulmoscan:doctor-profiles:v1'

function readProfiles() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return value && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
}

export function getDoctorProfile(doctorId) {
  if (!doctorId) return { specialty: '', bio: '' }
  const profiles = readProfiles()
  return profiles[doctorId] || { specialty: '', bio: '' }
}

export function saveDoctorProfile(doctorId, profile) {
  if (!doctorId) return
  const profiles = readProfiles()
  profiles[doctorId] = {
    specialty: String(profile.specialty || '').trim(),
    bio: String(profile.bio || '').trim(),
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles))
}
