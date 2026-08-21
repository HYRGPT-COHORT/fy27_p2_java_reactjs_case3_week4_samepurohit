// CONSTANTS FILE
// ===========================================================================
// This file is the single source of truth for all fixed values used across
// the app — things like statuses, priorities, roles, and issue types.
//
// WHY THIS FILE EXISTS:
// The backend (server) and the frontend (UI) use different naming formats.
// For example, the UI shows "TO-DO" but the backend expects "TO_DO".
// Instead of scattering these conversions everywhere, we define them once here.
//
// HOW THE MAPS WORK:
// Each concept (status, priority, etc.) has up to three related exports:
//   1. The display object   → maps an ID number to a human-readable label
//   2. _TO_API map          → converts an ID/label into the backend's string enum
//   3. API_TO_* map         → converts the backend's string enum back to an ID/label

// ROLES
// ===========================================================================
// User roles define what a person can do on a project.
// We store them as named constants so we never hardcode the string "Project Owner"
// directly in components — if the label changes, we only update it here.
// ===========================================================================

export const ROLES = {
  OWNER: 'Project Owner',   // The person who created or manages the project
  ASSIGNEE: 'Assignee',     // A team member assigned to work on a task
}

// Converts a UI role label → the backend's Role enum string.
// Example: "Project Owner" → "PROJECT_OWNER"
// Used when sending role data to the server (e.g. on create/update requests).
export const ROLE_TO_API = {
  [ROLES.OWNER]:   'PROJECT_OWNER',  // "Project Owner" → "PROJECT_OWNER"
  [ROLES.ASSIGNEE]: 'ASSIGNEE',      // "Assignee"      → "ASSIGNEE"
}

// Converts the backend's Role enum string → a UI role label.
// Example: "PROJECT_OWNER" → "Project Owner"
// Used when reading role data from the server (e.g. on fetch/load responses).
export const API_TO_ROLE = {
  PROJECT_OWNER: ROLES.OWNER,     // "PROJECT_OWNER" → "Project Owner"
  ASSIGNEE:      ROLES.ASSIGNEE,  // "ASSIGNEE"      → "Assignee"
}

// STATUS
// Represents the current stage of an issue in the workflow.
// Each status has a numeric ID used internally, and a human-readable label
// shown in the UI (e.g. on cards, dropdowns, and Kanban columns).
// ===========================================================================

export const STATUS = {
  1: 'TO-DO',       // Work hasn't started yet
  2: 'Development', // Actively being worked on
  3: 'Testing',     // Built, now being tested for bugs
  4: 'Completed',   // Done and signed off
}

// Defines the order in which status columns appear on the Kanban board.
// Without this, JavaScript object key order isn't guaranteed — this makes it explicit.
// Example render order: TO-DO → Development → Testing → Completed

export const STATUS_ORDER = [1, 2, 3, 4]

// Converts a status numeric ID → the backend's Status enum string.
// Example: 1 → "TO_DO"
// Used when sending status data to the server.

export const STATUS_TO_API = {
  1: 'TO_DO',
  2: 'DEVELOPMENT',
  3: 'TESTING',
  4: 'COMPLETED',
}

// Converts the backend's Status enum string → a numeric ID.
// Example: "TO_DO" → 1
// Used when reading status data from the server.
export const API_TO_STATUS = {
  TO_DO:       1,
  DEVELOPMENT: 2,
  TESTING:     3,
  COMPLETED:   4,
}

// PRIORITY
// ===========================================================================
// Represents how urgently an issue needs to be addressed.
// Note: The UI labels and API values happen to match here (both use "LOW" etc.),
// but we still keep the maps for consistency — if the backend ever changes,
// only this file needs updating.
// ===========================================================================

export const PRIORITY = {
  1: 'LOW',    
  2: 'MEDIUM', 
  3: 'HIGH',   
}

// Converts a priority numeric ID → the backend's Priority enum string.
// Example: 3 → "HIGH"
export const PRIORITY_TO_API = {
  1: 'LOW',
  2: 'MEDIUM',
  3: 'HIGH',
}

// Converts the backend's Priority enum string → a numeric ID.
// Example: "HIGH" → 3
export const API_TO_PRIORITY = {
  LOW:    1,
  MEDIUM: 2,
  HIGH:   3,
}

// ISSUE TYPE
// ===========================================================================
// Categorises what kind of work an issue represents.
// Helps teams filter and organise their backlog by type of work.
// ===========================================================================

export const ISSUE_TYPE = {
  1: 'BUG',   // Something is broken and needs fixing
  2: 'TASK',  // A general piece of work to be done
  3: 'STORY', // A user-facing feature or requirement
}

// Converts an issue type numeric ID → the backend's IssueType enum string.
// Example: 1 → "BUG"
export const TYPE_TO_API = {
  1: 'BUG',
  2: 'TASK',
  3: 'STORY',
}

// Converts the backend's IssueType enum string → a numeric ID.
// Example: "STORY" → 3
export const API_TO_TYPE = {
  BUG:   1,
  TASK:  2,
  STORY: 3,
}

// DROPDOWN OPTIONS (for forms and select inputs)
// ===========================================================================
// These arrays are pre-built lists used to populate <select> dropdowns in forms.
// Object.entries() turns an object into pairs of [key, value], for example:
//   STATUS → [["1","TO-DO"], ["2","Development"], ...]
//
// We then map each pair into the shape that UI components expect:
//   { value: 1, label: "TO-DO" }
//
// Number(value) is needed because Object.entries() always returns keys as strings,
// but our IDs are numbers — so "1" is converted back to 1.
// ===========================================================================

// Example output: [{ value: 1, label: "TO-DO" }, { value: 2, label: "Development" }, ...]
export const STATUS_OPTIONS = Object.entries(STATUS).map(([value, label]) => ({
  value: Number(value),
  label,
}))

// Example output: [{ value: 1, label: "LOW" }, { value: 2, label: "MEDIUM" }, ...]
export const PRIORITY_OPTIONS = Object.entries(PRIORITY).map(([value, label]) => ({
  value: Number(value),
  label,
}))

// Example output: [{ value: 1, label: "BUG" }, { value: 2, label: "TASK" }, ...]
export const ISSUE_TYPE_OPTIONS = Object.entries(ISSUE_TYPE).map(([value, label]) => ({
  value: Number(value),
  label,
}))