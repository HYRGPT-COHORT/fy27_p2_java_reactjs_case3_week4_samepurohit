// BASE URL
// This is the address of our backend server.
// Every API request will be sent to this address + a specific path.

const API_BASE_URL = 'http://localhost:8091/api'

// After we get a response from the server, we need to extract the data inside it.
// Servers send data as JSON (a text format that looks like a JavaScript object).
// This function tries to convert the response into a usable JavaScript object.
// If the response has no body or the body is broken, it returns null instead
// of crashing the whole app.

async function parseJsonResponse(apiResponse) {
  try {
    // Try to read and convert the response body from JSON text into an object
    const responseBody = await apiResponse.json()
    return responseBody
  } catch (parsingError) {
    // If converting fails (e.g. the body is empty), just return null
    return null
  }
}

// When the server tells us something went wrong we want to turn that into 
// a proper JavaScript Error so the rest of the app can understand and display it.
// The server sends errors in this shape:


function createApiError(responseBody, statusCode) {
  // Use the server's message if it exists, otherwise show a generic fallback
  const errorMessage = responseBody?.detail || 'Something went wrong. Please try again.'

  // Create a standard JavaScript Error with that message
  const apiError = new Error(errorMessage)

  // Attach any per-field errors so forms can highlight specific inputs
  // Example: { email: "Already in use.", password: "Too short." }
  apiError.fieldErrors = responseBody?.errors || null

  // Attach the HTTP status code so we know what kind of error it was
  // Common codes: 400 = bad input, 401 = not logged in, 404 = not found
  apiError.status = statusCode

  return apiError
}

// This is the main function that actually sends a request to the server.

async function sendApiRequest(requestPath, requestOptions) {
  // If no options are passed in, default to an empty object
  if (requestOptions === undefined) {
    requestOptions = {}
  }

  // Build the full URL by combining the base address and the specific path
  const requestUrl = API_BASE_URL + requestPath

  // Tell the server we're sending and expecting JSON data
  const requestHeaders = { 'Content-Type': 'application/json' }

  // ── Send the request ──────────────────────────────────────────────────────
  let apiResponse

  try {
    // fetch() sends the actual HTTP request to the server
    apiResponse = await fetch(requestUrl, {
      headers: requestHeaders,
      ...requestOptions, // Includes the HTTP method and optional request body.
    })
  } catch (networkError) {
    // If fetch itself throws, it means we couldn't even reach the server
    // This happens when the backend isn't running or there's no internet
    throw new Error('Cannot reach the server. Please make sure the backend is running.')
  }

  // ── Handle "No Content" response ─────────────────────────────────────────
  // HTTP 204 means "success, but there is nothing to return"
  // Common for DELETE requests — the item was deleted, no data comes back
  if (apiResponse.status === 204) {
    return null
  }

  // ── Read the response body ────────────────────────────────────────────────
  // Whether the request succeeded or failed, the server usually sends back
  // some JSON. We read it here so we can use it in both cases below.
  const responseBody = await parseJsonResponse(apiResponse)

  // ── Handle error responses ────────────────────────────────────────────────
  // response.ok is true for status codes 200–299 (success range)
  // If it's false, something went wrong (400, 401, 404, 500, etc.)
  if (apiResponse.ok === false) {
    const apiError = createApiError(responseBody, apiResponse.status)
    throw apiError
  }

  // ── Return the data ───────────────────────────────────────────────────────
  // If we reach this point, everything worked! Return the data to the caller.
  return responseBody
}


// These are the functions the rest of the app will actually use.
// Each one covers a different type of HTTP request:
export async function apiGet(requestPath) {
  return sendApiRequest(requestPath, { method: 'GET' })
}

// JSON.stringify() converts a JS object into a JSON text string for sending
export async function apiPost(requestPath, requestBody) {
  return sendApiRequest(requestPath, {
    method: 'POST',
    body: JSON.stringify(requestBody),
  })
}

// PUT — send updated data to replace something that already exists
export async function apiPut(requestPath, requestBody) {
  return sendApiRequest(requestPath, {
    method: 'PUT',
    body: JSON.stringify(requestBody),
  })
}

// DELETE — tell the server to remove something (no body needed)
export async function apiDelete(requestPath) {
  return sendApiRequest(requestPath, { method: 'DELETE' })
}