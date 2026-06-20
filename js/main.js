// main.js — entry point; imports all modules and binds all DOM events
// Sorting logic lives here per module rules — never inside render.js

import { state, setState } from './state.js';
import { renderRepos } from './render.js';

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

// Bind sort dropdown change event
document.getElementById('sort-select').addEventListener('change', handleSortChange);

export { getSortedRepos };
