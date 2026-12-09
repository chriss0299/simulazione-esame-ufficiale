import { clearSession, readToken } from './auth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

async function call(path, { method = 'GET', data, token } = {}) {
  let response
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: {
        ...(data && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: data && JSON.stringify(data),
    })
  } catch {
    throw new Error("Impossibile contattare il server: l'API è avviata?")
  }

  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(body.error ?? 'Errore imprevisto')
    error.status = response.status
    throw error
  }
  return body
}

const postPublic = (path, data) => call(path, { method: 'POST', data })

export async function callProtected(path, options) {
  const token = readToken()
  try {
    return await call(path, { ...options, token })
  } catch (err) {
    if (err.status === 401 && readToken() === token) {
      clearSession()
      window.location.replace('/login?expired=1')
    }
    throw err
  }
}

function query(params) {
  const search = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  )
  return search.size ? `?${search}` : ''
}

export const login = (data) => postPublic('/utenti/login', data)
export const register = (data) => postPublic('/utenti/register', data)
export const getProfile = () => callProtected('/utenti/me')
export const listStudents = () => callProtected('/utenti')

export const listCategories = () => callProtected('/categorie')

export const listCourses = (filters = {}) => callProtected(`/corsi${query(filters)}`)
export const createCourse = (data) => callProtected('/corsi', { method: 'POST', data })
export const updateCourse = (id, data) => callProtected(`/corsi/${id}`, { method: 'PUT', data })
export const deactivateCourse = (id) => callProtected(`/corsi/${id}/disattiva`, { method: 'PUT' })
export const activateCourse = (id) => callProtected(`/corsi/${id}/attiva`, { method: 'PUT' })
export const deleteCourse = (id) => callProtected(`/corsi/${id}`, { method: 'DELETE' })

export const listAssignments = (filters = {}) => callProtected(`/assegnazioni-corsi${query(filters)}`)
export const createAssignment = (data) => callProtected('/assegnazioni-corsi', { method: 'POST', data })
export const updateAssignment = (id, data) => callProtected(`/assegnazioni-corsi/${id}`, { method: 'PUT', data })
export const completeAssignment = (id) => callProtected(`/assegnazioni-corsi/${id}/completa`, { method: 'PUT' })
export const cancelAssignment = (id) => callProtected(`/assegnazioni-corsi/${id}/annulla`, { method: 'PUT' })
export const deleteAssignment = (id) => callProtected(`/assegnazioni-corsi/${id}`, { method: 'DELETE' })

export const getStatistics = (filters = {}) => callProtected(`/statistiche/academy${query(filters)}`)
