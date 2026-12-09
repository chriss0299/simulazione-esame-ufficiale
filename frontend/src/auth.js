export function saveUser(user) {
  localStorage.setItem('user', JSON.stringify(user))
}

export function saveSession({ token, user }) {
  localStorage.setItem('token', token)
  saveUser(user)
}

export function clearSession() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

export function readToken() {
  return localStorage.getItem('token')
}

export function readUser() {
  try {
    return readToken() ? JSON.parse(localStorage.getItem('user')) : null
  } catch {
    return null
  }
}
