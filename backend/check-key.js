import { GoogleGenerativeAI } from '@google/generative-ai';
import 'dotenv/config';

async function listModels() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }); // Dummy
    // The SDK doesn't expose listModels directly on the instance easily in all versions, 
    // but usually it's on the class or via a manager.
    // Actually, it's not directly exposed in the high-level SDK.
    
    // We can try to use the API directly or check documentation.
    // But wait, the error message said "Call ListModels to see the list...".
    
    console.log('API Key present:', !!process.env.GEMINI_API_KEY);
    console.log('API Key length:', process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0);

  } catch (error) {
    console.error('Error:', error);
  }
}

listModels();
