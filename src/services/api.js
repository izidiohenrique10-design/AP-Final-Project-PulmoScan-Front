// Toda a comunicação com o backend FastAPI fica neste arquivo.

export const API_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '')

// Limite máximo aceito pelo backend nas listagens (Query le=100).
const MAX_LIMIT = 100

/** Erro com mensagem legível e, quando possível, erros associados aos campos. */
export class ApiError extends Error {
  constructor(message, fields = {}) {
    super(message)
    this.name = 'ApiError'
    this.fields = fields
  }
}

const FIELD_LABELS = {
  name: 'Nome',
  cpf: 'CPF',
  age: 'Idade',
  birth_date: 'Data de nascimento',
  sex: 'Sexo',
  gender: 'Sexo',
  doctor_id: 'Médico responsável',
  title: 'Título',
  history: 'Histórico / observações',
}

function explainValidationItem(item) {
  const location = Array.isArray(item.loc) ? item.loc : []
  const field = String(location[location.length - 1] ?? '')
  const label = FIELD_LABELS[field] || (field ? field.replaceAll('_', ' ') : 'Campo')
  const msg = String(item.msg || 'Valor inválido').replace(/^Value error,\\s*/i, '')
  const lower = msg.toLowerCase()

  if (lower.includes('field required') || lower.includes('missing')) return { field, message: `${label}: campo obrigatório. Preencha esta informação.` }
  if (field === 'cpf' || lower.includes('cpf')) return { field: 'cpf', message: 'CPF inválido. Confira os 11 dígitos e os dígitos verificadores.' }
  if (field === 'age' || lower.includes('age') || lower.includes('idade')) return { field: 'age', message: 'Idade inválida. Confira a idade informada.' }
  if (field === 'name' || lower.includes('name') || lower.includes('nome')) return { field: 'name', message: 'Nome inválido. Informe pelo menos 2 caracteres.' }
  if (field === 'doctor_id') return { field: 'doctor_id', message: 'Selecione um médico responsável válido.' }
  if (field === 'birth_date') return { field: 'birth_date', message: 'Data de nascimento inválida ou não informada.' }
  return { field, message: `${label}: ${msg}` }
}

/** Converte respostas de validação do FastAPI em mensagens específicas. */
async function readErrorDetail(response) {
  try {
    const body = await response.json()
    if (Array.isArray(body.detail)) {
      const parsed = body.detail.map(explainValidationItem)
      const fields = Object.fromEntries(parsed.filter((e) => e.field).map((e) => [e.field, e.message]))
      return new ApiError(parsed.map((e) => e.message).join(' '), fields)
    }
    if (typeof body.detail === 'string') {
      const detail = body.detail
      const lower = detail.toLowerCase()
      if (lower.includes('cpf')) return new ApiError('Erro na validação do CPF. Confira os números digitados.', { cpf: 'CPF inválido. Confira os números digitados.' })
      if (lower.includes('médico') || lower.includes('medico') || lower.includes('doctor')) return new ApiError('Erro no médico responsável. Verifique se o médico está cadastrado e ativo.', { doctor_id: 'Médico responsável inválido.' })
      if (lower.includes('already exists') || lower.includes('unique')) return new ApiError('Já existe um cadastro com esses dados. Verifique o CPF.')
      return new ApiError(detail)
    }
  } catch (error) {
    if (error instanceof ApiError) return error
  }
  return new ApiError(`A API respondeu com erro ${response.status}.`)
}

async function request(path, { params = {}, method = 'GET', body, signal } = {}) {
  const url = new URL(`${API_URL}${path}`)
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value)
    }
  })

  const options = { method, signal }
  if (body !== undefined) {
    if (body instanceof FormData) {
      options.body = body // O navegador define o boundary do multipart automaticamente.
    } else {
      options.headers = { 'Content-Type': 'application/json' }
      options.body = JSON.stringify(body)
    }
  }

  let response
  try {
    response = await fetch(url, options)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(
      `Não foi possível conectar à API em ${API_URL}. Verifique se o servidor FastAPI está em execução.`,
    )
  }

  if (!response.ok) throw await readErrorDetail(response)
  // FastAPI responde HTTP 204 nas exclusões; não existe corpo JSON para interpretar.
  if (response.status === 204) return null
  return response.json()
}

/** Percorre uma listagem paginada (limit máximo de 100) e devolve todos os itens. */
async function fetchAllPages(path, signal) {
  const items = []
  let offset = 0
  while (true) {
    const page = await request(path, { params: { offset, limit: MAX_LIMIT }, signal })
    items.push(...page)
    if (page.length < MAX_LIMIT) return items
    offset += MAX_LIMIT
  }
}

// ---------- Pacientes ----------

/** GET /patients/ — pesquisa feita pela própria API (parâmetro `search`). */
export function getPatients({ offset = 0, limit = 10, search, doctorId, signal } = {}) {
  return request('/patients/', {
    params: { offset, limit, search: search?.trim(), doctor_id: doctorId },
    signal,
  })
}

/** GET /patients/{id} — inclui `exams` (mais recente primeiro) e `doctor`. */
export function getPatient(patientId, signal) {
  return request(`/patients/${patientId}`, { signal })
}

/** POST /patients/ — body: name, birth_date, sex, age, cpf, history, doctor_id. */
export function createPatient(data) {
  return request('/patients/', { method: 'POST', body: data })
}

/** PATCH /patients/{id} — atualização parcial dos dados do paciente. */
export function updatePatient(patientId, data) {
  return request(`/patients/${encodeURIComponent(patientId)}`, { method: 'PATCH', body: data })
}

/** DELETE /patients/{id} — exclusão lógica (soft delete) no backend. */
export function deletePatient(patientId) {
  return request(`/patients/${encodeURIComponent(patientId)}`, { method: 'DELETE' })
}

/**
 * O backend não tem rota de totais, então os cartões são calculados
 * percorrendo GET /patients/ (sem filtro) em páginas de 100 registros.
 */
export async function getPatientStats(signal) {
  const patients = await fetchAllPages('/patients/', signal)
  return {
    totalPatients: patients.length,
    patientsWithExams: patients.filter((p) => p.exams_count > 0).length,
    totalExams: patients.reduce((sum, p) => sum + p.exams_count, 0),
  }
}

// ---------- Médicos ----------

/** GET /doctors/ — todas as páginas (sem filtro de busca, ver observação em Doctors.jsx). */
export function getAllDoctors(signal) {
  return fetchAllPages('/doctors/', signal)
}

/** GET /doctors/{id} — inclui `patients` (PatientSummary). */
export function getDoctor(doctorId, signal) {
  return request(`/doctors/${doctorId}`, { signal })
}

/** POST /doctors/ — body: name, age, title. A credencial é gerada pelo backend. */
export function createDoctor(data) {
  return request('/doctors/', { method: 'POST', body: data })
}

/** PATCH /doctors/{id} — atualização parcial dos dados do médico. */
export function updateDoctor(doctorId, data) {
  return request(`/doctors/${encodeURIComponent(doctorId)}`, { method: 'PATCH', body: data })
}

/** DELETE /doctors/{id} — exclusão lógica (soft delete) no backend. */
export function deleteDoctor(doctorId) {
  return request(`/doctors/${encodeURIComponent(doctorId)}`, { method: 'DELETE' })
}

// ---------- Fotos de perfil (multipart/form-data) ----------

async function uploadProfilePhoto(resource, id, file) {
  const formData = new FormData()
  formData.append('file', file)
  return request(`/${resource}/${encodeURIComponent(id)}/photo`, { method: 'PUT', body: formData })
}

export function uploadPatientPhoto(patientId, file) {
  return uploadProfilePhoto('patients', patientId, file)
}

export function uploadDoctorPhoto(doctorId, file) {
  return uploadProfilePhoto('doctors', doctorId, file)
}

export function deletePatientPhoto(patientId) {
  return request(`/patients/${encodeURIComponent(patientId)}/photo`, { method: 'DELETE' })
}

export function deleteDoctorPhoto(doctorId) {
  return request(`/doctors/${encodeURIComponent(doctorId)}/photo`, { method: 'DELETE' })
}

// ---------- Arquivos ----------

/** Caminhos como "uploads/patients/<uuid>.jpg" viram URLs completas. */
export function getPhotoUrl(path) {
  if (!path) return null
  return `${API_URL}/${path.replace(/^\/+/, '')}`
}


// ---------- Exames ----------

/** GET /exams/?patient_id=... — exames ativos do paciente. */
export function getPatientExams(patientId, signal) {
  return request('/exams/', { params: { patient_id: patientId, limit: 100 }, signal })
}

/** POST /exams/ — multipart: patient_id, doctor_id, file e observations. */
export function createExam({ patientId, doctorId, file, observations }) {
  const form = new FormData()
  form.append('patient_id', patientId)
  form.append('doctor_id', doctorId)
  form.append('file', file)
  if (observations?.trim()) form.append('observations', observations.trim())
  return request('/exams/', { method: 'POST', body: form })
}

/** POST /exams/predict — classifica a imagem sem salvar o exame. */
export function predictExam(file) {
  const form = new FormData()
  form.append('file', file)
  return request('/exams/predict', { method: 'POST', body: form })
}

/** PATCH /exams/{id} — atualiza as observações do exame. */
export function updateExam(examId, data) {
  return request(`/exams/${encodeURIComponent(examId)}`, { method: 'PATCH', body: data })
}

/** DELETE /exams/{id} — exclusão lógica do exame. */
export function deleteExam(examId) {
  return request(`/exams/${encodeURIComponent(examId)}`, { method: 'DELETE' })
}

/** GET /exams/ — percorre todas as páginas para montar o painel geral. */
export function getAllExams(signal) {
  return fetchAllPages('/exams/', signal)
}
