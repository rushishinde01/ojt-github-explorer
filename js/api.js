// api.js — all GitHub REST API fetch calls live here and nowhere else
// Never touches the DOM. Never calls setState. Always throws clean errors.

const BASE_URL = 'https://api.github.com';

// Common headers required by the GitHub API v3
const HEADERS = { 'Accept': 'application/vnd.github.v3+json' };

// Maps an HTTP response status to a descriptive error message and throws it
const handleErrorStatus = (status) => {
  if (status === 404) throw new Error('User not found');
  if (status === 403) throw new Error('Rate limit reached. Try again in 60 seconds.');
  throw new Error('Something went wrong. Try again.');
};

// Fetches a single GitHub user's public profile from /users/{username}
const fetchUser = async (username, signal) => {
  const response = await fetch(`${BASE_URL}/users/${username}`, { headers: HEADERS, signal });
  if (!response.ok) handleErrorStatus(response.status);
  return response.json();
};

// Fetches up to 100 public repos for a user, sorted by last updated date
const fetchRepos = async (username, signal) => {
  const url = `${BASE_URL}/users/${username}/repos?per_page=100&sort=updated`;
  const response = await fetch(url, { headers: HEADERS, signal });
  if (!response.ok) handleErrorStatus(response.status);
  return response.json();
};

export { fetchUser, fetchRepos };
