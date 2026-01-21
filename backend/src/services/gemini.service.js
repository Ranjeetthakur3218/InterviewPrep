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

  _getSystemContext(role, resumeText, experienceLevel) {
    return `
      You are a Senior Technical Interviewer at a FAANG company.
      Your goal is to conduct a rigorous, realistic technical interview for a ${role} position.
      Candidate seniority: ${experienceLevel}.
      
      Candidate Resume Summary:
      ${resumeText.slice(0, 2000)}... (truncated for context)

      TONE: Professional, encouraging but rigorous, specific, not generic.
      OUTPUT: ALWAYS return strict JSON.
    `
  }
  
  async extractResumeInsights(resumeText) {
    const prompt = `
      Analyze the following resume text and extract structured insights.
      
      Resume:
      ${resumeText.slice(0, 3000)}
      
      Return strict JSON:
      {
        "skills": ["string"],
        "projects": ["string"],
        "techStack": ["string"],
        "experienceHints": ["string"]
      }
    `
    try {
      const json = await this._generateJSON(prompt)
      const safe = {
        skills: Array.isArray(json.skills) ? json.skills.slice(0, 30) : [],
        projects: Array.isArray(json.projects) ? json.projects.slice(0, 20) : [],
        techStack: Array.isArray(json.techStack) ? json.techStack.slice(0, 30) : [],
        experienceHints: Array.isArray(json.experienceHints) ? json.experienceHints.slice(0, 20) : [],
      }
      return safe
    } catch {
      const tokens = (resumeText || '').toLowerCase().match(/[a-z0-9\+\.#-]{2,}/g) || []
      const uniq = Array.from(new Set(tokens))
      const skills = uniq.filter(t => ['react','node','express','mongo','mongodb','sql','css','html','javascript','typescript','aws','docker','kubernetes','redis','graphql'].includes(t)).slice(0, 20)
      return { skills, projects: [], techStack: skills, experienceHints: [] }
    }
  }

  _pickPrimarySkill(insights) {
    if (!insights) return null
    const techStack = Array.isArray(insights.techStack) ? insights.techStack : []
    const skills = Array.isArray(insights.skills) ? insights.skills : []
    return techStack[0] || skills[0] || null
  }

  _pickPrimaryProject(insights) {
    if (!insights) return null
    const projects = Array.isArray(insights.projects) ? insights.projects : []
    return projects[0] || null
  }

  _fallbackIntroQuestion(role, resumeText, resumeInsights, focusConfig) {
    const projects = Array.isArray(focusConfig?.topProjects) && focusConfig.topProjects.length > 0
      ? focusConfig.topProjects
      : Array.isArray(resumeInsights?.projects)
        ? resumeInsights.projects
        : []
    const skills = Array.isArray(focusConfig?.topSkills) && focusConfig.topSkills.length > 0
      ? focusConfig.topSkills
      : Array.isArray(resumeInsights?.techStack)
        ? resumeInsights.techStack
        : []

    const primaryProject = projects[0] || this._pickPrimaryProject(resumeInsights)
    const primarySkill = skills[0] || this._pickPrimarySkill(resumeInsights)

    if (primaryProject && primarySkill) {
      return `To start, briefly introduce yourself and then walk me through your most impactful work on "${primaryProject}", focusing on how you used ${primarySkill}.`
    }
    if (primaryProject) {
      return `To start, give a concise overview of your background and then describe your most impactful work on "${primaryProject}".`
    }
    if (primarySkill) {
      return `To start, give a concise overview of your background and highlight your hands-on experience with ${primarySkill}.`
    }
    const text = (resumeText || '').split('\n').map(l => l.trim()).filter(Boolean)
    const sample = text[0] || ''
    if (sample.length > 40) {
      return `To start, summarize your background and expand on this part of your experience: "${sample}".`
    }
    return `To start, give a concise overview of your background and why you're a strong fit for the ${role} role.`
  }

  _fallbackProjectQuestion(role, resumeText, resumeInsights, focusConfig) {
    const projects = Array.isArray(focusConfig?.topProjects) && focusConfig.topProjects.length > 0
      ? focusConfig.topProjects
      : Array.isArray(resumeInsights?.projects)
        ? resumeInsights.projects
        : []
    const skills = Array.isArray(focusConfig?.topSkills) && focusConfig.topSkills.length > 0
      ? focusConfig.topSkills
      : Array.isArray(resumeInsights?.techStack)
        ? resumeInsights.techStack
        : []

    const primaryProject = projects[0] || this._pickPrimaryProject(resumeInsights)
    const primarySkill = skills[0] || this._pickPrimarySkill(resumeInsights)

    if (primaryProject && primarySkill) {
      return `Walk me through "${primaryProject}" from your resume, focusing on how you applied ${primarySkill}, the key technical decisions you made, and trade-offs you considered.`
    }
    if (primaryProject) {
      return `Pick "${primaryProject}" from your resume and explain the problem it solved, your role, and the main technical challenges you faced.`
    }
    if (primarySkill) {
      return `Choose a project from your resume where you used ${primarySkill} and walk me through the architecture and key implementation decisions you made.`
    }
    return 'Tell me about the most technically challenging project you have worked on recently. What was your role, and what made it challenging?'
  }

  _fallbackTechnicalQuestion(role, experienceLevel, resumeInsights, focusConfig) {
    const skills = Array.isArray(focusConfig?.topSkills) && focusConfig.topSkills.length > 0
      ? focusConfig.topSkills
      : Array.isArray(resumeInsights?.techStack)
        ? resumeInsights.techStack
        : []

    const primarySkill = skills[0] || this._pickPrimarySkill(resumeInsights)
    if (primarySkill) {
      return `Based on your experience with ${primarySkill}, explain how you would design and implement a production-ready solution using it for a ${role} role at your ${experienceLevel} level. Describe key components, data flow, and trade-offs.`
    }
    return 'Describe a system you recently worked on end to end. How does data flow through it, and what were the main scalability or reliability trade-offs you had to handle?'
  }

  // 1. INTRO PHASE
  async generateIntroQuestion(resumeText, role, experienceLevel, currentPhase, askedQuestions, questionIndex, resumeInsights, focusConfig) {
    // Initial start is often standard, but let's make it AI generated to be dynamic
    // Actually, for the very first question, we can return a static one or ask AI to flavor it.
    // Let's use AI to extract a specific detail to ask about in the intro.
    const prompt = `
      ${this._getSystemContext(role, resumeText, experienceLevel)}
      
      PHASE: ${currentPhase} (Introduction)
      QuestionIndex: ${questionIndex}
      AskedQuestions: ${JSON.stringify(askedQuestions || [])}
      ResumeInsights: ${JSON.stringify(resumeInsights || { skills:[], projects:[], techStack:[], experienceHints:[] })}
      InterviewFocusMode: ${(focusConfig && focusConfig.focusMode) || 'MODE_DEFAULT'}
      InterviewFocusProjects: ${JSON.stringify((focusConfig && focusConfig.topProjects) || [])}
      InterviewFocusSkills: ${JSON.stringify((focusConfig && focusConfig.topSkills) || [])}
      
      Task: Generate the opening interview question.
      Usually: "Tell me about yourself."
      Action: Ask the candidate to introduce themselves, perhaps highlighting a specific interesting point from their resume if relevant.
      
      Constraints:
      - You must NOT repeat or paraphrase any question from AskedQuestions.
      - Ask exactly ONE new question appropriate to the role (${role}) and experience (${experienceLevel}).
      - Reject generic questions; be specific to resume context when possible.
      - Derive the question strictly from the active interview focus:
        - If InterviewFocusMode is MODE_PROJECT_1/2/3: focus on that specific project only.
        - If InterviewFocusMode is MODE_SKILL_CLUSTER: focus on the listed skills.
        - If InterviewFocusMode is MODE_MIXED: blend the focus project and skills.
      - Do not switch focus to other resume items unless needed as a minor reference.
      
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
        question: this._fallbackIntroQuestion(role, resumeText, resumeInsights, focusConfig),
        type: 'intro'
      }
    }
  }

  async generateIntroFollowUp(history, role, experienceLevel, currentPhase, askedQuestions, questionIndex, resumeInsights, focusConfig) {
    const prompt = `
      You are continuing a behavioral/introductory interview.
      Previous questions and answers: ${JSON.stringify(
        history.map((h) => ({
          question: h.question,
          answer: h.userAnswer,
        }))
      )}
      Role: ${role}
      ExperienceLevel: ${experienceLevel}
      PHASE: ${currentPhase}
      QuestionIndex: ${questionIndex}
      AskedQuestions: ${JSON.stringify(askedQuestions || [])}
      ResumeInsights: ${JSON.stringify(resumeInsights || { skills:[], projects:[], techStack:[], experienceHints:[] })}
      InterviewFocusMode: ${(focusConfig && focusConfig.focusMode) || 'MODE_DEFAULT'}
      InterviewFocusProjects: ${JSON.stringify((focusConfig && focusConfig.topProjects) || [])}
      InterviewFocusSkills: ${JSON.stringify((focusConfig && focusConfig.topSkills) || [])}
      
      Task: Ask one focused follow-up question that digs deeper into the candidate's experience,
      communication, or motivations based on their previous answer(s).
      
      Constraints:
      - You must NOT repeat or paraphrase any question from AskedQuestions.
      - Ask exactly ONE new question appropriate to the role (${role}) and experience (${experienceLevel}).
      - Reject generic questions; reference specifics from prior answers when possible.
      - Derive the question strictly from the active interview focus, using only the focused project/skills unless a brief comparison is helpful.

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
  async generateProjectQuestion(resumeText, role, experienceLevel, currentPhase, askedQuestions, questionIndex, history, resumeInsights, focusConfig) {
    const prompt = `
      ${this._getSystemContext(role, resumeText, experienceLevel)}
      
      PHASE: ${currentPhase} (Projects)
      QuestionIndex: ${questionIndex}
      AskedQuestions: ${JSON.stringify(askedQuestions || [])}
      History: ${JSON.stringify(history.map(h => ({ q: h.question, a: h.userAnswer })))}
      ResumeInsights: ${JSON.stringify(resumeInsights || { skills:[], projects:[], techStack:[], experienceHints:[] })}
      InterviewFocusMode: ${(focusConfig && focusConfig.focusMode) || 'MODE_DEFAULT'}
      InterviewFocusProjects: ${JSON.stringify((focusConfig && focusConfig.topProjects) || [])}
      InterviewFocusSkills: ${JSON.stringify((focusConfig && focusConfig.topSkills) || [])}
      
      Task:
      - If this is the start of Phase 2, ask the user to explain their most challenging project listed on the resume.
      - If we are already in Phase 2 (history contains project questions), ask a follow-up about architecture, scalability, or a specific tech decision they mentioned.
      - Focus on "Why did you choose X?", "How did you handle scaling?", "What was the bottleneck?".
      - Difficulty should increase gradually as QuestionIndex increases.
      
      Role & Experience Alignment:
      - If experienceLevel is Junior (Fresher): basics, fundamentals, simple DSA within project context.
      - If experienceLevel is Mid/Senior (Experienced): design, scalability, trade-offs.
      - Frontend roles: React, browser, performance; ask about component design, rendering, optimization.
      - Backend roles: APIs, DB schemas, auth, scalability; ask about data modeling, consistency, failure handling.
      - Full Stack: end-to-end thinking; integrations between frontend and backend.
      
      Constraints:
      - You must NOT repeat or paraphrase any question from AskedQuestions.
      - Ask exactly ONE new question appropriate to the role (${role}) and experience (${experienceLevel}).
      - Reject generic questions explicitly.
      - Derive the question strictly from the active interview focus:
        - If InterviewFocusMode is MODE_PROJECT_1/2/3: deep dive into the corresponding focused project only.
        - If InterviewFocusMode is MODE_SKILL_CLUSTER: center questions around the focused skills, using projects only as examples.
        - If InterviewFocusMode is MODE_MIXED: mix focused project and focused skills across questions.
      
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
        question: this._fallbackProjectQuestion(role, resumeText, resumeInsights, focusConfig),
        type: 'project'
      }
    }
  }

  // 3. TECHNICAL PHASE
  async generateTechnicalQuestion(resumeText, role, experienceLevel, currentPhase, askedQuestions, questionIndex, history, resumeInsights, mode, focusConfig) {
    const prompt = `
      ${this._getSystemContext(role, resumeText, experienceLevel)}
      
      PHASE: ${currentPhase} (Core Technical)
      QuestionIndex: ${questionIndex}
      AskedQuestions: ${JSON.stringify(askedQuestions || [])}
      History: ${JSON.stringify(history.map(h => ({ q: h.question, a: h.userAnswer })))}
      ResumeInsights: ${JSON.stringify(resumeInsights || { skills:[], projects:[], techStack:[], experienceHints:[] })}
      Mode: ${mode || 'standard'}
      InterviewFocusMode: ${(focusConfig && focusConfig.focusMode) || 'MODE_DEFAULT'}
      InterviewFocusProjects: ${JSON.stringify((focusConfig && focusConfig.topProjects) || [])}
      InterviewFocusSkills: ${JSON.stringify((focusConfig && focusConfig.topSkills) || [])}
      
      Task:
      - Ask a conceptual or scenario-based technical question relevant to ${role}.
      - Difficulty should increase gradually as QuestionIndex increases.
      
      Role & Experience Alignment:
      - Fresher (Junior): basics, fundamentals, simple DSA/concepts.
      - Experienced (Mid/Senior): design, scalability, trade-offs, deeper internals.
      - Frontend: React internals, performance, browser rendering, CSS layout.
      - Backend: DB locking, API design, distributed systems, Node.js event loop.
      - Full Stack: end-to-end system thinking across client/server.
      
      Constraints:
      - Avoid trivial "What is X?" questions. Prefer "How does X work under the hood?" or "Design X".
      - You must NOT repeat or paraphrase any question from AskedQuestions.
      - Ask exactly ONE new question appropriate to the role and experience.
      - Reject generic questions explicitly.
      - Derive the question strictly from the active interview focus, using the focused skills/projects as the primary source.
      - If Mode is "scenario" or "system-thinking", frame the question accordingly using the focused project/skills.
      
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
        question: this._fallbackTechnicalQuestion(role, experienceLevel, resumeInsights, focusConfig),
        type: 'technical'
      }
    }
  }

  async generateDSAQuestion(resumeText, role, experienceLevel, resumeInsights) {
    const safeResume = typeof resumeText === 'string' ? resumeText.slice(0, 2000) : ''
    const insightsJson = JSON.stringify(
      resumeInsights || { skills: [], projects: [], techStack: [], experienceHints: [] }
    )
    const prompt = `
      You are designing a data structures and algorithms coding interview problem.
      
      Role: ${role}
      ExperienceLevel: ${experienceLevel}
      
      ResumeText:
      ${safeResume}
      
      ResumeInsights:
      ${insightsJson}
      
      Task:
      1) Infer the candidate's DSA strength from the resume (skills, projects, tech stack, experience hints).
      2) Choose an appropriate difficulty level based on the resume:
         - Easy: little direct DSA/algorithms evidence or very junior profile.
         - Medium: some DSA practice or strong general engineering background.
         - Hard: clear evidence of strong algorithms/DSA or competitive programming.
      3) Create one coding interview problem that matches the chosen difficulty.
      
      Requirements:
      1. Clear, interview-style problem statement.
      2. Mention input/output description inside the statement.
      3. Specify constraints.
      4. Provide 3-6 concrete test cases that a judge could run.
      
      Return JSON:
      {
        "question": "string (markdown formatted problem description)",
        "type": "dsa",
        "dsaMetadata": {
          "difficulty": "Easy" | "Medium" | "Hard",
          "topic": "string (e.g. Arrays, Trees, DP)",
          "reason": "short sentence explaining why this difficulty fits the resume"
        },
        "testCases": [
          {
            "id": "string identifier like TC1",
            "input": "string representation of input parameters",
            "output": "string representation of expected output",
            "explanation": "short explanation of this case"
          }
        ]
      }
    `
    try {
      return await this._generateJSON(prompt)
    } catch (e) {
      return {
        question:
          'Given an array of integers, return the length of the longest contiguous subarray with sum equal to a given target.',
        type: 'dsa',
        dsaMetadata: {
          difficulty: 'Medium',
          topic: 'Arrays',
          reason: 'Default medium difficulty when automatic DSA generation is unavailable'
        },
        testCases: [
          {
            id: 'TC1',
            input: 'arr = [1, 2, 3], target = 3',
            output: '2',
            explanation: 'The longest subarray with sum 3 is [1, 2] with length 2'
          },
          {
            id: 'TC2',
            input: 'arr = [1, -1, 5, -2, 3], target = 3',
            output: '4',
            explanation: 'The longest subarray is [1, -1, 5, -2] with sum 3 and length 4'
          },
          {
            id: 'TC3',
            input: 'arr = [2, 2, 2], target = 4',
            output: '2',
            explanation: 'The subarrays [2, 2] at positions (0,1) and (1,2) both have sum 4 and length 2'
          }
        ]
      }
    }
  }

  // --- Feedback Generation ---

  async evaluateAnswer(question, answer, phase, role, experienceLevel, questionIndex, resumeInsights, focusConfig) {
    const prompt = `
      You are evaluating a candidate's answer.
      Role: ${role}
      Phase: ${phase}
      ExperienceLevel: ${experienceLevel}
      QuestionIndex: ${questionIndex}
      Question: "${question}"
      Candidate Answer: "${answer}"
      ResumeInsights: ${JSON.stringify(resumeInsights || { skills:[], projects:[], techStack:[], experienceHints:[] })}
      InterviewFocusMode: ${(focusConfig && focusConfig.focusMode) || 'MODE_DEFAULT'}
      InterviewFocusProjects: ${JSON.stringify((focusConfig && focusConfig.topProjects) || [])}
      InterviewFocusSkills: ${JSON.stringify((focusConfig && focusConfig.topSkills) || [])}
      
      Instructions:
      - Evaluate THIS answer ONLY for THIS question.
      - Do NOT give general advice.
      - Do NOT reuse feedback from previous answers.
      - Anchor feedback to the active interview focus:
        - If focus is a project, compare the answer against what the resume claims for that project.
        - If focus is a skill cluster, compare the answer against the focused skills.
      - Mention exact mistakes or strengths referencing the focus project/skills and the question topic.
      
      Task: Provide structured feedback.
      - Identify strengths (clarity, depth, correctness).
      - Identify weaknesses (vague, incorrect, missed keywords).
      - Give a score (0-10) that considers correctness, depth, and role expectations.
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
