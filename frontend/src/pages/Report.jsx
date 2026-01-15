import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../components/ui/Accordion'
import { Alert } from '../components/ui/Alert'
import { ScrollArea } from '../components/ui/ScrollArea'
import { Separator } from '../components/ui/Separator'
import { Skeleton } from '../components/ui/Skeleton'
import api from '../lib/axios'

export default function Report() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const { data } = await api.get(`/interview/${id}`)
        if (!active) return
        setReport(data)
      } catch (err) {
        if (!active) return
        const backendError = err.response?.data?.error
        if (backendError === 'NotFound') {
          setError('We could not find this interview report.')
        } else {
          setError('Unable to load feedback. Please try again.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-b from-white to-blue-50 px-4 py-8">
        <div className="mx-auto max-w-5xl space-y-6">
          <Skeleton className="h-8 w-40" />
          <Card>
            <CardContent className="space-y-4 py-6">
              <Skeleton className="h-6 w-64" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </CardContent>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-linear-to-b from-white to-blue-50 px-4 py-8">
        <div className="mx-auto max-w-xl space-y-4">
          <Button variant="ghost" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to dashboard
          </Button>
          <Alert variant="destructive">{error || 'No data available for this report.'}</Alert>
        </div>
      </div>
    )
  }

  const hiringSignal = report.questions?.[0]?.aiEvaluation?.hiringSignal
  const interviewerSummary = report.questions?.[0]?.aiEvaluation?.interviewerSummary

  return (
    <div className="min-h-screen bg-linear-to-b from-white to-blue-50 px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Interview Feedback</h1>
            <p className="text-sm text-gray-600">
              Role: {report.role} • Experience level: {report.experienceLevel}
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">Overall score</span>
              <Badge variant={report.finalScore >= 75 ? 'success' : report.finalScore >= 50 ? 'warning' : 'destructive'}>
                {report.finalScore}/100
              </Badge>
            </div>
            {hiringSignal && (
              <Badge variant="outline">
                Hiring signal: {hiringSignal}
              </Badge>
            )}
          </div>
        </div>

        {interviewerSummary && (
          <Alert variant="success">
            {interviewerSummary}
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Per-question feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-[70vh] pr-2">
              <div className="space-y-6">
                {report.questions.map((q, index) => (
                  <QuestionFeedback key={index} index={index} question={q} />
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function QuestionFeedback({ index, question }) {
  const evalData = question.aiEvaluation || {}
  const dimension = evalData.dimensionScores || {}
  const skills = evalData.skillMapping || {}

  return (
    <Card className="border-gray-200 shadow-sm">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="text-base">
            Q{index + 1}. {question.questionText}
          </CardTitle>
          <p className="text-xs text-gray-500">Your answer is kept private to you.</p>
        </div>
        <Badge variant={evalData.overallScore >= 7 ? 'success' : evalData.overallScore >= 4 ? 'warning' : 'destructive'}>
          Score: {evalData.overallScore ?? '-'} / 10
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="improvement">Improvement</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-3">
            <SectionList title="Strengths" items={evalData.strengths} />
            <SectionList title="Weaknesses" items={evalData.weaknesses} />
          </TabsContent>

          <TabsContent value="breakdown" className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <ScoreRow label="Conceptual correctness" value={dimension.conceptualCorrectness} />
              <ScoreRow label="Depth of understanding" value={dimension.depthOfUnderstanding} />
              <ScoreRow label="Practical application" value={dimension.practicalApplication} />
              <ScoreRow label="Communication" value={dimension.communication} />
              <ScoreRow label="Role alignment" value={dimension.roleAlignment} />
              <ScoreRow label="Interview impact" value={dimension.interviewImpact} />
            </div>
          </TabsContent>

          <TabsContent value="skills" className="space-y-3">
            <div className="grid gap-3 md:grid-cols-3">
              <TagList title="Demonstrated" items={skills.demonstrated} variant="success" />
              <TagList title="Weak" items={skills.weak} variant="warning" />
              <TagList title="Missing" items={skills.missing} variant="destructive" />
            </div>
          </TabsContent>

          <TabsContent value="improvement" className="space-y-3">
            <Accordion type="multiple">
              <AccordionItem value="dimensions">
                <AccordionTrigger value="dimensions">Dimension scores</AccordionTrigger>
                <AccordionContent value="dimensions">
                  <div className="space-y-1 text-sm">
                    <ScoreRow label="Conceptual correctness" value={dimension.conceptualCorrectness} />
                    <ScoreRow label="Depth of understanding" value={dimension.depthOfUnderstanding} />
                    <ScoreRow label="Practical application" value={dimension.practicalApplication} />
                    <ScoreRow label="Communication" value={dimension.communication} />
                    <ScoreRow label="Role alignment" value={dimension.roleAlignment} />
                    <ScoreRow label="Interview impact" value={dimension.interviewImpact} />
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="strengths-weaknesses">
                <AccordionTrigger value="strengths-weaknesses">Strengths vs weaknesses</AccordionTrigger>
                <AccordionContent value="strengths-weaknesses">
                  <div className="grid gap-4 md:grid-cols-2">
                    <SectionList title="Strengths" items={evalData.strengths} />
                    <SectionList title="Weaknesses" items={evalData.weaknesses} />
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="followups">
                <AccordionTrigger value="followups">Follow-up questions</AccordionTrigger>
                <AccordionContent value="followups">
                  <SectionList title="" items={evalData.followUpQuestions} />
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="model-answer">
                <AccordionTrigger value="model-answer">Model answer</AccordionTrigger>
                <AccordionContent value="model-answer">
                  {evalData.modelAnswer ? (
                    <p className="whitespace-pre-wrap text-sm text-gray-800">
                      {evalData.modelAnswer}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500">No model answer available.</p>
                  )}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </TabsContent>
        </Tabs>

        {Array.isArray(evalData.comparisonInsights) && evalData.comparisonInsights.length > 0 && (
          <>
            <Separator />
            <SectionList title="Interviewer insights" items={evalData.comparisonInsights} />
          </>
        )}
      </CardContent>
    </Card>
  )
}

function SectionList({ title, items }) {
  if (!items || items.length === 0) {
    return (
      <div className="text-sm text-gray-500">
        {title ? `${title}: ` : ''}No data available.
      </div>
    )
  }
  return (
    <div className="space-y-1">
      {title && <div className="text-sm font-medium text-gray-900">{title}</div>}
      <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
        {items.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

function ScoreRow({ label, value }) {
  if (value == null) return null
  return (
    <div className="flex items-center justify-between text-xs text-gray-700">
      <span>{label}</span>
      <span className="font-medium">{value}/10</span>
    </div>
  )
}

function TagList({ title, items, variant }) {
  return (
    <div className="space-y-1">
      <div className="text-sm font-medium text-gray-900">{title}</div>
      <div className="flex flex-wrap gap-1.5">
        {items && items.length > 0 ? (
          items.map((item, idx) => (
            <Badge key={idx} variant={variant}>
              {item}
            </Badge>
          ))
        ) : (
          <span className="text-xs text-gray-500">None</span>
        )}
      </div>
    </div>
  )
}
