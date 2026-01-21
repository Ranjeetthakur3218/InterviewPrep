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
      <div className="min-h-screen bg-[#020617] text-slate-100 px-4 py-10 flex items-start justify-center">
        <div className="w-full max-w-5xl space-y-6">
          <Skeleton className="h-8 w-40 bg-slate-800" />
          <Card>
            <CardContent className="space-y-4 py-6">
              <Skeleton className="h-6 w-64 bg-slate-800" />
              <Skeleton className="h-4 w-full bg-slate-800" />
              <Skeleton className="h-4 w-5/6 bg-slate-800" />
            </CardContent>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-40 w-full bg-slate-800" />
            <Skeleton className="h-40 w-full bg-slate-800" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-[#020617] text-slate-100 px-4 py-10 flex items-start justify-center">
        <div className="w-full max-w-xl space-y-4">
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

  const phaseBuckets = {
    intro: { label: 'Intro', count: 0, totalScore: 0 },
    project: { label: 'Project', count: 0, totalScore: 0 },
    technical: { label: 'Technical', count: 0, totalScore: 0 },
    dsa: { label: 'DSA', count: 0, totalScore: 0 },
  }

  if (Array.isArray(report.questions)) {
    for (const q of report.questions) {
      const type = q.questionType
      const bucket = type && phaseBuckets[type]
      if (!bucket) continue
      bucket.count += 1
      const score = q.aiEvaluation?.overallScore
      if (typeof score === 'number') {
        bucket.totalScore += score
      }
    }
  }

  const phaseItems = Object.values(phaseBuckets)
    .filter((item) => item.count > 0)
    .map((item) => {
      const avg = item.totalScore && item.count > 0 ? Math.round((item.totalScore / item.count) * 10) / 10 : null
      return { label: item.label, count: item.count, avgScore: avg }
    })

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 px-4 py-10 flex items-start justify-center">
      <div className="w-full max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/dashboard')} className="text-slate-300 hover:text-slate-100">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to dashboard
          </Button>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
            Interview summary
          </div>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-stretch md:justify-between">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              <span className="bg-clip-text text-transparent bg-linear-to-r from-indigo-400 via-purple-400 to-cyan-400">
                Interview feedback
              </span>
            </h1>
            <p className="text-sm text-slate-300/80">
              Role: {report.role} • Experience level: {report.experienceLevel}
            </p>
            <p className="text-xs text-slate-500">
              Each question contributes to your final score and improvement plan.
            </p>
          </div>
          <Card className="md:w-64 border-white/10 bg-slate-950/70">
            <CardContent className="py-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-300/80">
                <span>Overall score</span>
              </div>
              <div className="text-3xl font-semibold text-slate-50">
                {report.finalScore}
                <span className="ml-1 text-base text-slate-400">/100</span>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <Badge variant={report.finalScore >= 75 ? 'success' : report.finalScore >= 50 ? 'warning' : 'destructive'}>
                  {report.finalScore >= 75 ? 'Strong' : report.finalScore >= 50 ? 'Developing' : 'Needs work'}
                </Badge>
                {hiringSignal && (
                  <Badge variant="outline" className="border-white/25 text-slate-100">
                    {hiringSignal}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Based on {report.questionsCount ?? report.questions.length} scored questions.
              </p>
            </CardContent>
          </Card>
        </div>

        {phaseItems.length > 0 && (
          <Card className="border-white/10 bg-slate-950/80">
            <CardContent className="py-3">
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
                {phaseItems.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-xs text-slate-300"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-100">{item.label}</span>
                      <span className="text-slate-400">
                        {item.count} {item.count === 1 ? 'Q' : 'Qs'}
                      </span>
                    </div>
                    {item.avgScore != null && (
                      <div className="mt-1 text-[11px] text-slate-400">
                        Avg score:{' '}
                        <span className="font-semibold text-slate-100">
                          {item.avgScore}
                        </span>
                        /10
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {interviewerSummary && <Alert variant="success">{interviewerSummary}</Alert>}

        <Card className="border-white/10 bg-slate-950/80">
          <CardHeader>
            <CardTitle className="text-slate-50">Per-question feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-[70vh] pr-2">
              <div className="space-y-4">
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
    <Card className="border-white/10 bg-slate-950/80 shadow-[0_0_25px_rgba(15,23,42,0.9)]">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="text-base text-slate-50">
            Q{index + 1}. {question.questionText}
          </CardTitle>
          <p className="text-xs text-slate-400">Your answer is kept private to you.</p>
        </div>
        <Badge variant={evalData.overallScore >= 7 ? 'success' : evalData.overallScore >= 4 ? 'warning' : 'destructive'}>
          Score: {evalData.overallScore ?? '-'} / 10
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="overview">
          <TabsList className="bg-slate-900/80">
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
      <div className="text-sm text-slate-400">
        {title ? `${title}: ` : ''}No data available.
      </div>
    )
  }
  return (
    <div className="space-y-1">
      {title && <div className="text-sm font-medium text-slate-100">{title}</div>}
      <ul className="list-disc pl-5 space-y-1 text-sm text-slate-300">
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
    <div className="flex items-center justify-between text-xs text-slate-300">
      <span>{label}</span>
      <span className="font-medium">{value}/10</span>
    </div>
  )
}

function TagList({ title, items, variant }) {
  return (
    <div className="space-y-1">
      <div className="text-sm font-medium text-slate-100">{title}</div>
      <div className="flex flex-wrap gap-1.5">
        {items && items.length > 0 ? (
          items.map((item, idx) => (
            <Badge key={idx} variant={variant}>
              {item}
            </Badge>
          ))
        ) : (
          <span className="text-xs text-slate-400">None</span>
        )}
      </div>
    </div>
  )
}
