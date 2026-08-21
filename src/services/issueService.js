// Real API calls for issues, routed through the API Gateway.
import { apiGet, apiPost, apiPut } from './apiClient'
import {
  STATUS_TO_API,
  API_TO_STATUS,
  PRIORITY_TO_API,
  API_TO_PRIORITY,
  TYPE_TO_API,
  API_TO_TYPE,
} from '../constants'

// Convert one backend issue into the simpler shape used by React components.
function convertApiIssueToFrontendIssue(apiIssue) {
  return {
    id: apiIssue.issueId,
    summary: apiIssue.summary,
    description: apiIssue.description || '',
    projectId: apiIssue.projectId,
    type: API_TO_TYPE[apiIssue.type],
    priority: API_TO_PRIORITY[apiIssue.priority],
    assigneeId: apiIssue.assigneeId,
    tags: apiIssue.tags || '',
    storyPoint: apiIssue.storyPoint,
    sprint: apiIssue.sprint,
    status: API_TO_STATUS[apiIssue.status],
    createdAt: apiIssue.createdAt || apiIssue.createdDate || apiIssue.creationDate || '',
    updatedAt: apiIssue.updatedAt || apiIssue.lastUpdatedDate || apiIssue.lastUpdated || apiIssue.modifiedAt || '',
  }
}

// Convert a frontend issue into the field names and enum values expected by the backend.
function createIssueApiPayload(frontendIssue) {
  return {
    summary: frontendIssue.summary,
    projectId: Number(frontendIssue.projectId),
    description: frontendIssue.description || '',
    priority: PRIORITY_TO_API[frontendIssue.priority],
    type: TYPE_TO_API[frontendIssue.type],
    tags: frontendIssue.tags || '',
    storyPoint: Number(frontendIssue.storyPoint),
    sprint: Number(frontendIssue.sprint),
    assigneeId: Number(frontendIssue.assigneeId),
    status: STATUS_TO_API[frontendIssue.status],
  }
}

// Fetch one issue using its ID.
export async function getIssueById(issueId) {
  const apiIssue = await apiGet(`/issues/${issueId}`)
  return convertApiIssueToFrontendIssue(apiIssue)
}

// Fetch the issues assigned to one user.
export async function getIssuesByAssigneeId(assigneeId) {
  const apiIssues = await apiGet(`/issues/assignee/${assigneeId}`)
  return apiIssues.map(convertApiIssueToFrontendIssue)
}

// All issues across every project owned by this Project Owner - used on
// their dashboard so they only see their own projects' issues.
export async function getIssuesByOwnerId(ownerId) {
  const apiIssues = await apiGet(`/issues/owner/${ownerId}`)
  return apiIssues.map(convertApiIssueToFrontendIssue)
}

// Create a new issue and return it in the frontend format.
export async function createIssue(issueData) {
  const apiIssue = await apiPost('/issues', createIssueApiPayload({ status: 1, ...issueData }))
  return convertApiIssueToFrontendIssue(apiIssue)
}

// Replace an existing issue and return the updated backend response.
export async function updateIssue(issueId, issueChanges) {
  const apiIssue = await apiPut(`/issues/${issueId}`, createIssueApiPayload(issueChanges))
  return convertApiIssueToFrontendIssue(apiIssue)
}
