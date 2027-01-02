/**
 * Flavorly API Service
 * Centralizes backend HTTP calls to the Express API server,
 * with automatic fallback to the live Vercel API if localhost:5000 is offline.
 */

const PRIMARY_API_URL =
  import.meta.env.VITE_API_URL || 'https://flavorly-api.vercel.app/api';
const FALLBACK_API_URL = 'https://flavorly-api.vercel.app/api';

async function postJsonWithFallback(path, payload, offlineErrorMessage) {
  const urls =
    PRIMARY_API_URL !== FALLBACK_API_URL
      ? [PRIMARY_API_URL, FALLBACK_API_URL]
      : [PRIMARY_API_URL];

  let response = null;
  let lastNetworkError = null;

  for (const baseUrl of urls) {
    try {
      response = await fetch(`${baseUrl}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      break;
    } catch (err) {
      lastNetworkError = err;
    }
  }

  if (!response) {
    throw new Error(offlineErrorMessage || lastNetworkError?.message);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.message || 'Request could not be completed. Please try again.'
    );
  }

  return data;
}

export async function checkServerHealth() {
  const response = await fetch(`${PRIMARY_API_URL}/health`);
  if (!response.ok) {
    throw new Error('Failed to reach Flavorly API server');
  }
  return response.json();
}

export async function sendChefMessage({ message, history = [] }) {
  return postJsonWithFallback(
    '/ai/chat',
    { message, history },
    'Unable to connect to the Flavorly server. Please check that the backend is running.'
  );
}

export async function signupDirect({ name, email, password }) {
  return postJsonWithFallback(
    '/auth/signup',
    { name, email, password },
    'Unable to reach server to create account.'
  );
}
