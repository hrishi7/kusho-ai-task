const fs = require('fs');
const path = require('path');

const CACHE_FILE = path.join(__dirname, 'issues_cache.json');

// Ensure cache file exists
function ensureCacheFile() {
  if (!fs.existsSync(CACHE_FILE)) {
    fs.writeFileSync(CACHE_FILE, JSON.stringify({}), 'utf8');
  }
}

function saveIssues(repo, issues) {
  ensureCacheFile();
  const data = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
  data[repo] = issues;
  fs.writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function getIssues(repo) {
  ensureCacheFile();
  const data = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
  return data[repo] || null;
}

module.exports = { saveIssues, getIssues };
