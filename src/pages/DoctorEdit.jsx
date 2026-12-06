import { useState } from 'react'
import Topbar from '../components/Topbar.jsx'
import PageTitle from '../components/PageTitle.jsx'
import ProfilePhotoPicker from '../components/ProfilePhotoPicker.jsx'
import StateMessage from '../components/StateMessage.jsx'
import Segmented from '../components/Segmented.jsx'
import useFetch from '../hooks/useFetch.js'
import { Link, navigate } from '../router.jsx'
import { getDoctor, updateDoctor, uploadDoctorPhoto, deleteDoctorPhoto } from '../services/api.js'
import { UserIcon, CalendarIcon, SaveIcon, AlertIcon } from '../components/Icons.jsx'
import { getDoctorProfile, saveDoctorProfile } from '../utils/doctorProfile.js'

const TITLES = [{value:'Dr.',label:'Dr.'},{value:'Dra.',label:'Dra.'}]
export default function DoctorEdit({ doctorId }) {
  const { data: doctor, loading, error, reload } = useFetch(signal => getDoctor(doctorId, signal), [doctorId])
  const [form, setForm] = useState(null)
  const [photo, setPhoto] = useState(null)
  const [removePhoto, setRemovePhoto] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  if (loading) return <div className="page"><StateMessage kind="loading">Carregando médico…</StateMessage></div>
  if (error) return <div className="page"><StateMessage kind="error" onRetry={reload}>{error}</StateMessage></div>
  if (!doctor) return null
  const values = form || { name: doctor.name, age: String(doctor.age), title: doctor.title, ...getDoctorProfile(doctor.id) }
  const set = (key,value) => setForm(old => ({...(old || values),[key]:value}))
  async function submit(e) {
    e.preventDefault()
    const found = {}
    if (values.name.trim().length < 2) found.name = 'Nome inválido: informe pelo menos 2 caracteres.'
    const age = Number(values.age)
    if (!Number.isInteger(age) || age < 21 || age > 99) found.age = 'Idade inválida: deve estar entre 21 e 99 anos.'
    setErrors(found); setMessage('')
    if (Object.keys(found).length) return
    setSaving(true)
    try {
      await updateDoctor(doctorId,{name:values.name.trim(),age,title:values.title})
      saveDoctorProfile(doctorId, { specialty: values.specialty, bio: values.bio })
      if (photo) await uploadDoctorPhoto(doctorId,photo)
      else if (removePhoto) await deleteDoctorPhoto(doctorId)
      navigate(`/doctors/${doctorId}`)
    } catch(err) { setMessage(err.message); setErrors(err.fields || {}); setSaving(false) }
  }
  return <>
    <Topbar backTo={`/doctors/${doctorId}`} crumbs={[{label:'Médicos',to:'/doctors'},{label:doctor.name,to:`/doctors/${doctorId}`},{label:'Atualizar'}]} />
    <form className="page" onSubmit={submit} noValidate>
      <PageTitle icon={UserIcon} title="Atualizar médico" subtitle="Edite os dados e gerencie a foto de perfil."/>
      <section className="card form-card">
        {message && <div className="alert alert--error" role="alert"><AlertIcon size={18}/>{message}</div>}
        <div className="field"><span className="field__label">Foto de perfil</span>
          <ProfilePhotoPicker name={values.name} kind="doctor" file={photo} onChange={f=>{setPhoto(f);setRemovePhoto(false)}} photoPath={removePhoto ? null : doctor.photo_path} onRemovePhoto={()=>{setRemovePhoto(true);setPhoto(null)}}/>
          {removePhoto && <span className="field__hint">A foto atual será excluída ao salvar.</span>}
        </div>
        <div className="field"><label className="field__label">Nome completo<input className="plain-input" value={values.name} onChange={e=>set('name',e.target.value)}/></label>{errors.name && <span className="field__error">{errors.name}</span>}</div>
        <div className="form-row">
          <div className="field"><span className="field__label">Título</span><Segmented name="title" label="Título" options={TITLES} value={values.title} onChange={v=>set('title',v)}/></div>
          <div className="field"><label className="field__label">Idade<input className="plain-input" type="number" min="21" max="99" value={values.age} onChange={e=>set('age',e.target.value)}/></label>{errors.age && <span className="field__error">{errors.age}</span>}</div>
        </div>
        <div className="field"><label className="field__label">Especialidade médica<input className="plain-input" type="text" maxLength={100} placeholder="Ex.: Radiologia e diagnóstico por imagem" value={values.specialty || ''} onChange={e=>set('specialty',e.target.value)}/></label></div>
        <div className="field"><label className="field__label">Breve apresentação profissional<textarea className="plain-input doctor-bio-input" rows={4} maxLength={500} placeholder="Descreva brevemente a atuação e experiência profissional." value={values.bio || ''} onChange={e=>set('bio',e.target.value)}/></label><span className="field__counter">{(values.bio || '').length}/500 caracteres</span></div>
        <p className="field__hint">A credencial continua sendo gerada e mantida automaticamente pelo sistema.</p>
      </section>
      <div className="form-actions"><Link className="button" to={`/doctors/${doctorId}`}>Cancelar</Link><button className="button button--primary" disabled={saving}><SaveIcon size={18}/>{saving?'Salvando…':'Salvar alterações'}</button></div>
    </form>
  </>
}
