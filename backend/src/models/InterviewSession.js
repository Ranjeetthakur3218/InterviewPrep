import mongoose from 'mongoose'

const interviewSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false }, // Optional for guest/demo
    resumeText: { type: String, required: true },
    role: { type: String, required: true }, // e.g., "Frontend Developer"
    experienceLevel: { type: String, enum: ['Junior', 'Mid', 'Senior'], default: 'Mid' },
    
    currentPhase: { 
      type: String, 
      enum: ['PHASE_1_INTRO', 'PHASE_2_PROJECT', 'PHASE_3_TECHNICAL', 'PHASE_4_DSA', 'COMPLETED'],
      default: 'PHASE_1_INTRO'
    },
    
    // Track how many questions asked in the CURRENT phase
    phaseQuestionCount: { type: Number, default: 0 },

    history: [
      {
        phase: String,
        question: String,
        questionType: String, // 'intro', 'project', 'technical', 'dsa'
        userAnswer: String,
        aiFeedback: {
          overallScore: Number,
          dimensionScores: {
            conceptualCorrectness: Number,
            depthOfUnderstanding: Number,
            practicalApplication: Number,
            communication: Number,
            roleAlignment: Number,
            interviewImpact: Number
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
        },
        codeEvaluation: { // Only for DSA
          isCorrect: Boolean,
          passedTestCases: Number,
          totalTestCases: Number,
          timeComplexity: String,
          spaceComplexity: String,
          issues: [String],
          optimizationSuggestions: [String],
          betterApproach: String
        },
        timestamp: { type: Date, default: Date.now }
      }
    ],

    overallFeedback: {
      summary: String,
      strengths: [String],
      areasForImprovement: [String],
      recommendation: { type: String, enum: ['Strong Hire', 'Hire', 'Weak Hire', 'No Hire'] },
      finalScore: Number // 0-100
    }
  },
  { timestamps: true }
)

const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema)

export default InterviewSession
