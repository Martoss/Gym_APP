// Dátová vrstva: Supabase (nahrádza claude.use('db') z referencie)
import { createClient } from '@supabase/supabase-js'

export const MET_KEYS = ['weight', 'waist', 'hips', 'chest', 'biceps', 'thigh', 'fat']

let sb = null
let channel = null

export function initDb(url, key, { native = false } = {}) {
  sb = createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: !native },
  })
  return sb
}

/* ---------- auth ---------- */
export async function getSession() {
  const { data } = await sb.auth.getSession()
  return data.session
}
export const onAuth = cb => sb.auth.onAuthStateChange((ev, session) => cb(ev, session))
export async function signIn(email, password) {
  const { data, error } = await sb.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data.session
}
export async function signUp(email, password) {
  const { data, error } = await sb.auth.signUp({ email, password })
  if (error) throw error
  return data.session // null = treba potvrdiť e-mail
}
export const signOut = () => sb.auth.signOut()

/** Je prihlásený používateľ v allowed_emails? (RLS vráti riadok len členom) */
export async function isMember() {
  const { data, error } = await sb.from('allowed_emails').select('email').limit(1)
  if (error) throw error
  return data.length > 0
}

/* ---------- mapovanie ---------- */
const num = v => (v == null || v === '' ? null : Number(v))
const wFromDb = r => ({
  id: r.id, date: r.date, who: r.who || [], type: r.type, minutes: r.minutes, intensity: r.intensity,
  exercises: Array.isArray(r.exercises) ? r.exercises : [], paidBy: r.paid_by || '', paid: num(r.paid_amount), note: r.note || '',
})
const wToDb = w => ({
  date: w.date, who: w.who, type: w.type, minutes: w.minutes, intensity: w.intensity, exercises: w.exercises,
  paid_by: w.paidBy || null, paid_amount: w.paid ?? null, note: w.note || '',
})
const mFromDb = r => {
  const m = { id: r.id, date: r.date, who: r.who, note: r.note || '' }
  MET_KEYS.forEach(k => (m[k] = num(r[k])))
  return m
}
const mToDb = m => {
  const o = { date: m.date, who: m.who, note: m.note || '' }
  MET_KEYS.forEach(k => (o[k] = m[k] ?? null))
  return o
}
const check = ({ data, error }) => { if (error) throw error; return data }

/* ---------- tabuľky ---------- */
export async function listPeople() {
  return check(await sb.from('people').select('name,color').order('created_at'))
}
export async function addPerson(name, color) {
  const { error } = await sb.from('people').insert({ name, color })
  if (error && error.code !== '23505') throw error // duplicita nevadí
}

export async function listWorkouts() {
  return check(await sb.from('workouts').select('*').order('date')).map(wFromDb)
}
export async function saveWorkout(w, id) {
  const row = wToDb(w)
  if (id) check(await sb.from('workouts').update(row).eq('id', id).select('id'))
  else check(await sb.from('workouts').insert(row).select('id'))
}
// Mazanie overí, že sa naozaj niečo zmazalo (RLS by inak potichu nezmazala nič)
const gone = rows => { if (!rows || !rows.length) throw new Error('Záznam sa nepodarilo zmazať – možno už neexistuje alebo nemáš prístup.') }
export async function deleteWorkout(id) {
  gone(check(await sb.from('workouts').delete().eq('id', id).select('id')))
}

export async function listMeasures() {
  return check(await sb.from('measures').select('*').order('date')).map(mFromDb)
}
export async function saveMeasure(m, id) {
  const row = mToDb(m)
  if (id) check(await sb.from('measures').update(row).eq('id', id).select('id'))
  else check(await sb.from('measures').insert(row).select('id'))
}
export async function deleteMeasure(id) {
  gone(check(await sb.from('measures').delete().eq('id', id).select('id')))
}

export async function savePlan(data) {
  check(await sb.from('plans').upsert({ id: 'main', data }).select('id'))
}

export async function getPlan() {
  const { data, error } = await sb.from('plans').select('data').eq('id', 'main').maybeSingle()
  if (error) throw error
  return data ? data.data : null
}

/* ---------- realtime ---------- */
export function subscribe(onChange) {
  unsubscribe()
  channel = sb.channel('td-live')
  for (const table of ['workouts', 'measures', 'plans', 'people']) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => onChange(table))
  }
  channel.subscribe(status => onChange('_status', status))
}
export function unsubscribe() {
  if (channel) { sb.removeChannel(channel); channel = null }
}
