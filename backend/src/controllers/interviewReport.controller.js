import InterviewReport from '../models/InterviewReport.js'

export const saveInterviewReport = async (req, res, next) => {
  try {
    const { role, experienceLevel, resumeSnapshot, questions } = req.body
    const userId = req.user?.id
    if (!role || !experienceLevel || !resumeSnapshot || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: 'MissingFields' })
    }
    const scores = questions.map(q => q.aiEvaluation?.overallScore).filter(s => typeof s === 'number')
    if (scores.length !== questions.length) {
      return res.status(400).json({ error: 'InvalidEvaluationData' })
    }
    const finalScore = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
    const doc = await InterviewReport.create({
      userId,
      role,
      experienceLevel,
      resumeSnapshot,
      questions: questions.map(q => ({
        questionText: q.questionText,
        userAnswer: q.userAnswer,
        phase: q.phase,
        questionType: q.questionType,
        aiEvaluation: q.aiEvaluation
      })),
      finalScore,
      questionsCount: questions.length
    })
    return res.status(201).json({ id: doc._id })
  } catch (e) {
    next(e)
  }
}

export const listInterviewHistory = async (req, res, next) => {
  try {
    const userId = req.user?.id
    const query = userId ? { userId } : {}
    const items = await InterviewReport.find(query)
      .select('_id role experienceLevel finalScore questionsCount createdAt')
      .sort({ createdAt: -1 })
      .lean()
    return res.status(200).json({ items })
  } catch (e) {
    next(e)
  }
}

export const getInterviewReportById = async (req, res, next) => {
  try {
    const { id } = req.params
    const doc = await InterviewReport.findById(id).lean()
    if (!doc) return res.status(404).json({ error: 'NotFound' })
    return res.status(200).json(doc)
  } catch (e) {
    next(e)
  }
}
