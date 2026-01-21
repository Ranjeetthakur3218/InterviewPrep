import express from 'express'
import { startInterview, submitAnswer, submitCode, runCode } from '../controllers/interview.controller.js'
import { saveInterviewReport, listInterviewHistory, getInterviewReportById } from '../controllers/interviewReport.controller.js'
import authenticate from '../middleware/auth.js'

const router = express.Router()

// Start a new interview
router.post('/start', authenticate, startInterview)

// Save a completed interview report
router.post('/save', authenticate, saveInterviewReport)

// Get interview history (summary)
router.get('/history', authenticate, listInterviewHistory)

// Get full interview report by id
router.get('/:id', authenticate, getInterviewReportById)

// Submit text answer (Intro, Project, Technical)
router.post('/:interviewId/answer', authenticate, submitAnswer)

// Submit code answer (DSA)
router.post('/:interviewId/submit-code', authenticate, submitCode)

// Run code against test cases without finishing interview (DSA)
router.post('/:interviewId/run-code', authenticate, runCode)

export default router
