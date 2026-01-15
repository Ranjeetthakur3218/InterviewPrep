import { GoogleGenerativeAI } from '@google/generative-ai'

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    this.model = this.genAI.getGenerativeModel({ 
      model: 'gemini-pro',
      generationConfig: { responseMimeType: 'application/json' }
    })
  }

  // --- Prompts ---

  _getSystemContext(role, resumeText) {
    return `
      You are a Senior Technical Interviewer at a FAANG company.
      Your goal is to conduct a rigorous, realistic technical interview for a ${role} position.
      
      Candidate Resume Summary:
      ${resumeText.slice(0, 2000)}... (truncated for context)

      TONE: Professional, encouraging but rigorous, specific, not generic.
      OUTPUT: ALWAYS return strict JSON.
    `
  }

  // 1. INTRO PHASE
  async generateIntroQuestion(resumeText, role) {
    // Initial start is often standard, but let's make it AI generated to be dynamic
    // Actually, for the very first question, we can return a static one or ask AI to flavor it.
    // Let's use AI to extract a specific detail to ask about in the intro.
    const prompt = `
      ${this._getSystemContext(role, resumeText)}
      
      PHASE: 1 (Introduction)
      Task: Generate the opening interview question.
      Usually: "Tell me about yourself."
      Action: Ask the candidate to introduce themselves, perhaps highlighting a specific interesting point from their resume if relevant.
      
      Return JSON:
      {
        "question": "string",
        "type": "intro"
      }
    `
    try {
      return await this._generateJSON(prompt)
    } catch (e) {
      return {
        question: `To start, give a concise overview of your background and why you're a strong fit for the ${role} role.`,
        type: 'intro'
      }
    }
  }

  async generateIntroFollowUp(history) {
    const prompt = `
      You are continuing a behavioral/introductory interview.
      Previous questions and answers: ${JSON.stringify(
        history.map((h) => ({
          question: h.question,
          answer: h.userAnswer,
        }))
      )}
      
      Task: Ask one focused follow-up question that digs deeper into the candidate's experience,
      communication, or motivations based on their previous answer(s).

      Return JSON:
      {
        "question": "string",
        "type": "intro"
      }
    `
    try {
      return await this._generateJSON(prompt)
    } catch (e) {
      return {
        question: 'Could you elaborate on one experience you mentioned that best demonstrates your impact in previous roles?',
        type: 'intro'
      }
    }
  }

  // 2. PROJECT PHASE
  async generateProjectQuestion(resumeText, role, history) {
    const prompt = `
      ${this._getSystemContext(role, resumeText)}
      
      PHASE: 2 (Projects)
      History: ${JSON.stringify(history.map(h => ({ q: h.question, a: h.userAnswer })))}
      
      Task:
      - If this is the start of Phase 2, ask the user to explain their most challenging project listed on the resume.
      - If we are already in Phase 2 (history contains project questions), ask a follow-up about architecture, scalability, or a specific tech decision they mentioned.
      - Focus on "Why did you choose X?", "How did you handle scaling?", "What was the bottleneck?".
      
      Return JSON:
      {
        "question": "string",
        "type": "project"
      }
    `
    try {
      return await this._generateJSON(prompt)
    } catch (e) {
      return {
        question: 'Tell me about the most technically challenging project you have worked on recently. What was your role, and what made it challenging?',
        type: 'project'
      }
    }
  }

  // 3. TECHNICAL PHASE
  async generateTechnicalQuestion(resumeText, role, history) {
    const prompt = `
      ${this._getSystemContext(role, resumeText)}
      
      PHASE: 3 (Core Technical)
      History: ${JSON.stringify(history.map(h => ({ q: h.question, a: h.userAnswer })))}
      
      Task:
      - Ask a conceptual or scenario-based technical question relevant to ${role}.
      - Frontend: React internals, performance, browser rendering, CSS layout.
      - Backend: DB locking, API design, distributed systems, Node.js event loop.
      - Avoid trivial "What is X?" questions. Ask "How does X work under the hood?" or "Design X".
      
      Return JSON:
      {
        "question": "string",
        "type": "technical"
      }
    `
    try {
      return await this._generateJSON(prompt)
    } catch (e) {
      return {
        question: `Explain how the JavaScript event loop works in Node.js and how it differs from the browser environment.`,
        type: 'technical'
      }
    }
  }

  // 4. DSA PHASE
  async generateDSAQuestion(experienceLevel) {
    const prompt = `
      Task: Generate a coding interview problem (DSA).
      Difficulty: ${experienceLevel} (Junior: Easy/Medium, Mid: Medium, Senior: Hard).
      
      Requirements:
      1. Clear problem statement.
      2. Input/Output examples.
      3. Constraints.
      
      Return JSON:
      {
        "question": "string (markdown formatted problem description)",
        "type": "dsa",
        "dsaMetadata": {
          "difficulty": "Easy" | "Medium" | "Hard",
          "topic": "string (e.g. Arrays, Trees, DP)"
        }
      }
    `
    try {
      return await this._generateJSON(prompt)
    } catch (e) {
      return {
        question: 'Given an array of integers, return the length of the longest contiguous subarray with sum equal to a given target.',
        type: 'dsa',
        dsaMetadata: {
          difficulty: 'Medium',
          topic: 'Arrays'
        }
      }
    }
  }

  // --- Feedback Generation ---

  async evaluateAnswer(question, answer, phase, role) {
    const prompt = `
      You are evaluating a candidate's answer.
      Role: ${role}
      Phase: ${phase}
      Question: "${question}"
      Candidate Answer: "${answer}"
      
      Task: Provide structured feedback.
      - Identify strengths (clarity, depth, correctness).
      - Identify weaknesses (vague, incorrect, missed keywords).
      - Give a score (0-10).
      - Provide 1-2 improvement tips.
      
      Return JSON:
      {
        "strengths": ["string"],
        "weaknesses": ["string"],
        "score": number,
        "tips": ["string"]
      }
    `
    try {
      return await this._generateJSON(prompt)
    } catch (e) {
      return {
        strengths: ['Answer provided'],
        weaknesses: ['Detailed AI-based evaluation is unavailable at the moment'],
        score: 7,
        tips: ['Focus on giving concrete examples and clear structure in your answers']
      }
    }
  }

  async generateFinalFeedback(history, resumeText, role) {
    const prompt = `
      You are summarizing an interview.
      Role: ${role}
      Resume Summary:
      ${resumeText.slice(0, 1500)}

      Interview History:
      ${JSON.stringify(
        history.map((h) => ({
          phase: h.phase,
          question: h.question,
          answer: h.userAnswer,
          score: h.aiFeedback?.score ?? h.aiFeedback?.overallScore,
        }))
      )}

      Task: Provide a concise final summary suitable for an interview report.

      Return JSON:
      {
        "summary": "string",
        "strengths": ["string"],
        "areasForImprovement": ["string"],
        "recommendation": "Strong Hire" | "Hire" | "Weak Hire" | "No Hire",
        "finalScore": number
      }
    `
    try {
      return await this._generateJSON(prompt)
    } catch (e) {
      const answered = history.filter(h => h.userAnswer).length
      const phases = Array.from(new Set(history.map(h => h.phase))).length
      return {
        summary: `Interview completed for ${role}. The candidate answered ${answered} question(s) across ${phases} phase(s).`,
        strengths: ['Shows potential based on high-level answers'],
        areasForImprovement: ['Practice giving more structured and concise responses'],
        recommendation: 'Hire',
        finalScore: 7
      }
    }
  }

  async evaluateCode(problemStatement, code, language) {
    const prompt = `
      Task: Evaluate this coding solution.
      Problem: ${problemStatement}
      Language: ${language}
      Code:
      ${code}
      
      Requirements:
      1. Check correctness (pass/fail).
      2. Estimate time/space complexity.
      3. Identify logical errors or edge cases missed.
      4. Suggest optimization.
      
      Return JSON:
      {
        "isCorrect": boolean,
        "passedTestCases": number (simulate 5-10 cases, how many pass?),
        "totalTestCases": number,
        "timeComplexity": "string",
        "spaceComplexity": "string",
        "issues": ["string"],
        "optimizationSuggestions": ["string"],
        "betterApproach": "string (optional)"
      }
    `
    try {
      return await this._generateJSON(prompt)
    } catch (e) {
      return {
        isCorrect: false,
        passedTestCases: 0,
        totalTestCases: 0,
        timeComplexity: 'Unknown',
        spaceComplexity: 'Unknown',
        issues: ['Automatic code evaluation is unavailable at the moment'],
        optimizationSuggestions: ['Manually review edge cases and complexity'],
        betterApproach: ''
      }
    }
  }

  // Helper
  async _generateJSON(prompt) {
    try {
      const result = await this.model.generateContent(prompt)
      const text = result.response.text()
      // Gemini usually returns pure JSON with responseMimeType set, but sometimes may wrap or prefix it
      let cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim()

      try {
        return JSON.parse(cleaned)
      } catch {
        const firstBrace = cleaned.indexOf('{')
        const lastBrace = cleaned.lastIndexOf('}')
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
          const jsonSlice = cleaned.slice(firstBrace, lastBrace + 1)
          return JSON.parse(jsonSlice)
        }
        throw new Error(`InvalidJSONFromAI`)
      }
    } catch (error) {
      console.error('Gemini Gen Error:', error)
      // Fallback or rethrow
      throw new Error('AI Generation Failed')
    }
  }
}

export default new GeminiService()
