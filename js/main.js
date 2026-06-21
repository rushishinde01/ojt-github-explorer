// main.js — entry point; imports all modules and binds all DOM events
// Sorting logic lives here per module rules — never inside render.js

import { state, setState } from './state.js';
import { fetchUser, fetchRepos } from './api.js';
import {
  renderProfile,
  renderRepos,
  renderChart,
  renderLoading,
  renderError,
  clearResults
} from './render.js';

// Controller to cancel previous fetch requests on rapid subsequent searches
let activeAbortController = null;

// Returns a sorted copy of the repos array based on the given sort key
const getSortedRepos = (repos, sortBy) => {
  const copy = [...repos];
  if (sortBy === 'stars')   return copy.sort((a, b) => b.stargazers_count - a.stargazers_count);
  if (sortBy === 'forks')   return copy.sort((a, b) => b.forks_count - a.forks_count);
  if (sortBy === 'updated') return copy.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  if (sortBy === 'name')    return copy.sort((a, b) => a.name.localeCompare(b.name));
  return copy;
};

// Handles sort dropdown change — re-sorts repos from state and re-renders list
const handleSortChange = (event) => {
  const sortBy = event.target.value;
  setState({ sortBy });
  renderRepos(getSortedRepos(state.repos, sortBy));
};

// Handles search form submit, fires parallel fetch calls with loading/error UI states
const handleSearchSubmit = async (event) => {
  event.preventDefault();

  const searchInput = document.getElementById('search-input');
  const validationMsg = document.getElementById('validation-msg');
  const username = searchInput.value.trim();

  // Validate empty input before making any requests
  if (!username) {
    validationMsg.classList.remove('hidden');
    return;
  }
  validationMsg.classList.add('hidden');

  // Cancel any active search request in flight to support rapid searches
  if (activeAbortController) {
    activeAbortController.abort();
  }
  activeAbortController = new AbortController();
  const signal = activeAbortController.signal;

  try {
    // 1. Update state for loading and reset error
    setState({ loading: true, error: null });
    
    // 2. Show loading spinner
    renderLoading(true);

    // 3. Fetch user and repos in parallel using Promise.all
    const [user, repos] = await Promise.all([
      fetchUser(username, signal),
      fetchRepos(username, signal)
    ]);

    // 4. Update state with successful payload
    setState({ user, repos, loading: false });

    // 5. Render profile, sorted repos list, and language chart
    renderProfile(user);
    renderRepos(getSortedRepos(repos, state.sortBy));
    renderChart(repos);

    // 6. Hide loading spinner
    renderLoading(false);
  } catch (err) {
    // Ignore AbortError when request was deliberately cancelled by a newer search
    if (err.name === 'AbortError') {
      return;
    }

    // Update state with error details and render error banner to user
    setState({ error: err.message, loading: false });
    renderError(err.message);
  } finally {
    // Clean up controller if this search finished or failed normally
    if (activeAbortController && activeAbortController.signal === signal) {
      activeAbortController = null;
    }
  }
};

// Bind form submission and sort selection DOM events
document.getElementById('search-form').addEventListener('submit', handleSearchSubmit);
document.getElementById('sort-select').addEventListener('change', handleSortChange);

// Clear any results on page load to start with a fresh empty state
clearResults();

export { getSortedRepos, handleSortChange, handleSearchSubmit };
