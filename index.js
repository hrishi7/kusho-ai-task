const express = require('express');
const cors = require('cors');
const { z } = require('zod'); // Import Zod
const { fetchIssues } = require('./github');
const { saveIssues, getIssues } = require('./storage');
const { analyzeIssues } = require('./llm');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 1080;

app.use(express.json());
app.use(cors());

// Validation Schemas
const scanSchema = z.object({
  repo: z.string({ required_error: "Repository name is required" })
    .min(1, "Repository name is required")
    .regex(/^[\w-]+\/[\w-]+$/, "Invalid repository format (owner/repo)")
});

const analyzeSchema = z.object({
  repo: z.string({ required_error: "Repo is required" }).min(1),
  prompt: z.string({ required_error: "Prompt is required" }).min(1, "Prompt is required")
});

// Helper for validation
const validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      const msg = error.issues?.[0]?.message || error.errors?.[0]?.message || "Validation Error";
      return res.status(400).json({ error: msg });
    }
    next(error);
  }
};

// POST /scan
app.post('/scan', validate(scanSchema), async (req, res) => {
  const { repo } = req.body;

  try {
    const issues = await fetchIssues(repo);
    await saveIssues(repo, issues);
    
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
app.post('/analyze', validate(analyzeSchema), async (req, res) => {
  const { repo, prompt } = req.body;

  try {
    const issues = await getIssues(repo);

    if (!issues) {
      return res.status(404).json({ error: 'Issues not found in cache. Please run /scan first.' });
    }

    const analysis = await analyzeIssues(repo, issues, prompt);
    res.json({ analysis });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// Start server only if not being imported for tests
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

module.exports = app;
