const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function listModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  
  try {
    // There isn't a direct "listModels" on the instance in the streamlined node client 
    // effectively exposed this way in all versions, but let's try a test generation 
    // on a very standard model to see if it works, or catch the error explicitly.
    // Actually, looking at the error message "Call ListModels to see...". 
    // The Google AI SDK docs say we can verify models via a simple generation test on standard names.
    
    const modelsToTry = [
      "gemini-1.5-flash",
      "gemini-1.5-pro",
      "gemini-pro"
    ];

    console.log("Testing models with your API Key...");

    for (const modelName of modelsToTry) {
      console.log(`\nTesting: ${modelName}`);
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hello, are you working?");
        const response = await result.response;
        console.log(`✅ SUCCESS: ${modelName} is working.`);
        console.log(`Response: ${response.text()}`);
        return; // Exit after finding one that works
      } catch (error) {
        console.log(`❌ FAILED: ${modelName}`);
        console.log(`Error: ${error.message}`);
      }
    }
    
    console.log("\n❌ All attempted models failed. Please check your API Key permissions.");
  } catch (error) {
    console.error("Critical Error during test:", error);
  }
}

listModels();
