import { CheckCircleIcon, VirusIcon } from './Icons.jsx'
import { formatConfidence } from '../utils/format.js'

// Resultado da IA: "COVID-19" (vermelho) ou "Não COVID-19" (verde) + confiança (0 a 1).
export default function ResultBadge({ result, confidence }) {
  const positive = result === 'COVID-19'
  const ResultIcon = positive ? VirusIcon : CheckCircleIcon

  return (
    <div className={`result-badge ${positive ? 'result-badge--positive' : 'result-badge--negative'}`}>
      <strong>
        <ResultIcon size={22} />
        {result}
      </strong>
      <span>
        Confiança: <b>{formatConfidence(confidence)}</b>
      </span>
    </div>
  )
}
