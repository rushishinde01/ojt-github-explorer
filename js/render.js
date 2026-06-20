// render.js — all DOM writes live here; never fetches data, never calls setState
// Each function is exported individually so callers import only what they need

// Formats a large number with K/M suffix for readability (e.g. 1500 → 1.5K)
const formatNumber = (n) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
};

// Formats an ISO date string into "DD Mon YYYY" (e.g. "03 Jun 2025")
const formatDate = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

// Renders the user profile card into #profile-section
const renderProfile = (user) => {
  const section = document.getElementById('profile-section');

  // Build meta items only for fields that exist
  const metaItems = [];
  if (user.location) {
    metaItems.push(`
      <span class="profile-meta-item">
        <svg class="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
        ${user.location}
      </span>
    `);
  }
  if (user.company) {
    metaItems.push(`
      <span class="profile-meta-item">
        <svg class="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
        ${user.company}
      </span>
    `);
  }

  section.innerHTML = `
    <div class="profile-card">
      <div class="profile-identity">
        <img
          class="profile-avatar"
          src="${user.avatar_url}"
          alt="${user.login}'s GitHub avatar"
          loading="lazy"
        />
        <div class="profile-info">
          <h1 class="profile-name">${user.name || user.login}</h1>
          <p class="profile-login">@${user.login}</p>
          ${user.bio ? `<p class="profile-bio">${user.bio}</p>` : ''}
          ${metaItems.length > 0 ? `<div class="profile-meta">${metaItems.join('')}</div>` : ''}
        </div>
      </div>

      <div class="profile-stats">
        <div class="stat-item">
          <span class="stat-value">${formatNumber(user.public_repos)}</span>
          <span class="stat-label">Repos</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">${formatNumber(user.followers)}</span>
          <span class="stat-label">Followers</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">${formatNumber(user.following)}</span>
          <span class="stat-label">Following</span>
        </div>
      </div>

      <a
        class="github-link"
        href="${user.html_url}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="View ${user.login} on GitHub"
      >
        <svg class="github-link-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
        </svg>
        View on GitHub
      </a>
    </div>
  `;
};

// Renders the sortable repo card list into #repo-list
const renderRepos = (repos) => {
  const list = document.getElementById('repo-list');

  if (repos.length === 0) {
    list.innerHTML = '<p class="no-repos-msg">No public repositories found.</p>';
    return;
  }

  list.innerHTML = repos.map((repo) => {
    // Language badge — hidden entirely when language is null
    const langBadge = repo.language
      ? `<span class="lang-badge">
           <span class="lang-dot" aria-hidden="true"></span>
           ${repo.language}
         </span>`
      : '';

    // Description — italic placeholder when null
    const description = repo.description
      ? `<p class="repo-description">${repo.description}</p>`
      : `<p class="repo-description no-description">No description provided</p>`;

    return `
      <li class="repo-card">
        <a
          class="repo-name"
          href="${repo.html_url}"
          target="_blank"
          rel="noopener noreferrer"
          title="${repo.name}"
        >${repo.name}</a>
        ${description}
        <div class="repo-footer">
          ${langBadge}
          <span class="repo-stat" aria-label="${repo.stargazers_count} stars">
            ⭐ ${formatNumber(repo.stargazers_count)}
          </span>
          <span class="repo-stat" aria-label="${repo.forks_count} forks">
            🍴 ${formatNumber(repo.forks_count)}
          </span>
          <span class="repo-updated">Updated ${formatDate(repo.updated_at)}</span>
        </div>
      </li>
    `;
  }).join('');
};

// Computes language breakdown from repos and renders pure CSS bar chart into #chart-container
const renderChart = (repos) => {
  const container = document.getElementById('chart-container');

  const langCounts = {};
  let totalWithLanguage = 0;

  repos.forEach((repo) => {
    if (repo.language) {
      langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
      totalWithLanguage += 1;
    }
  });

  if (totalWithLanguage === 0) {
    container.innerHTML = '<p class="no-repos-msg">No language data available.</p>';
    return;
  }

  const sortedLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]);

  container.innerHTML = sortedLangs.map(([lang, count]) => {
    const percentage = ((count / totalWithLanguage) * 100).toFixed(1);
    return `
      <div class="chart-row">
        <div class="chart-label-row">
          <span class="chart-lang">${lang}</span>
          <span class="chart-count">${count} ${count === 1 ? 'repo' : 'repos'} (${percentage}%)</span>
        </div>
        <div class="chart-bar-track">
          <div class="chart-bar-fill" style="width: ${percentage}%;"></div>
        </div>
      </div>
    `;
  }).join('');
};

// Toggles the visibility of the loading spinner and the results container
const renderLoading = (isLoading) => {
  const loading = document.getElementById('loading');
  const results = document.getElementById('results');
  const emptyState = document.getElementById('empty-state');
  const error = document.getElementById('error');

  if (isLoading) {
    loading.classList.remove('hidden');
    results.classList.add('hidden');
    emptyState.classList.add('hidden');
    error.classList.add('hidden');
  } else {
    loading.classList.add('hidden');
    results.classList.remove('hidden');
  }
};

// Displays a clean error message and hides the results and loading states
const renderError = (message) => {
  const errorBox = document.getElementById('error');
  const errorText = document.getElementById('error-message');
  const results = document.getElementById('results');
  const loading = document.getElementById('loading');
  const emptyState = document.getElementById('empty-state');

  errorText.textContent = message;
  errorBox.classList.remove('hidden');
  results.classList.add('hidden');
  loading.classList.add('hidden');
  emptyState.classList.add('hidden');
};

// Resets all results, error message, and toggles elements back to the empty state
const clearResults = () => {
  document.getElementById('profile-section').innerHTML = '';
  document.getElementById('repo-list').innerHTML = '';
  document.getElementById('chart-container').innerHTML = '';
  document.getElementById('error-message').textContent = '';

  document.getElementById('results').classList.add('hidden');
  document.getElementById('loading').classList.add('hidden');
  document.getElementById('error').classList.add('hidden');
  document.getElementById('empty-state').classList.remove('hidden');
  document.getElementById('validation-msg').classList.add('hidden');
};

export {
  renderProfile,
  renderRepos,
  renderChart,
  renderLoading,
  renderError,
  clearResults,
  formatDate,
  formatNumber
};
