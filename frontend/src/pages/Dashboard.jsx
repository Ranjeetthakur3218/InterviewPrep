import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Clock, ChevronRight } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Skeleton } from '../components/ui/Skeleton'
import api from '../lib/axios'
import { useAuth } from '../context/AuthContext'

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
    <div className="min-h-screen bg-linear-to-b from-white to-blue-50 px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user?.name}</h1>
            <p className="mt-2 text-sm text-gray-600">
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
          <h2 className="mb-4 text-xl font-semibold">Recent interviews</h2>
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
            <Card className="border-dashed bg-gray-50">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Clock className="mb-4 h-12 w-12 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-900">No interviews yet</h3>
                <p className="mt-2 mb-6 max-w-sm text-gray-500">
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
                  <Card key={interview._id} className="transition-shadow hover:shadow-md">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">
                        {createdAt ? createdAt.toLocaleDateString() : 'Unknown date'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-sm text-gray-600">
                        Role: <span className="font-medium">{interview.role}</span>
                      </p>
                      <p className="text-sm text-gray-500">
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
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
