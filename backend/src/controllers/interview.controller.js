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

    // 2. Generate First Question (Intro)
    let aiResponse
    try {
      aiResponse = await GeminiService.generateIntroQuestion(resumeText, role)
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

    // 2. Evaluate Answer (Feedback)
    const feedback = await GeminiService.evaluateAnswer(
      lastEntry.question,
      answer,
      session.currentPhase,
      session.role,
      session.resumeText,
      session.experienceLevel
    )

    // 3. Update History with Answer & Feedback
    lastEntry.userAnswer = answer
    lastEntry.aiFeedback = feedback
    // session.phaseQuestionCount is already incremented when we ASKED the question? 
    // Let's stick to: increment when we ask.
    
    // 4. Determine Next Move (State Machine)
    let nextPhase = session.currentPhase
    let shouldSwitchPhase = false
    const currentCount = session.phaseQuestionCount
    const limit = PHASE_LIMITS[session.currentPhase] || 99

    if (currentCount >= limit) {
      shouldSwitchPhase = true
      // Transition Logic
      if (session.currentPhase === 'PHASE_1_INTRO') nextPhase = 'PHASE_2_PROJECT'
      else if (session.currentPhase === 'PHASE_2_PROJECT') nextPhase = 'PHASE_3_TECHNICAL'
      else if (session.currentPhase === 'PHASE_3_TECHNICAL') nextPhase = 'PHASE_4_DSA'
      else if (session.currentPhase === 'PHASE_4_DSA') nextPhase = 'COMPLETED'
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

    if (nextPhase === 'PHASE_2_PROJECT') {
      nextQResponse = await GeminiService.generateProjectQuestion(session.resumeText, session.role, session.history)
    } else if (nextPhase === 'PHASE_3_TECHNICAL') {
      nextQResponse = await GeminiService.generateTechnicalQuestion(session.resumeText, session.role, session.history)
    } else if (nextPhase === 'PHASE_4_DSA') {
      nextQResponse = await GeminiService.generateDSAQuestion(session.experienceLevel)
    } else {
       // Still in Intro (Phase 1)
       if (session.currentPhase === 'PHASE_1_INTRO' && !shouldSwitchPhase) {
           nextQResponse = await GeminiService.generateIntroFollowUp(session.history)
       } else {
           // Fallback if something weird happens, regenerate intro or just move to project?
           // For safety, let's just generate another intro question or move to project if stuck.
           // But here we assume we are just following up.
           // If we are here, it means nextPhase is likely PHASE_1_INTRO (since other ifs failed)
           // and shouldSwitchPhase is false.
           // So the above if is redundant but safe.
           nextQResponse = await GeminiService.generateIntroFollowUp(session.history)
       }
    }

    // 6. Save Next Question
    session.history.push({
      phase: nextPhase,
      question: nextQResponse.question,
      questionType: nextQResponse.type,
      userAnswer: null,
      dsaMetadata: nextQResponse.dsaMetadata // Optional
    })

    await session.save()

    return res.status(200).json({
      feedback, // Feedback on PREVIOUS answer
      nextPhase,
      question: nextQResponse.question,
      questionType: nextQResponse.type,
      dsaMetadata: nextQResponse.dsaMetadata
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
