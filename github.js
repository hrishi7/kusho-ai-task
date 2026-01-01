const axios = require('axios');

async function fetchIssues(repo) {
  let allIssues = [];
  try {
    const url = `https://api.github.com/repos/${repo}/issues?state=open&per_page=100`;
    let page = 1;
    let hasNextPage = true;

    while (hasNextPage) {
      const pagedUrl = `${url}&page=${page}`;
      console.log(`Fetching page ${page} from ${pagedUrl}`);
      
      const response = await axios.get(pagedUrl, {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'KushoAI-Assignment'
        }
      });

      const pageIssues = response.data;
      if (pageIssues.length === 0) {
        hasNextPage = false;
      } else {
        allIssues = allIssues.concat(pageIssues);
        if (pageIssues.length < 100) {
          // If we got fewer than max per page, it's the last page
          hasNextPage = false;
        } else {
          page++;
        }
      }
    }

    // Filter and map to required fields
    const issues = allIssues.map(issue => ({
      id: issue.id,
      number: issue.number,
      title: issue.title,
      body: issue.body,
      html_url: issue.html_url,
      created_at: issue.created_at,
      user: issue.user ? issue.user.login : null
    }));

    return issues;
  } catch (error) {
    if (error.response) {
      console.error(`GitHub API Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
      // If we gathered some issues, return them instead of crashing entirely?
      // For this assignment, better to return what we have (partial success) than nothing.
      if (allIssues && allIssues.length > 0) {
          console.log(`Returning ${allIssues.length} issues successfully fetched before error.`);
          
          return allIssues.map(issue => ({
              id: issue.id,
              number: issue.number,
              title: issue.title,
              body: issue.body,
              html_url: issue.html_url,
              created_at: issue.created_at,
              user: issue.user ? issue.user.login : null
            }));
      }
      throw new Error(`GitHub API Error: ${error.response.status} - ${error.response.statusText}`);
    }
    throw error;
  }
}

module.exports = { fetchIssues };
