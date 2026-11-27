import axios from "axios";

// Set VITE_API_BASE_URL in .env.local to point at a local backend,
// e.g. VITE_API_BASE_URL=http://127.0.0.1:8000/api
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "https://portfolio-backend-b6bbe035.fastapicloud.dev/api"
).replace(/\/+$/, "");
export const API_ORIGIN = new URL(API_BASE_URL).origin;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

export const ENDPOINTS = ["/profile-data/", "/skills/", "/experience/", "/projects/", "/rewards/"];

// One request per endpoint per page load: pages share the same promise.
const cache = new Map();

export function fetchResource(path) {
  if (!cache.has(path)) {
    const request = apiClient.get(path).then((response) => response.data);
    request.catch(() => cache.delete(path)); // allow retry after a failure
    cache.set(path, request);
  }
  return cache.get(path);
}

export function invalidate(path) {
  cache.delete(path);
}

export function prefetchAll() {
  return Promise.allSettled(ENDPOINTS.map(fetchResource));
}

export async function sendContact(payload) {
  const response = await apiClient.post("/contact/", payload);
  return response.data;
}

export default apiClient;
