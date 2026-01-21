import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, BrainCircuit, FileText, BarChart3, Code2, Sparkles } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'

const MotionSection = motion.section
const MotionDiv = motion.div

export default function Landing() {
  const features = [
    { icon: FileText, title: 'Resume Parsing', desc: 'Upload PDF resume. Extract context for role-aware questions.' },
    { icon: BrainCircuit, title: 'AI Questions', desc: 'Intro, project deep-dives, technical, and DSA coding.' },
    { icon: BarChart3, title: 'Deep Feedback', desc: 'Multi-dimensional scoring with strengths and improvement plan.' },
    { icon: Code2, title: 'DSA Evaluation', desc: 'Code assessment with complexity notes and suggestions.' },
    { icon: Sparkles, title: 'Hiring Signal', desc: 'Final summary and hiring recommendation to benchmark readiness.' },
  ]

  const steps = [
    { step: '01', title: 'Create Account', desc: 'Sign up securely using email and password.' },
    { step: '02', title: 'Upload Resume', desc: 'We parse your resume to tailor the interview.' },
    { step: '03', title: 'Answer Questions', desc: 'Practice intro, project, technical, and DSA coding.' },
    { step: '04', title: 'Review Feedback', desc: 'Get detailed AI feedback with a growth plan.' },
  ]

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 overflow-x-hidden flex flex-col">
      <header className="sticky top-0 z-50 border-b border-white/5 bg-black/40 backdrop-blur-xl">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between max-w-7xl">
          <Link to="/" className="text-xl font-semibold flex items-center gap-2">
            <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-linear-to-tr from-indigo-500 via-purple-500 to-pink-500">
              <BrainCircuit className="w-4 h-4 text-white" />
              <span className="pointer-events-none absolute inset-0 rounded-full bg-white/20 blur-xl" />
            </span>
            <span className="bg-clip-text text-transparent bg-linear-to-r from-indigo-300 via-purple-300 to-cyan-300">
              VRAZEN
            </span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button size="sm" className="gap-2">
                Get Started <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="grow">
        <section className="relative">
          <div className="pointer-events-none absolute inset-0 opacity-60">
            <div className="absolute -top-40 left-10 h-72 w-72 rounded-full bg-purple-600/40 blur-3xl" />
            <div className="absolute top-40 -right-20 h-80 w-80 rounded-full bg-indigo-500/40 blur-3xl" />
            <div className="absolute -bottom-30 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-cyan-500/30 blur-3xl" />
          </div>

          <MotionSection
            className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-24 max-w-7xl"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-10 items-center">
              <div className="space-y-8 text-center lg:text-left max-w-2xl mx-auto lg:mx-0">
              <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    VRAZEN  Where Interviews Become Intelligent.
                  </div>
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05]">
                    <span className="bg-clip-text text-transparent bg-linear-to-r from-indigo-400 via-purple-400 to-cyan-400">
                      Ace your next interview
                    </span>
                    <span className="block text-slate-300 mt-1">with a magical AI coach.</span>
                  </h1>
                  <p className="text-slate-300/80 text-lg sm:text-xl leading-relaxed max-w-xl mx-auto lg:mx-0">
                    Upload your resume and practice role-perfect interviews with deep, actionable feedback
                    that feels like a real hiring panel.
                  </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to="/register" className="w-full sm:w-auto">
                  <Button size="lg" className="gap-2 w-full shadow-lg shadow-purple-500/25">
                    Start Free <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/login" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full">
                    I already have an account
                  </Button>
                </Link>
              </div>

              <div className="flex items-center justify-center lg:justify-start gap-3 text-sm text-slate-400 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>No installation required. Runs entirely in your browser.</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <MotionDiv
                className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-[0_0_60px_rgba(15,23,42,0.9)] backdrop-blur-2xl relative"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <div className="absolute inset-px rounded-[1.4rem] bg-linear-to-tr from-indigo-500/15 via-purple-500/10 to-cyan-500/15 opacity-70 pointer-events-none" />
                <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {features.map((f) => (
                    <MotionDiv
                      key={f.title}
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                    >
                      <Card className="bg-slate-900/80 border-white/10 shadow-none">
                        <CardHeader className="pb-2">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-linear-to-tr from-indigo-500/20 via-purple-500/20 to-pink-500/20">
                              <f.icon className="w-5 h-5 text-indigo-300" />
                            </div>
                            <CardTitle className="text-sm font-semibold text-slate-50">
                              {f.title}
                            </CardTitle>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-xs text-slate-400 leading-snug">{f.desc}</p>
                        </CardContent>
                      </Card>
                    </MotionDiv>
                  ))}
                </div>
              </MotionDiv>
            </div>
            </div>
          </MotionSection>
        </section>

        <section className="border-t border-b border-white/5 bg-slate-950/80">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl space-y-12">
            <div className="text-center max-w-3xl mx-auto space-y-4 py-16">
              <h2 className="text-3xl font-semibold tracking-tight bg-clip-text text-transparent bg-linear-to-r from-indigo-300 via-purple-300 to-cyan-300">
                How it works
              </h2>
              <p className="text-lg text-slate-400">
                Four simple steps to master your interview skills and get hired.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((s) => (
                <motion.div
                  key={s.step}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 210, damping: 18 }}
                >
                  <Card className="relative overflow-hidden bg-slate-900/70 border-white/10">
                    <div className="pointer-events-none absolute top-0 right-0 p-4 opacity-10">
                      <span className="text-6xl font-black text-indigo-500">{s.step}</span>
                    </div>
                    <CardHeader className="pb-2 relative">
                      <div className="text-xs font-bold font-mono text-indigo-300 uppercase tracking-wider mb-2">
                        Step {s.step}
                      </div>
                      <CardTitle className="text-base text-slate-50">{s.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                      <p className="text-sm text-slate-400">{s.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 max-w-7xl">
          <motion.div
            className="relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 p-8 lg:p-12"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <div className="pointer-events-none">
              <div className="absolute top-0 right-0 -mr-24 -mt-24 h-72 w-72 rounded-full bg-purple-600/40 blur-3xl" />
              <div className="absolute bottom-0 left-0 -ml-24 -mb-24 h-80 w-80 rounded-full bg-indigo-500/40 blur-3xl" />
            </div>
            
            <div className="relative grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6 text-white">
                <h2 className="text-3xl font-semibold bg-clip-text text-transparent bg-linear-to-r from-indigo-200 via-purple-200 to-cyan-200">
                  Why candidates love it
                </h2>
                <div className="space-y-4 text-slate-200 text-sm sm:text-base">
                  {[
                    "Role-aware questions that reflect your resume and target position.",
                    "Immediate, multi-dimensional feedback instead of vague advice.",
                    "Concrete improvement plan across study, practice, and rehearsal.",
                    "Final hiring signal to benchmark readiness before real interviews."
                  ].map((item, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400 mt-0.5" />
                      <p>{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950/80 border border-white/10 p-8 rounded-2xl shadow-[0_0_40px_rgba(15,23,42,0.9)] space-y-6 lg:max-w-md lg:ml-auto w-full backdrop-blur-xl">
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-semibold text-slate-50">
                    Ready to start practicing?
                  </h3>
                  <p className="text-sm text-slate-400">
                    Join candidates using AI to rehearse, refine, and level up their interviews.
                  </p>
                </div>
                <div className="space-y-3">
                  <Link to="/register" className="block">
                    <Button className="w-full" size="lg">
                      Create Free Account
                    </Button>
                  </Link>
                  <Link to="/login" className="block">
                    <Button variant="outline" className="w-full" size="lg">
                      Login
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-white/5 bg-black/40 backdrop-blur-xl">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-4 max-w-7xl">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <BrainCircuit className="w-4 h-4" />
            <span>© {new Date().getFullYear()} VRAZEN. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6 text-sm font-medium text-slate-400">
            <Link to="/login" className="hover:text-slate-100 transition-colors">
              Login
            </Link>
            <Link to="/register" className="hover:text-slate-100 transition-colors">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
