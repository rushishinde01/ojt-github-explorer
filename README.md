# GitHub Developer Explorer

A tool for exploring GitHub user profiles and repositories using the
public GitHub REST API. Combines multiple endpoints to display profile
stats, a sortable repo list, and a language breakdown chart. Built with
vanilla HTML, CSS, and JavaScript.

## Features
- Search any GitHub username to load their public profile and stats
- Sortable repository list (by stars, forks, or last updated)
- Language breakdown chart computed from repo data
- Graceful handling of the 60 req/hour unauthenticated rate limit
- Fully responsive from 320px mobile to desktop

## API Endpoints Used
| Data | Endpoint |
|---|---|
| User profile | `GET /users/{username}` |
| Repositories | `GET /users/{username}/repos` |

No API key required — uses the public unauthenticated GitHub API.
Rate limit is 60 requests per hour per IP address.

## Project Structure

 ```
ojt-github-explorer/

├── index.html

├── style.css

├── README.md

└── js/

├── main.js       # Entry point — binds search input and events

├── state.js      # Current user data, repos, and sort preference

├── api.js        # Fetches profile and repos, handles rate limit

└── render.js     # Renders profile card, repo list, language chart
```
