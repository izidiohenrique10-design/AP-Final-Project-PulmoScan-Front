import Avatar from './Avatar.jsx'
import { FolderIcon } from './Icons.jsx'
import { Link } from '../router.jsx'
import { doctorLabel } from '../utils/format.js'

export default function PatientTable({ patients }) {
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Foto</th>
            <th>Nome</th>
            <th>CPF</th>
            <th>Idade</th>
            <th>Sexo</th>
            <th>Médico responsável</th>
            <th className="num">Exames</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((patient) => (
            <tr key={patient.id}>
              <td>
                <Avatar photoPath={patient.photo_path} name={patient.name} />
              </td>
              <td className="data-table__name">{patient.name}</td>
              <td className="nowrap">{patient.cpf}</td>
              <td className="nowrap">{patient.age} anos</td>
              <td>{patient.gender ?? patient.sex}</td>
              <td>{doctorLabel(patient.doctor)}</td>
              <td className="num">{patient.exams_count}</td>
              <td>
                <Link to={`/patients/${patient.id}`} className="button button--small">
                  <FolderIcon size={16} />
                  Ficha
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
