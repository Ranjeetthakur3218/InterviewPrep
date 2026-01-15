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
          language: 'javascript',
        })
        setInfoMessage('DSA round completed. Generating final feedback.')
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
      <div className="min-h-screen flex items-center justify-center bg-linear-to-b from-white to-blue-50 px-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Interview session not found</CardTitle>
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
    <div className="min-h-screen bg-linear-to-b from-white to-blue-50 px-4 py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">AI Interview Session</h1>
            <p className="text-sm text-gray-600">Answer each question thoughtfully. Timing is visible but not strict.</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline">
              Phase: {phase.replace('PHASE_', '').replace('_', ' ')}
            </Badge>
            <Badge variant={isDSA ? 'warning' : 'default'}>
              {QUESTION_TYPE_LABEL[questionType] || 'Question'}
            </Badge>
          </div>
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <CardTitle>Current question</CardTitle>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <Clock className="h-3 w-3" />
                <span>{timeLeft > 0 ? `${timeLeft}s remaining (soft)` : 'Time over, you can still answer.'}</span>
              </div>
            </div>
            <div className="w-full md:w-64">
              <Progress value={progressValue} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ScrollArea className="max-h-40 rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-800">
              {question}
            </ScrollArea>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-800">
                  {isDSA ? 'Code editor' : 'Your answer'}
                </span>
                {isDSA && (
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <Code2 className="h-3 w-3" />
                    Write clear, readable code.
                  </span>
                )}
              </div>
              <Textarea
                rows={isDSA ? 12 : 6}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder={isDSA ? 'Write your solution here...' : 'Type your answer here...'}
              />
            </div>

            {error && <Alert variant="destructive">{error}</Alert>}
            {infoMessage && !error && <Alert variant="success">{infoMessage}</Alert>}
          </CardContent>
          <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button
              size="lg"
              className="w-full sm:w-auto gap-2"
              onClick={handleSubmit}
              disabled={submitting}
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit answer'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
