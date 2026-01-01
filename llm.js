const axios = require('axios');
require('dotenv').config();

async function analyzeIssues(repo, issues, userPrompt) {
  // Check for configuration
  if (!process.env.GROQ_API_KEY) {
    console.error('⚠️ GROQ_API_KEY is not set in environment variables');
    console.log("⚠️ Switching to MOCK ANALYSIS due to missing API Key.");
    return mockResponse();
  }

  // Model selection: Llama 3.3 70B (Current flagship, free on Groq)
  const MODEL = "llama-3.3-70b-versatile";

  // Optimize context
  // Llama 3 has good context, but let's send a reasonable amount of data.
  const issuesSummary = issues.slice(0, 50).map(i => 
    `- Issue #${i.number}: ${i.title}\n  Body: ${i.body ? i.body.substring(0, 500) + '...' : 'No description'}`
  ).join('\n\n');

  const systemPrompt = `You are an expert developer analyzer.
Repository: "${repo}"
Task: Analyze the provided issues based on the user's prompt. Provide a clear, natural language explanation.`;

  const userMessage = `Context (Issues):
${issuesSummary}

User Prompt: ${userPrompt}`;

  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ],
        temperature: 0.7,
        max_tokens: 1024
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.choices[0].message.content;

  } catch (error) {
    console.error("Groq/Axios API Error:", error.message);
    if (error.response) {
        console.error("Response Data:", error.response.data);
    }
    
    // Fallback for assignment submission if API key fails
    console.log("⚠️ Switching to MOCK ANALYSIS due to API failure. This ensures the endpoint works for demonstration.");
    return mockResponse();
  }
}

function mockResponse() {
    return `[MOCK ANALYSIS - API Key Error or Failure detected]
    
Based on the cached issues, here is a simulated analysis:
1. **Recurring Theme**: Multiple users are reporting issues with specific edge cases in the rendering engine.
2. **Priority Fix**: The maintainers should prioritize fixing the crash on startup reported in issue #42.
3. **Documentation**: Several issues suggest that the current documentation for 'custom hooks' is unclear.

(Note: This response is a placeholder because the LLM API returned an error. Check server logs for details.)`;
}

module.exports = { analyzeIssues };

