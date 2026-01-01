# GitHub Issue Analyzer (KushoAI Assignment)

A Node.js + Express server that fetches GitHub issues, caches them locally, and analyzes them using an LLM.

## Prerequisites

- Node.js (v14+)
- Node.js (v14+)
- Groq API Key (Free tier available for Llama 3)

## Setup

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Environment Configuration:**
    Create a `.env` file in the root directory and add your Groq API key:
    ```env
    GROQ_API_KEY=your_groq_api_key_here
    PORT=3000
    ```
    *Note: Get your free API key from [Groq Console](https://console.groq.com/keys).*

## Usage

1.  **Start the server:**
    ```bash
    node index.js
    ```

2.  **Endpoints:**

    -   **POST /scan**
        -   Fetches and caches open issues from a GitHub repository.
        -   Body: `{"repo": "owner/repo"}`
        -   Example:
            ```bash
            curl -X POST http://localhost:3000/scan \
            -H "Content-Type: application/json" \
            -d '{"repo": "facebook/react"}'
            ```

    -   **POST /analyze**
        -   Analyzes cached issues using an LLM.
        -   Body: `{"repo": "owner/repo", "prompt": "Your analysis prompt"}`
        -   Example:
            ```bash
            curl -X POST http://localhost:3000/analyze \
            -H "Content-Type: application/json" \
            -d '{"repo": "facebook/react", "prompt": "Identify the top 3 recurring bugs."}'
            ```

## Storage Choice: JSON File

I chose **JSON file storage** (`issues_cache.json`) for the following reasons:
1.  **Simplicity**: It requires no external database setup, making it easy to run and test immediately.
2.  **Inspectability**: The file is human-readable, allowing for easy verification of cached data.
3.  **Sufficiency**: For this specialized assignment, the performance overhead is negligible.

## Prompts Used

### 1. Design & Implementation
*Prompts used to build the core server and features:*
-   "Create a basic Node.js Express server structure with two endpoints: `/scan` and `/analyze`."
-   "How do I fetch all open issues from a GitHub repository using the GitHub REST API in Node.js?"
-   "Suggest a simple way to cache JSON data locally in a file for a Node.js app without using a database."
-   "Write a function to save and retrieve issue data from `issues_cache.json`."

### 2. Implementation & Migration
*Prompts used to integrate and switch LLM providers:*
-   "How do I use the Google Gemini API SDK in Node.js to analyze text?"
-   "I am getting a 404 error with `gemini-pro`. What are the alternative free models available now?"
-   "Refactor the `llm.js` module to use the **Groq API** (Llama 3) instead of Gemini. Use `axios` for the HTTP requests."
-   "Show me how to make an OpenAI-compatible request to Groq using `axios`."

### 3. Debugging
*Prompts used to fix errors:*
-   "My server crashes when I try to read `issues_cache.json` if the file doesn't exist. How do I fix this safely?"
-   "Handle the 400 error from Groq when the API key is missing. It should mock the response instead of crashing."

### 4. Final LLM Request Construction
*The actual system prompt used inside the `/analyze` endpoint:*
> "You are an expert developer analyzer. Repository: {repo}. Task: Analyze the provided issues based on the user's prompt. Provide a clear, natural language explanation."

*The user message format constructed for the LLM:*
> "Context (Issues): [Summary of top 50 issues...] User Prompt: [User's specific question]"

