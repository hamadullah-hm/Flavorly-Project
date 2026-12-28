/**
 * Flavorly API Service (Phase 1)
 *
 * Authentication and database persistence via Supabase will be integrated
 * in Phase 2. Right now this module exposes the Express server health check
 * endpoint and keeps API configuration ready for future endpoints.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function checkServerHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  if (!response.ok) {
    throw new Error('Failed to reach Flavorly API server');
  }
  return response.json();
}
