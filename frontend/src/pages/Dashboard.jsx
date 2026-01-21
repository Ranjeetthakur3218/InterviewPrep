import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Plus, Clock, ChevronRight } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Skeleton } from '../components/ui/Skeleton'
import api from '../lib/axios'
import { useAuth } from '../context/AuthContext'

const MotionDiv = motion.div

export default function Dashboard() {
  const { user } = useAuth()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await api.get('/interview/history')
        const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : []
        setHistory(items)
      } catch {
        setHistory([])
      } finally {
        setLoading(false)
      }
    }

    fetchHistory()
  }, [])

  return (
    <div className="min-h-screen bg-[#020617] px-4 py-8 text-slate-100">
      <MotionDiv
        className="mx-auto max-w-5xl space-y-8"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight bg-clip-text text-transparent bg-linear-to-r from-indigo-300 via-purple-300 to-cyan-300">
              Welcome back, {user?.name}
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Review your past interviews or start a new AI-powered session.
            </p>
          </div>
          <Link to="/start">
            <Button size="lg" className="gap-2">
              <Plus className="w-4 h-4" />
              Start new interview
            </Button>
          </Link>
        </div>

        <div>
          <h2 className="mb-4 text-xl font-semibold text-slate-100">Recent interviews</h2>
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Card key={idx}>
                  <CardHeader className="pb-2">
                    <Skeleton className="h-5 w-32" />
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                  </CardContent>
                  <CardFooter>
                    <Skeleton className="h-9 w-full" />
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : history.length === 0 ? (
            <Card className="border-dashed border-white/10 bg-slate-900/60">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Clock className="mb-4 h-12 w-12 text-slate-500" />
                <h3 className="text-lg font-medium text-slate-100">No interviews yet</h3>
                <p className="mt-2 mb-6 max-w-sm text-slate-400">
                  Start your first AI-powered mock interview to get personalized feedback.
                </p>
                <Link to="/start">
                  <Button>Start interview</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {history.map((interview) => {
                const score = interview.overallScore ?? interview.finalScore
                const status = interview.status || (typeof score === 'number' ? 'completed' : 'pending')
                const createdAt = interview.createdAt ? new Date(interview.createdAt) : null
                return (
                  <MotionDiv
                    key={interview._id}
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                  >
                    <Card className="transition-shadow hover:shadow-[0_0_32px_rgba(15,23,42,0.95)]">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg text-slate-100">
                        {createdAt ? createdAt.toLocaleDateString() : 'Unknown date'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-sm text-slate-300">
                        Role:{' '}
                        <span className="font-medium text-slate-50">
                          {interview.role}
                        </span>
                      </p>
                      <p className="text-sm text-slate-400">
                        Score:{' '}
                        {typeof score === 'number' ? `${score}/100` : 'Pending'}
                      </p>
                      <div className="flex items-center gap-2">
                        <Badge variant={status === 'completed' ? 'success' : 'warning'}>
                          {status === 'completed' ? 'Completed' : 'In progress'}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {interview.questionsCount
                            ? `${interview.questionsCount} questions`
                            : ''}
                        </span>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Link to={`/report/${interview._id}`} className="w-full">
                        <Button variant="outline" className="w-full gap-2">
                          View report <ChevronRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </CardFooter>
                    </Card>
                  </MotionDiv>
                )
              })}
            </div>
          )}
        </div>
      </MotionDiv>
    </div>
  )
}
