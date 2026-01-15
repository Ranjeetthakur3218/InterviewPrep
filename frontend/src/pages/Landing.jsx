import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, BrainCircuit, FileText, BarChart3, Code2, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

export default function Landing() {
  const features = [
    { icon: FileText, title: 'Resume Parsing', desc: 'Upload PDF resume. Extract context for role-aware questions.' },
    { icon: BrainCircuit, title: 'AI Questions', desc: 'Intro, project deep-dives, technical, and DSA coding.' },
    { icon: BarChart3, title: 'Deep Feedback', desc: 'Multi-dimensional scoring with strengths and improvement plan.' },
    { icon: Code2, title: 'DSA Evaluation', desc: 'Code assessment with complexity notes and suggestions.' },
    { icon: Sparkles, title: 'Hiring Signal', desc: 'Final summary and hiring recommendation to benchmark readiness.' },
  ];

  const steps = [
    { step: '01', title: 'Create Account', desc: 'Sign up securely using email and password.' },
    { step: '02', title: 'Upload Resume', desc: 'We parse your resume to tailor the interview.' },
    { step: '03', title: 'Answer Questions', desc: 'Practice intro, project, technical, and DSA coding.' },
    { step: '04', title: 'Review Feedback', desc: 'Get detailed AI feedback with a growth plan.' },
  ];

  return (
    <div className="min-h-screen bg-linear-to-b from-white to-blue-50 overflow-x-hidden flex flex-col">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between max-w-7xl">
          <Link to="/" className="text-xl font-bold text-blue-600 flex items-center gap-2">
            <BrainCircuit className="w-6 h-6" />
            <span>AI Interview Prep</span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex">Login</Button>
            </Link>
            <Link to="/register">
              <Button size="sm" className="gap-2 shadow-sm">Get Started <ArrowRight className="w-4 h-4" /></Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="grow">
        {/* Hero Section */}
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-24 max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <div className="space-y-8 text-center lg:text-left max-w-2xl mx-auto lg:mx-0">
              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 leading-[1.1]">
                  Ace your next interview with <span className="text-blue-600">AI</span>
                </h1>
                <p className="text-gray-600 text-lg sm:text-xl leading-relaxed max-w-xl mx-auto lg:mx-0">
                  Practice realistic interviews tailored to your resume and target role. Get deep, actionable feedback with a hiring signal and a personalized improvement plan.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to="/register" className="w-full sm:w-auto">
                  <Button size="lg" className="gap-2 w-full shadow-lg shadow-blue-600/20">
                    Start Free <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/login" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full">
                    I already have an account
                  </Button>
                </Link>
              </div>

              <div className="flex items-center justify-center lg:justify-start gap-3 text-sm text-gray-500 font-medium">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>No installation required. Works in your browser.</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] blur-3xl bg-linear-to-tr from-blue-200 via-indigo-200 to-purple-200 opacity-60 rounded-full" />
              <div className="rounded-2xl bg-white/60 backdrop-blur-sm shadow-xl border border-white/50 p-6 relative">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {features.map((f) => (
                    <Card key={f.title} className="bg-white/80 border-0 shadow-sm hover:shadow-md transition-shadow">
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-50 rounded-lg">
                            <f.icon className="w-5 h-5 text-blue-600" />
                          </div>
                          <CardTitle className="text-base font-semibold">{f.title}</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600 leading-snug">{f.desc}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="bg-white py-16 lg:py-24 border-y border-gray-100">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl space-y-12">
            <div className="text-center max-w-3xl mx-auto space-y-4">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">How it works</h2>
              <p className="text-lg text-gray-600">Four simple steps to master your interview skills and get hired.</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((s) => (
                <Card key={s.step} className="bg-gray-50/50 border-gray-100 hover:border-blue-200 transition-colors duration-300 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <span className="text-6xl font-black text-blue-600">{s.step}</span>
                  </div>
                  <CardHeader className="pb-2 relative">
                    <div className="text-xs font-bold font-mono text-blue-600 uppercase tracking-wider mb-2">Step {s.step}</div>
                    <CardTitle className="text-xl">{s.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="relative">
                    <p className="text-gray-600">{s.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonial / Why Section */}
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 max-w-7xl">
          <div className="bg-blue-600 rounded-3xl p-8 lg:p-12 overflow-hidden relative">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-blue-500 rounded-full blur-3xl opacity-50" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-indigo-600 rounded-full blur-3xl opacity-50" />
            
            <div className="relative grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6 text-white">
                <h2 className="text-3xl font-bold">Why candidates love it</h2>
                <div className="space-y-4 text-blue-100 text-lg">
                  {[
                    "Role-aware questions that reflect your resume and target position.",
                    "Immediate, multi-dimensional feedback instead of vague advice.",
                    "Concrete improvement plan across study, practice, and rehearsal.",
                    "Final hiring signal to benchmark readiness before real interviews."
                  ].map((item, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      <CheckCircle2 className="w-6 h-6 shrink-0 text-blue-300" />
                      <p>{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-xl space-y-6 lg:max-w-md lg:ml-auto w-full">
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-bold text-gray-900">Ready to start practicing?</h3>
                  <p className="text-sm text-gray-500">Join thousands of candidates aceing their interviews.</p>
                </div>
                <div className="space-y-3">
                  <Link to="/register" className="block">
                    <Button className="w-full" size="lg">Create Free Account</Button>
                  </Link>
                  <Link to="/login" className="block">
                    <Button variant="outline" className="w-full" size="lg">Login</Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-100 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-4 max-w-7xl">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <BrainCircuit className="w-4 h-4" />
            <span>© {new Date().getFullYear()} AI Interview Prep. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link to="/login" className="hover:text-blue-600 transition-colors">Login</Link>
            <Link to="/register" className="hover:text-blue-600 transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
