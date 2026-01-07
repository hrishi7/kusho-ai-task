const request = require('supertest');
const app = require('../index'); 
const fs = require('fs').promises;
const path = require('path');

const CACHE_FILE = path.join(__dirname, '../issues_cache.json');

describe('KushoAI Assignment API', () => {
  
  beforeAll(async () => {
    // Clean up cache before tests
     try {
       await fs.unlink(CACHE_FILE);
     } catch (e) {}
  });

  afterAll(async () => {
      // Cleanup after tests
      try {
        await fs.unlink(CACHE_FILE);
      } catch (e) {}
  });

  describe('POST /scan', () => {
    it('should return 400 if repository is missing', async () => {
      const response = await request(app)
        .post('/scan')
        .send({}); // Empty body

      if (response.statusCode !== 400 || !response.body.error) {
        console.log('Test Failed Response:', JSON.stringify(response.body, null, 2));
      }
      expect(response.statusCode).toBe(400);
      expect(response.body.error).toMatch(/Invalid|Required/i);
    });

    // We can mock fetchIssues to avoid real API calls, but for this simple "mvp" test, 
    // we might just check validation. 
    // To properly test success, we should mock github.js.
  });

  describe('POST /analyze', () => {
    it('should return 400 if prompt is missing', async () => {
      const response = await request(app)
        .post('/analyze')
        .send({ repo: 'facebook/react' });

      expect(response.statusCode).toBe(400);
    });
  });
});
