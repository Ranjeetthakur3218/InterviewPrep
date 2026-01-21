import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Clock, Send, Code2 } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Textarea } from '../components/ui/Textarea'
import { Progress } from '../components/ui/Progress'
import { Alert } from '../components/ui/Alert'
import { ScrollArea } from '../components/ui/ScrollArea'
import api from '../lib/axios'

const QUESTION_TYPE_LABEL = {
  intro: 'Intro',
  project: 'Project',
  technical: 'Tech',
  dsa: 'DSA',
}

export default function Interview() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const initial = location.state?.initialData

  const [question, setQuestion] = useState(initial?.question || '')
  const [questionType, setQuestionType] = useState(initial?.questionType || 'intro')
  const [phase, setPhase] = useState(initial?.currentPhase || 'PHASE_1_INTRO')
  const [answer, setAnswer] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const [timeLeft, setTimeLeft] = useState(180)
  const [dsaTestCases, setDsaTestCases] = useState(initial?.dsaTestCases || [])
  const [language, setLanguage] = useState('javascript')
  const [running, setRunning] = useState(false)
  const [runResult, setRunResult] = useState(null)

  useEffect(() => {
    setError('')
    setInfoMessage('')
  }, [question, questionType])

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 0) return 0
        return current - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const progressValue = (timeLeft / 180) * 100

  const handleRunCode = async () => {
    if (!answer.trim()) {
      setError('Please enter code before running.')
      return
    }
    setRunning(true)
    setError('')
    setInfoMessage('')
    try {
      const { data } = await api.post(`/interview/${id}/run-code`, {
        code: answer,
        language,
      })
      setRunResult(data?.evaluation || null)
      if (data?.evaluation) {
        const passed = typeof data.evaluation.passedTestCases === 'number'
          ? data.evaluation.passedTestCases
          : undefined
        const total = typeof data.evaluation.totalTestCases === 'number'
          ? data.evaluation.totalTestCases
          : undefined
        if (passed != null && total != null) {
          setInfoMessage(`Code run completed: passed ${passed} of ${total} simulated test cases.`)
        } else {
          setInfoMessage('Code run completed. Review the analysis below.')
        }
      } else {
        setInfoMessage('Code run completed.')
      }
    } catch (err) {
      const backendError = err.response?.data?.error
      if (backendError === 'NotCodingRound') {
        setError('This is not a coding round question.')
      } else {
        setError('Unable to run code. Please try again.')
      }
      setRunResult(null)
    } finally {
      setRunning(false)
    }
  }

  const handleSubmit = async () => {
    if (!answer.trim()) {
      setError('Please enter an answer before submitting.')
      return
    }

    setSubmitting(true)
    setError('')
    setInfoMessage('')
    try {
      if (questionType === 'dsa') {
        const { data } = await api.post(`/interview/${id}/submit-code`, {
          code: answer,
          language,
        })
        setRunResult(data?.evaluation || null)
        if (data?.evaluation) {
          const passed = typeof data.evaluation.passedTestCases === 'number'
            ? data.evaluation.passedTestCases
            : undefined
          const total = typeof data.evaluation.totalTestCases === 'number'
            ? data.evaluation.totalTestCases
            : undefined
          if (passed != null && total != null) {
            setInfoMessage(`Submitted: passed ${passed} of ${total} simulated test cases. Generating final feedback...`)
          } else {
            setInfoMessage('Submitted code. Generating final feedback...')
          }
        } else {
          setInfoMessage('DSA round completed. Generating final feedback.')
        }
        if (data?.overallFeedback) {
          const reportId = data.reportId || id
          navigate(`/report/${reportId}`)
        }
      } else {
        const { data } = await api.post(`/interview/${id}/answer`, {
          answer,
        })
        setAnswer('')
        setPhase(data.nextPhase)
        setQuestion(data.question)
        setQuestionType(data.questionType)
        if (data.questionType === 'dsa' && Array.isArray(data.dsaTestCases)) {
          setDsaTestCases(data.dsaTestCases)
        } else {
          setDsaTestCases([])
        }
          setRunResult(null)
        if (data.nextPhase === 'COMPLETED') {
          setInfoMessage('Interview completed. Preparing your feedback report.')
          const reportId = data.reportId || id
          navigate(`/report/${reportId}`)
        } else {
          setInfoMessage('Answer submitted. Here is your next question.')
        }
      }
    } catch (err) {
      const backendError = err.response?.data?.error
      if (backendError === 'InterviewCompleted') {
        setError('This interview session has already been completed.')
      } else if (backendError === 'NoPendingQuestion') {
        setError('There is no pending question for this session.')
      } else {
        setError('Unable to submit answer. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (!initial || !question) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617] text-slate-100 px-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="text-slate-50">Interview session not found</CardTitle>
          </CardHeader>
          <CardContent>
            <Alert variant="warning">
              We could not load this interview session. Please start a new interview from your dashboard.
            </Alert>
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={() => navigate('/start')}>
              Start New Interview
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  const isDSA = questionType === 'dsa'

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 px-4 py-10 flex items-start justify-center">
      <div className="w-full max-w-5xl space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live AI interview
            </div>
            <h1 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight">
              <span className="bg-clip-text text-transparent bg-linear-to-r from-indigo-400 via-purple-400 to-cyan-400">
                Answer thoughtfully,
              </span>
              <span className="block text-slate-100">we’ll handle the feedback.</span>
            </h1>
            <p className="mt-2 text-sm text-slate-300/80">
              Each response trains your final report. Timing is visible but not strict.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge
              variant="outline"
              className="border-white/25 bg-white/5 text-slate-100"
            >
              Phase: {phase.replace('PHASE_', '').replace('_', ' ')}
            </Badge>
            <Badge
              variant={isDSA ? 'warning' : 'default'}
              className={isDSA ? 'bg-amber-500/20 text-amber-100' : 'bg-slate-800/80 text-slate-100'}
            >
              {QUESTION_TYPE_LABEL[questionType] || 'Question'}
            </Badge>
          </div>
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-slate-50">
                {isDSA ? 'Coding and DSA evaluation' : 'Current question'}
              </CardTitle>
              <div className="flex items-center gap-2 text-xs text-slate-300/90">
                <Clock className="h-3 w-3" />
                <span>{timeLeft > 0 ? `${timeLeft}s remaining (soft)` : 'Time over, you can still answer.'}</span>
              </div>
            </div>
            <div className="w-full md:w-64">
              <Progress value={progressValue} className="bg-slate-800" />
            </div>
          </CardHeader>
          {isDSA ? (
            <CardContent className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="flex flex-col space-y-2">
                  <span className="text-sm font-medium text-slate-100">Problem</span>
                  <ScrollArea className="min-h-[260px] max-h-[440px] rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 whitespace-pre-wrap">
                    {question}
                  </ScrollArea>
                  <div className="mt-3 space-y-2">
                    <span className="text-xs font-medium text-slate-200">Test cases</span>
                    <div className="space-y-2">
                      {dsaTestCases.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-white/15 bg-slate-950/60 px-3 py-2 text-xs text-slate-500">
                          Sample test cases for this problem will appear here.
                        </div>
                      ) : (
                        dsaTestCases.map((tc, index) => (
                          <div
                            key={tc.id || index}
                            className="rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-xs text-slate-100"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-semibold text-slate-100">Case {index + 1}</span>
                              {tc.id && (
                                <span className="text-[11px] text-slate-400">
                                  {tc.id}
                                </span>
                              )}
                            </div>
                            <div className="space-y-1 text-[11px] text-slate-300">
                              {'input' in tc && (
                                <div>
                                  <span className="font-medium">Input:</span>{' '}
                                  <span className="font-mono text-[11px] text-slate-100">
                                    {tc.input}
                                  </span>
                                </div>
                              )}
                              {'output' in tc && (
                                <div>
                                  <span className="font-medium">Output:</span>{' '}
                                  <span className="font-mono text-[11px] text-emerald-300">
                                    {tc.output}
                                  </span>
                                </div>
                              )}
                              {tc.explanation && (
                                <div className="text-slate-400">
                                  {tc.explanation}
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-100">Code editor</span>
                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <Code2 className="h-3 w-3" />
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="bg-transparent text-xs text-slate-200 border border-white/15 rounded px-2 py-1"
                        >
                          <option value="javascript">JavaScript</option>
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={handleRunCode}
                        disabled={running || submitting}
                        className="inline-flex items-center rounded-md bg-emerald-600/90 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-60"
                      >
                        {running ? 'Running...' : 'Run'}
                      </button>
                    </div>
                  </div>
                  <Textarea
                    rows={16}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="// Write your solution here..."
                    className="min-h-[260px] rounded-xl border border-white/10 bg-slate-950/80 font-mono text-sm text-slate-100 placeholder:text-slate-500"
                  />
                </div>
                {runResult && (
                  <div className="mt-3 space-y-2">
                    <span className="text-xs font-medium text-slate-200">Run result</span>
                    <div className="rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-xs text-slate-100">
                      <div className="mb-1">
                        {typeof runResult.passedTestCases === 'number' &&
                        typeof runResult.totalTestCases === 'number' ? (
                          <span>
                            Passed{' '}
                            <span className="text-emerald-300">
                              {runResult.passedTestCases}/{runResult.totalTestCases}
                            </span>{' '}
                            simulated test cases
                          </span>
                        ) : (
                          <span>Evaluation completed.</span>
                        )}
                      </div>
                      {runResult.timeComplexity && (
                        <div className="text-[11px] text-slate-300">
                          Time complexity:{' '}
                          <span className="font-mono text-slate-100">
                            {runResult.timeComplexity}
                          </span>
                        </div>
                      )}
                      {runResult.spaceComplexity && (
                        <div className="text-[11px] text-slate-300">
                          Space complexity:{' '}
                          <span className="font-mono text-slate-100">
                            {runResult.spaceComplexity}
                          </span>
                        </div>
                      )}
                      {Array.isArray(runResult.issues) && runResult.issues.length > 0 && (
                        <div className="mt-2">
                          <div className="text-[11px] font-medium text-slate-200">Issues:</div>
                          <ul className="mt-1 list-disc pl-4 space-y-0.5 text-[11px] text-slate-300">
                            {runResult.issues.map((issue, idx) => (
                              <li key={idx}>{issue}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(runResult.optimizationSuggestions) &&
                        runResult.optimizationSuggestions.length > 0 && (
                          <div className="mt-2">
                            <div className="text-[11px] font-medium text-slate-200">
                              Optimization suggestions:
                            </div>
                            <ul className="mt-1 list-disc pl-4 space-y-0.5 text-[11px] text-slate-300">
                              {runResult.optimizationSuggestions.map((tip, idx) => (
                                <li key={idx}>{tip}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      {runResult.betterApproach && (
                        <div className="mt-2 text-[11px] text-slate-300">
                          <span className="font-medium text-slate-200">Better approach:</span>{' '}
                          {runResult.betterApproach}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {error && <Alert variant="destructive">{error}</Alert>}
              {infoMessage && !error && <Alert variant="success">{infoMessage}</Alert>}
            </CardContent>
          ) : (
            <CardContent className="space-y-4">
              <ScrollArea className="max-h-40 rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100">
                {question}
              </ScrollArea>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-100">Your answer</span>
                </div>
                <Textarea
                  rows={6}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  className="rounded-xl border border-white/10 bg-slate-950/70 text-slate-100 placeholder:text-slate-500"
                />
              </div>
              {error && <Alert variant="destructive">{error}</Alert>}
              {infoMessage && !error && <Alert variant="success">{infoMessage}</Alert>}
            </CardContent>
          )}
          <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button
              size="lg"
              className="w-full sm:w-auto gap-2"
              onClick={handleSubmit}
              disabled={submitting}
            >
              <Send className="h-4 w-4" />
              {submitting ? (isDSA ? 'Submitting code...' : 'Submitting...') : isDSA ? 'Submit code' : 'Submit answer'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
