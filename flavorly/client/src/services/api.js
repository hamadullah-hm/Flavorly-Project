/**
 * Flavorly API Service
 * Centralizes backend HTTP calls to the Express API server.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function checkServerHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  if (!response.ok) {
    throw new Error('Failed to reach Flavorly API server');
  }
  return response.json();
}

export async function sendChefMessage({ message, history = [] }) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, history }),
    });
  } catch {
    throw new Error(
      'Unable to connect to the Flavorly server. Please check that the backend is running.'
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(
      data?.message || 'AI Chef could not respond right now. Please try again.'
    );
  }

  return data;
}

export async function signupDirect({ name, email, password }) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, password }),
    });
  } catch {
    throw new Error('Unable to reach server to create account.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || 'Unable to create account.');
  }

  return data;
}
