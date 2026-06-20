// state.js — single source of truth for all app state
// Nobody reads or mutates this object directly — always use setState()

// Initial application state — shape matches GitHub API response fields
let state = {
  user: null,      // GitHub user object from /users/{username}
  repos: [],       // Array of repo objects from /users/{username}/repos
  sortBy: 'stars', // Active sort key: 'stars' | 'forks' | 'updated' | 'name'
  loading: false,  // True while API requests are in flight
  error: null,     // Error message string, or null when no error
};

// Merges updates into state using spread — never mutate state directly
const setState = (updates) => {
  state = { ...state, ...updates };
};

export { state, setState };
