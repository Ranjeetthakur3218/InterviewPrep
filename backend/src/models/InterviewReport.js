import mongoose from 'mongoose'

const interviewReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    role: { type: String, required: true, index: true },
    experienceLevel: { type: String, enum: ['Junior', 'Mid', 'Senior'], required: true, index: true },
    resumeSnapshot: { type: String, required: true },
    questions: [
      {
        questionText: { type: String, required: true },
        userAnswer: { type: String, required: true },
        phase: { type: String },
        questionType: { type: String },
        aiEvaluation: {
          overallScore: { type: Number, required: true },
          dimensionScores: {
            conceptualCorrectness: { type: Number, required: true },
            depthOfUnderstanding: { type: Number, required: true },
            practicalApplication: { type: Number, required: true },
            communication: { type: Number, required: true },
            roleAlignment: { type: Number, required: true },
            interviewImpact: { type: Number, required: true }
          },
          skillMapping: {
            demonstrated: [String],
            weak: [String],
            missing: [String]
          },
          strengths: [String],
          weaknesses: [String],
          improvementPlan: {
            study: [String],
            practice: [String],
            rehearse: [String]
          },
          followUpQuestions: [String],
          modelAnswer: String,
          comparisonInsights: [String],
          confidenceLevel: String,
          hiringSignal: String,
          interviewerSummary: String
        }
      }
    ],
    finalScore: { type: Number, required: true, index: true },
    questionsCount: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: false }
)

interviewReportSchema.index({ userId: 1, createdAt: -1 })
interviewReportSchema.index({ role: 1, experienceLevel: 1, finalScore: -1 })

const InterviewReport = mongoose.model('InterviewReport', interviewReportSchema)

export default InterviewReport
