// Real API calls for authentication, routed through the API Gateway.
// Backend login only needs email + password (role is returned by the server).

import { apiGet, apiPost } from './apiClient'
import { ROLE_TO_API, API_TO_ROLE } from '../constants'

// selectedRole is the role picked on the Login form. The backend doesn't take
// it as input, but we compare it against the account's real role so the
// dropdown still means something to the user.

export async function loginRequest({ email, password, selectedRole }) {
  // Send credentials to the backend and convert its role enum for the frontend.
  const loginResponse = await apiPost('/users/login', { email, password })
  const registeredRole = API_TO_ROLE[loginResponse.role]

  // Reject login when the selected role does not match the account's real role.
  if (selectedRole && selectedRole !== registeredRole) {
    throw new Error(`This account is registered as "${registeredRole}", not "${selectedRole}".`)
  }

  // Return the user shape expected by AuthContext and the rest of the app.
  return {
    id: loginResponse.id,
    name: loginResponse.name,
    email: loginResponse.email,
    role: registeredRole,
  }
}

export async function signupRequest({ name, email, password, role }) {
  // Convert the frontend role label before creating the backend account.
  const signupResponse = await apiPost('/users', {
    name,
    email,
    password,
    role: ROLE_TO_API[role],
  })

  return signupResponse
}

// Return every user so pages can resolve assignee IDs into readable names.
export function getAllUsers() {
  return apiGet('/users')
}
