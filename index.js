const express = require('express');
const cors = require('cors');
const { fetchIssues } = require('./github');
const { saveIssues, getIssues } = require('./storage');
const { analyzeIssues } = require('./llm');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 1080;

app.use(express.json());
app.use(cors());

// POST /scan
app.post('/scan', async (req, res) => {
  const { repo } = req.body;

  if (!repo) {
    return res.status(400).json({ error: 'Repository name (owner/repo) is required' });
  }

  try {
    const issues = await fetchIssues(repo);
    saveIssues(repo, issues);
    
    res.json({
      repo,
      issues_fetched: issues.length,
      cached_successfully: true
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// POST /analyze
app.post('/analyze', async (req, res) => {
  const { repo, prompt } = req.body;

  if (!repo || !prompt) {
    return res.status(400).json({ error: 'Repo and prompt are required' });
  }

  const issues = getIssues(repo);

  if (!issues) {
    return res.status(404).json({ error: 'Issues not found in cache. Please run /scan first.' });
  }

  try {
    const analysis = await analyzeIssues(repo, issues, prompt);
    res.json({ analysis });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
