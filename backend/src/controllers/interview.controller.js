import InterviewSession from '../models/InterviewSession.js'
import InterviewReport from '../models/InterviewReport.js'
import GeminiService from '../services/gemini.service.js'

// Constants for State Machine
const PHASE_LIMITS = {
  PHASE_1_INTRO: 2,      // 1 intro + 1 follow up
  PHASE_2_PROJECT: 3,    // 1 overview + 2 deep dives
  PHASE_3_TECHNICAL: 3,  // 3 technical questions
  PHASE_4_DSA: 1         // 1 coding problem
}

function hashString(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i)
  return Math.abs(h)
}

function getStrategyIdForSession(sessionId) {
  const n = hashString(String(sessionId)) % 3
  return n === 0 ? 'A' : n === 1 ? 'B' : 'C'
}

function nextPhaseByStrategy(current, strategy) {
  const orders = {
    A: ['PHASE_1_INTRO', 'PHASE_2_PROJECT', 'PHASE_3_TECHNICAL', 'PHASE_4_DSA', 'COMPLETED'],
    B: ['PHASE_1_INTRO', 'PHASE_3_TECHNICAL', 'PHASE_2_PROJECT', 'PHASE_4_DSA', 'COMPLETED'],
    C: ['PHASE_1_INTRO', 'PHASE_2_PROJECT', 'PHASE_3_TECHNICAL', 'PHASE_4_DSA', 'COMPLETED']
  }
  const order = orders[strategy] || orders.A
  const idx = order.indexOf(current)
  return idx === -1 ? 'PHASE_2_PROJECT' : order[Math.min(idx + 1, order.length - 1)]
}

function getFallbackQuestionForPhase(phase, askedQuestions, role, experienceLevel) {
  const askedSet = new Set(askedQuestions || [])

  if (phase === 'PHASE_1_INTRO') {
    const candidates = [
      `Give a concise overview of your background and why you're a strong fit for the ${role} role.`,
      'Walk me through one experience that best represents how you work and collaborate with others.'
    ]
    const chosen = candidates.find((q) => !askedSet.has(q)) || candidates[0]
    return { question: chosen, type: 'intro' }
  }

  if (phase === 'PHASE_2_PROJECT') {
    const candidates = [
      'Walk me through a recent project where you had end-to-end ownership. What were the key technical decisions you made?',
      'Describe a project where you faced a major technical obstacle. How did you diagnose it and what did you do?',
      'Tell me about a system or feature you designed that had to scale over time. What were the main trade-offs?'
    ]
    const chosen = candidates.find((q) => !askedSet.has(q)) || candidates[0]
    return { question: chosen, type: 'project' }
  }

  if (phase === 'PHASE_3_TECHNICAL') {
    const candidates = [
      'Describe a time you had to debug a complex production issue. How did you approach isolating the root cause?',
      'Pick a core technology from your stack and explain how it works under the hood at a high level.',
      'Design an API for a feature you recently built. How would you handle errors, versioning, and performance?'
    ]
    const chosen = candidates.find((q) => !askedSet.has(q)) || candidates[0]
    return { question: chosen, type: 'technical' }
  }

  return null
}

function computeInterviewFocusConfig(sessionId, resumeInsights) {
  const projects = Array.isArray(resumeInsights?.projects) ? resumeInsights.projects.filter(Boolean) : []
  const skillsRaw = []
  if (Array.isArray(resumeInsights?.techStack)) skillsRaw.push(...resumeInsights.techStack)
  if (Array.isArray(resumeInsights?.skills)) skillsRaw.push(...resumeInsights.skills)

  const seen = new Set()
  const skills = []
  for (const s of skillsRaw) {
    const value = String(s || '').trim()
    if (!value) continue
    const key = value.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    skills.push(value)
    if (skills.length >= 5) break
  }

  const topProjects = projects.slice(0, 3)
  const topSkills = skills.slice(0, 5)

  const modes = []
  if (topProjects[0]) modes.push('MODE_PROJECT_1')
  if (topProjects[1]) modes.push('MODE_PROJECT_2')
  if (topProjects[2]) modes.push('MODE_PROJECT_3')
  if (topSkills.length > 0) modes.push('MODE_SKILL_CLUSTER')
  if (topProjects.length > 0 && topSkills.length > 0) modes.push('MODE_MIXED')
  if (modes.length === 0) modes.push('MODE_SKILL_CLUSTER')

  let seed = 0
  const str = String(sessionId || '')
  for (let i = 0; i < str.length; i += 1) {
    seed = (seed * 31 + str.charCodeAt(i)) >>> 0
  }

  const focusMode = modes[seed % modes.length]

  return {
    focusSeed: seed,
    focusMode,
    topProjects,
    topSkills
  }
}

async function createInterviewReportFromSession(session) {
  const answeredEntries = session.history.filter((h) => h.userAnswer)

  const questions = answeredEntries.map((h) => {
    const ai = h.aiFeedback || {}

    let overallScore
    if (typeof ai.overallScore === 'number') {
      overallScore = ai.overallScore
    } else if (typeof ai.score === 'number') {
      overallScore = ai.score * 10
    } else {
      overallScore = 70
    }

    const dimensionScores = ai.dimensionScores && typeof ai.dimensionScores === 'object'
      ? {
          conceptualCorrectness:
            typeof ai.dimensionScores.conceptualCorrectness === 'number'
              ? ai.dimensionScores.conceptualCorrectness
              : overallScore,
          depthOfUnderstanding:
            typeof ai.dimensionScores.depthOfUnderstanding === 'number'
              ? ai.dimensionScores.depthOfUnderstanding
              : overallScore,
          practicalApplication:
            typeof ai.dimensionScores.practicalApplication === 'number'
              ? ai.dimensionScores.practicalApplication
              : overallScore,
          communication:
            typeof ai.dimensionScores.communication === 'number'
              ? ai.dimensionScores.communication
              : overallScore,
          roleAlignment:
            typeof ai.dimensionScores.roleAlignment === 'number'
              ? ai.dimensionScores.roleAlignment
              : overallScore,
          interviewImpact:
            typeof ai.dimensionScores.interviewImpact === 'number'
              ? ai.dimensionScores.interviewImpact
              : overallScore,
        }
      : {
          conceptualCorrectness: overallScore,
          depthOfUnderstanding: overallScore,
          practicalApplication: overallScore,
          communication: overallScore,
          roleAlignment: overallScore,
          interviewImpact: overallScore,
        }

    const skillMapping = ai.skillMapping || {}
    const improvementPlan = ai.improvementPlan || {}

    return {
      questionText: h.question,
      userAnswer: h.userAnswer,
      phase: h.phase,
      questionType: h.questionType,
      aiEvaluation: {
        overallScore,
        dimensionScores,
        skillMapping: {
          demonstrated: skillMapping.demonstrated || [],
          weak: skillMapping.weak || [],
          missing: skillMapping.missing || [],
        },
        strengths: ai.strengths || [],
        weaknesses: ai.weaknesses || [],
        improvementPlan: {
          study: improvementPlan.study || [],
          practice: improvementPlan.practice || [],
          rehearse: improvementPlan.rehearse || [],
        },
        followUpQuestions: ai.followUpQuestions || [],
        modelAnswer: ai.modelAnswer || '',
        comparisonInsights: ai.comparisonInsights || [],
        confidenceLevel: ai.confidenceLevel || '',
        hiringSignal: ai.hiringSignal || '',
        interviewerSummary: ai.interviewerSummary || '',
      },
    }
  })

  const questionScores = questions
    .map((q) => q.aiEvaluation.overallScore)
    .filter((s) => typeof s === 'number')

  let finalScore
  if (questionScores.length > 0) {
    const avg = questionScores.reduce((a, b) => a + b, 0) / questionScores.length
    finalScore = Math.round(avg * 10) / 10
  } else {
    finalScore = 70
  }

  const doc = await InterviewReport.create({
    userId: session.userId,
    role: session.role,
    experienceLevel: session.experienceLevel || 'Mid',
    resumeSnapshot: session.resumeText.slice(0, 2000),
    questions,
    finalScore,
    questionsCount: questions.length,
  })

  return doc._id.toString()
}

export const startInterview = async (req, res, next) => {
  try {
    const { resumeText, role, experienceLevel } = req.body

    if (!resumeText || !role) {
      return res.status(400).json({ error: 'MissingFields' })
    }

    // 1. Create Session
    const session = await InterviewSession.create({
      userId: req.user ? req.user.id : undefined, // Optional if guest
      resumeText,
      role,
      experienceLevel: experienceLevel || 'Mid',
      currentPhase: 'PHASE_1_INTRO',
      phaseQuestionCount: 1 // We are asking the 1st question now
    })

    const resumeInsights = await GeminiService.extractResumeInsights(resumeText)
    const focusConfig = computeInterviewFocusConfig(session._id.toString(), resumeInsights)
    const askedQuestions = []
    const questionIndex = 1

    // 2. Generate First Question (Intro)
    let aiResponse
    try {
      aiResponse = await GeminiService.generateIntroQuestion(
        resumeText,
        role,
        experienceLevel || 'Mid',
        'PHASE_1_INTRO',
        askedQuestions,
        questionIndex,
        resumeInsights,
        focusConfig
      )
    } catch (error) {
      console.error('Intro generation failed, using fallback question:', error)
      aiResponse = {
        question: `To start, give a concise overview of your background and why you're a strong fit for the ${role} role.`,
        type: 'intro'
      }
    }

    // 3. Return response
    // We don't save the question in history yet; we save it when the user ANSWERS it.
    // Wait, better to save pending question or just return it? 
    // Standard practice: Return it, client sends it back with answer, or we store "lastQuestion" in DB.
    // For simplicity, let's store the generated question in a "pendingQuestion" field or just rely on history length.
    // Actually, saving it in history with null answer is safer to track state.
    
    session.history.push({
      phase: 'PHASE_1_INTRO',
      question: aiResponse.question,
      questionType: aiResponse.type,
      userAnswer: null // Pending
    })
    await session.save()

    console.info('[InterviewStart]', {
      interviewId: session._id.toString(),
      phase: session.currentPhase,
      questionIndex: 1
    })

    return res.status(201).json({
      interviewId: session._id,
      currentPhase: session.currentPhase,
      question: aiResponse.question,
      questionType: aiResponse.type
    })

  } catch (e) {
    next(e)
  }
}

export const submitAnswer = async (req, res, next) => {
  try {
    const { interviewId } = req.params
    const { answer } = req.body

    const session = await InterviewSession.findById(interviewId)
    if (!session) return res.status(404).json({ error: 'SessionNotFound' })

    if (session.currentPhase === 'COMPLETED') {
      return res.status(400).json({ error: 'InterviewCompleted' })
    }

    // 1. Find the pending question (last in history)
    const lastEntry = session.history[session.history.length - 1]
    if (!lastEntry || lastEntry.userAnswer !== null) {
      return res.status(400).json({ error: 'NoPendingQuestion' })
    }

    const resumeInsights = await GeminiService.extractResumeInsights(session.resumeText)
    const focusConfig = computeInterviewFocusConfig(session._id.toString(), resumeInsights)
    // 2. Evaluate Answer (Feedback)
    const askedQuestions = session.history.map(h => h.question).filter(Boolean)
    const questionIndex = session.history.length // 1-based count of asked questions

    const feedback = await GeminiService.evaluateAnswer(
      lastEntry.question,
      answer,
      session.currentPhase,
      session.role,
      session.experienceLevel,
      questionIndex,
      resumeInsights,
      focusConfig
    )

    // 3. Update History with Answer & Feedback
    lastEntry.userAnswer = answer
    // session.phaseQuestionCount is already incremented when we ASKED the question? 
    // Let's stick to: increment when we ask.
    
    // 4. Determine Next Move (State Machine)
    let nextPhase = session.currentPhase
    let shouldSwitchPhase = false
    const currentCount = session.phaseQuestionCount
    const limit = PHASE_LIMITS[session.currentPhase] || 99

    const strategyId = getStrategyIdForSession(session._id.toString())
    if (currentCount >= limit) {
      shouldSwitchPhase = true
      nextPhase = nextPhaseByStrategy(session.currentPhase, strategyId)
    }

    session.currentPhase = nextPhase

    if (nextPhase === 'COMPLETED') {
      const finalFeedback = await GeminiService.generateFinalFeedback(session.history, session.resumeText, session.role)
      session.overallFeedback = finalFeedback
      await session.save()
      const reportId = await createInterviewReportFromSession(session)
      return res.status(200).json({
        message: 'Interview Completed',
        feedback,
        overallFeedback: finalFeedback,
        nextPhase: 'COMPLETED',
        reportId,
      })
    }

    // 5. Generate Next Question
    let nextQResponse
    if (shouldSwitchPhase) {
      session.phaseQuestionCount = 1 // Reset for new phase (1st question)
    } else {
      session.phaseQuestionCount += 1
    }

    const nextQuestionIndex = session.history.length + 1
    const askedSoFar = session.history.map(h => h.question).filter(Boolean)

    console.info('[InterviewProgress]', {
      interviewId,
      phase: nextPhase,
      questionIndex: nextQuestionIndex,
      phaseQuestionCount: session.phaseQuestionCount
    })

    const mode = strategyId === 'B' && nextPhase === 'PHASE_3_TECHNICAL' ? 'scenario' : strategyId === 'C' && nextPhase === 'PHASE_3_TECHNICAL' ? 'system-thinking' : 'standard'
    const resumeInsightsNext = resumeInsights

    if (nextPhase === 'PHASE_2_PROJECT') {
      nextQResponse = await GeminiService.generateProjectQuestion(
        session.resumeText,
        session.role,
        session.experienceLevel,
        nextPhase,
        askedSoFar,
        nextQuestionIndex,
        session.history,
        resumeInsightsNext,
        focusConfig
      )
    } else if (nextPhase === 'PHASE_3_TECHNICAL') {
      nextQResponse = await GeminiService.generateTechnicalQuestion(
        session.resumeText,
        session.role,
        session.experienceLevel,
        nextPhase,
        askedSoFar,
        nextQuestionIndex,
        session.history,
        resumeInsightsNext,
        mode,
        focusConfig
      )
    } else if (nextPhase === 'PHASE_4_DSA') {
      nextQResponse = await GeminiService.generateDSAQuestion(
        session.resumeText,
        session.role,
        session.experienceLevel,
        resumeInsightsNext
      )
    } else {
       // Still in Intro (Phase 1)
       if (session.currentPhase === 'PHASE_1_INTRO' && !shouldSwitchPhase) {
           nextQResponse = await GeminiService.generateIntroFollowUp(
             session.history,
             session.role,
             session.experienceLevel,
             nextPhase,
             askedSoFar,
             nextQuestionIndex,
             resumeInsightsNext,
             focusConfig
           )
       } else {
           // Fallback if something weird happens, regenerate intro or just move to project?
           // For safety, let's just generate another intro question or move to project if stuck.
           // But here we assume we are just following up.
           // If we are here, it means nextPhase is likely PHASE_1_INTRO (since other ifs failed)
           // and shouldSwitchPhase is false.
           // So the above if is redundant but safe.
           nextQResponse = await GeminiService.generateIntroFollowUp(
             session.history,
             session.role,
             session.experienceLevel,
             nextPhase,
             askedSoFar,
             nextQuestionIndex,
             resumeInsightsNext,
             focusConfig
           )
       }
    }

    if (!nextQResponse || !nextQResponse.question || askedSoFar.includes(nextQResponse.question)) {
      const fallback = getFallbackQuestionForPhase(nextPhase, askedSoFar, session.role, session.experienceLevel)
      if (fallback) {
        nextQResponse = Object.assign({}, nextQResponse || {}, fallback)
      }
    }

    // 6. Save Next Question
    const dsaMetadata = nextQResponse.dsaMetadata
    const dsaTestCases = Array.isArray(nextQResponse.testCases) ? nextQResponse.testCases : []

    session.history.push({
      phase: nextPhase,
      question: nextQResponse.question,
      questionType: nextQResponse.type,
      userAnswer: null,
      dsaMetadata,
      dsaTestCases
    })

    await session.save()

    return res.status(200).json({
      feedback, // Feedback on PREVIOUS answer
      nextPhase,
      question: nextQResponse.question,
      questionType: nextQResponse.type,
      dsaMetadata,
      dsaTestCases
    })

  } catch (e) {
    next(e)
  }
}

export const submitCode = async (req, res, next) => {
  try {
    const { interviewId } = req.params
    const { code, language } = req.body

    const session = await InterviewSession.findById(interviewId)
    if (!session) return res.status(404).json({ error: 'SessionNotFound' })

    const lastEntry = session.history[session.history.length - 1]
    if (!lastEntry || lastEntry.questionType !== 'dsa') {
      return res.status(400).json({ error: 'NotCodingRound' })
    }

    // Evaluate Code
    const evaluation = await GeminiService.evaluateCode(lastEntry.question, code, language)

    lastEntry.userAnswer = code
    lastEntry.codeEvaluation = evaluation
    
    // DSA is usually the last phase, so we complete after this?
    // Requirement: "Ask 1-2 DSA problems".
    // Let's assume limit is 1 for now.
    
    session.currentPhase = 'COMPLETED'
    
    const finalFeedback = await GeminiService.generateFinalFeedback(session.history, session.resumeText, session.role)
    session.overallFeedback = finalFeedback

    await session.save()

    const reportId = await createInterviewReportFromSession(session)

    return res.status(200).json({
      evaluation,
      overallFeedback: finalFeedback,
      nextPhase: 'COMPLETED',
      message: 'Interview Finished',
      reportId,
    })

  } catch (e) {
    next(e)
  }
}

export const runCode = async (req, res, next) => {
  try {
    const { interviewId } = req.params
    const { code, language } = req.body

    const session = await InterviewSession.findById(interviewId)
    if (!session) return res.status(404).json({ error: 'SessionNotFound' })

    const lastEntry = session.history[session.history.length - 1]
    if (!lastEntry || lastEntry.questionType !== 'dsa') {
      return res.status(400).json({ error: 'NotCodingRound' })
    }

    const evaluation = await GeminiService.evaluateCode(lastEntry.question, code, language)

    return res.status(200).json({
      evaluation
    })
  } catch (e) {
    next(e)
  }
}
