import { useEffect, useState } from 'react'
import Topbar from '../components/Topbar.jsx'
import PageTitle from '../components/PageTitle.jsx'
import StatCard from '../components/StatCard.jsx'
import PatientTable from '../components/PatientTable.jsx'
import StateMessage from '../components/StateMessage.jsx'
import useDebounce from '../hooks/useDebounce.js'
import { Link } from '../router.jsx'
import { getPatients, getPatientStats } from '../services/api.js'
import {
  UsersIcon,
  ExamIcon,
  LungsIcon,
  SearchIcon,
  PlusIcon,
  ChevronIcon,
} from '../components/Icons.jsx'

const PAGE_SIZE = 10

const formatNumber = (value) => (value === null ? '—' : value.toLocaleString('pt-BR'))

export default function Patients() {
  const [searchInput, setSearchInput] = useState('')
  const debouncedSearch = useDebounce(searchInput, 400)

  // A página é guardada junto com a busca a que pertence: ao mudar a busca,
  // volta automaticamente para a página 1 sem precisar de um efeito extra.
  const [pagination, setPagination] = useState({ search: '', page: 0 })
  const page = pagination.search === debouncedSearch ? pagination.page : 0

  const [patients, setPatients] = useState([])
  const [hasNextPage, setHasNextPage] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [stats, setStats] = useState(null)
  const [statsFailed, setStatsFailed] = useState(false)

  // Lista de pacientes: consulta a API a cada mudança de busca/página.
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    // Pede um registro a mais para saber se existe próxima página.
    getPatients({
      offset: page * PAGE_SIZE,
      limit: PAGE_SIZE + 1,
      search: debouncedSearch,
      signal: controller.signal,
    })
      .then((data) => {
        setHasNextPage(data.length > PAGE_SIZE)
        setPatients(data.slice(0, PAGE_SIZE))
        setLoading(false)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setPatients([])
        setHasNextPage(false)
        setError(err.message)
        setLoading(false)
      })

    return () => controller.abort()
  }, [debouncedSearch, page, reloadKey])

  // Cartões informativos: carregados uma vez (e de novo ao tentar reconectar).
  useEffect(() => {
    const controller = new AbortController()
    setStatsFailed(false)

    getPatientStats(controller.signal)
      .then(setStats)
      .catch((err) => {
        if (err.name !== 'AbortError') setStatsFailed(true)
      })

    return () => controller.abort()
  }, [reloadKey])

  const goToPage = (nextPage) => setPagination({ search: debouncedSearch, page: nextPage })
  const statValue = (key) => (stats ? stats[key] : null)
  const hasSearch = debouncedSearch.trim() !== ''

  return (
    <>
      <Topbar crumbs={[{ label: 'Pacientes' }]} />
      <div className="page">
        <PageTitle
          icon={UsersIcon}
          title="Pacientes"
          subtitle="Gerenciamento de pacientes cadastrados no PulmoScan"
          action={
            <Link to="/patients/new" className="button button--teal">
              <PlusIcon size={18} />
              Novo paciente
            </Link>
          }
        />

        <section className="stats-grid" aria-label="Resumo">
          <StatCard
            label="Total de pacientes"
            value={formatNumber(statValue('totalPatients'))}
            icon={UsersIcon}
            tone="blue"
          />
          <StatCard
            label="Pacientes com exames registrados"
            value={formatNumber(statValue('patientsWithExams'))}
            icon={LungsIcon}
            tone="teal"
          />
          <StatCard
            label="Total de exames registrados"
            value={formatNumber(statValue('totalExams'))}
            icon={ExamIcon}
            tone="green"
          />
        </section>
        {statsFailed && <p className="stats-note">Não foi possível carregar os totais.</p>}

        <section className="card">
          <div className="card__toolbar">
            <h2>Lista de pacientes</h2>
            <label className="search-field">
              <SearchIcon size={18} />
              <input
                type="search"
                placeholder="Buscar paciente por nome ou CPF..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                aria-label="Pesquisar paciente por nome ou CPF"
              />
            </label>
          </div>

          {error ? (
            <StateMessage kind="error" onRetry={() => setReloadKey((k) => k + 1)}>
              {error}
            </StateMessage>
          ) : loading ? (
            <StateMessage kind="loading">Carregando pacientes…</StateMessage>
          ) : patients.length === 0 ? (
            <StateMessage kind="empty">
              {hasSearch
                ? 'Nenhum paciente encontrado para essa pesquisa.'
                : 'Nenhum paciente cadastrado.'}
            </StateMessage>
          ) : (
            <PatientTable patients={patients} />
          )}

          {!error && (page > 0 || hasNextPage) && (
            <div className="pagination">
              <button
                type="button"
                className="button"
                onClick={() => goToPage(page - 1)}
                disabled={page === 0 || loading}
              >
                <ChevronIcon direction="left" size={16} />
                Anterior
              </button>
              <span>Página {page + 1}</span>
              <button
                type="button"
                className="button"
                onClick={() => goToPage(page + 1)}
                disabled={!hasNextPage || loading}
              >
                Próxima
                <ChevronIcon size={16} />
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
