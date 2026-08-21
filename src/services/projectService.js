// Real API calls for projects, routed through the API Gateway.
import { apiGet, apiPost, apiPut, apiDelete } from './apiClient'

// Convert one backend project into the simpler shape used by React components.
function convertApiProjectToFrontendProject(apiProject) {
  return {
    id: apiProject.projectId,
    name: apiProject.projectName,
    ownerId: apiProject.productOwnerId,
    startDate: apiProject.startDate,
    endDate: apiProject.endDate,
  }
}

// Only the projects owned by this Project Owner - used on their dashboard
// and forms so they never see or pick another owner's projects.
export async function getProjectsByOwnerId(ownerId) {
  const apiProjects = await apiGet(`/projects/owner/${ownerId}`)
  return apiProjects.map(convertApiProjectToFrontendProject)
}

// Create a project using backend field names, then convert the response.
export async function createProject({ name, ownerId, startDate, endDate }) {
  const apiProject = await apiPost('/projects', {
    projectName: name,
    productOwnerId: ownerId,
    startDate,
    endDate,
  })
  return convertApiProjectToFrontendProject(apiProject)
}

// Fetch one project using its ID.
export async function getProjectById(projectId) {
  const apiProject = await apiGet(`/projects/${projectId}`)
  return convertApiProjectToFrontendProject(apiProject)
}

// Update the editable project fields and convert the backend response.
export async function updateProject(projectId, { name, startDate, endDate }) {
  const apiProject = await apiPut(`/projects/${projectId}`, {
    projectName: name,
    startDate,
    endDate,
  })
  return convertApiProjectToFrontendProject(apiProject)
}

// Delete one project using its ID.
export function deleteProject(projectId) {
  return apiDelete(`/projects/${projectId}`)
}
