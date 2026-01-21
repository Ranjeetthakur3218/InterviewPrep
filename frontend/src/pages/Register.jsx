import { useState } from 'react'
import { Link } from 'react-router-dom'
import { User, Mail, Lock } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Label } from '../components/ui/Label'
import { Alert } from '../components/ui/Alert'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!name || !email || !password) {
      setError('Please fill in all required fields.')
      return
    }
    try {
      setLoading(true)
      await register(name, email, password)
    } catch (err) {
      const backendError = err.response?.data?.error
      if (backendError === 'EmailInUse') {
        setError('An account with this email already exists.')
      } else if (backendError === 'MissingFields') {
        setError('Please fill in all required fields.')
      } else {
        setError('Unable to create account. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex items-center justify-center px-4 py-8">
      <div className="relative w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-[0_0_60px_rgba(15,23,42,1)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-0 opacity-60">
          <div className="absolute -top-40 -left-10 h-72 w-72 rounded-full bg-purple-600/40 blur-3xl" />
          <div className="absolute -bottom-40 right-0 h-80 w-80 rounded-full bg-cyan-500/30 blur-3xl" />
        </div>

        <div className="relative grid gap-0 md:grid-cols-2">
          <div className="p-8 sm:p-10 md:p-12 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Join candidates leveling up with AI
              </div>
              <div className="space-y-4">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-tight">
                  <span className="bg-clip-text text-transparent bg-linear-to-r from-indigo-400 via-purple-400 to-cyan-400">
                    VRAZEN –
                  </span>
                  <span className="block text-slate-100 mt-1">Where Interviews Become Intelligent.</span>
                </h1>
                <p className="text-sm sm:text-base text-slate-300/80 max-w-md">
                  Practice realistic interviews, get deep feedback, and track your progress across roles and companies.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t md:border-t-0 md:border-l border-white/10 bg-slate-950/70 flex items-center justify-center px-6 py-8 sm:px-10">
            <div className="w-full max-w-md">
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="inline-flex rounded-full bg-slate-900/80 p-1 text-xs">
                      <Link
                        to="/login"
                        className="px-3 py-1.5 rounded-full text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors"
                      >
                        Sign in
                      </Link>
                      <button
                        type="button"
                        className="px-3 py-1.5 rounded-full bg-slate-800 text-slate-100 shadow-sm"
                      >
                        Sign up
                      </button>
                    </div>
                  </div>
                  <CardTitle className="text-2xl text-slate-50">Create your account</CardTitle>
                  <p className="mt-1 text-sm text-slate-400">
                    It takes less than a minute to get your first interview ready.
                  </p>
                </CardHeader>
                <CardContent>
                  {error && (
                    <Alert variant="destructive" className="mb-4">
                      {error}
                    </Alert>
                  )}
                  <form className="space-y-4" onSubmit={handleSubmit}>
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <div className="relative">
                        <Input
                          id="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="pl-9"
                        />
                        <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <div className="relative">
                        <Input
                          id="email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-9"
                        />
                        <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type="password"
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-9"
                        />
                        <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                      </div>
                    </div>
                    <Button type="submit" className="w-full" size="lg" disabled={loading}>
                      {loading ? 'Creating account...' : 'Sign up'}
                    </Button>
                  </form>
                </CardContent>
                <CardFooter className="flex flex-col gap-2 text-sm text-slate-400">
                  <div className="w-full text-center">
                    <span>Already have an account? </span>
                    <Link to="/login" className="text-indigo-300 hover:text-indigo-200">
                      Sign in
                    </Link>
                  </div>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
