const fs = require('fs').promises;
const path = require('path');

const CACHE_FILE = path.join(__dirname, 'issues_cache.json');

// Ensure cache file exists (helper)
async function ensureCacheFile() {
  try {
    await fs.access(CACHE_FILE);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.writeFile(CACHE_FILE, JSON.stringify({}), 'utf8');
    } else {
      throw error;
    }
  }
}

async function saveIssues(repo, issues) {
  await ensureCacheFile();
  const fileContent = await fs.readFile(CACHE_FILE, 'utf8');
  const data = JSON.parse(fileContent);
  data[repo] = issues;
  await fs.writeFile(CACHE_FILE, JSON.stringify(data, null, 2), 'utf8');
}

async function getIssues(repo) {
  try {
    await fs.access(CACHE_FILE);
    const data = await fs.readFile(CACHE_FILE, 'utf8');
    const json = JSON.parse(data);
    return json[repo] || null;
  } catch (error) {
    return null;
  }
}

module.exports = { saveIssues, getIssues };
