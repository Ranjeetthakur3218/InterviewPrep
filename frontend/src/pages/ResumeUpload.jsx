import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, FileText, Loader2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Label } from '../components/ui/Label'
import { Alert } from '../components/ui/Alert'
import { Progress } from '../components/ui/Progress'
import api from '../lib/axios'

export default function ResumeUpload() {
  const [file, setFile] = useState(null)
  const [resumeText, setResumeText] = useState('')
  const [role, setRole] = useState('Full Stack Developer')
  const [experienceLevel, setExperienceLevel] = useState('Mid')
  const [uploading, setUploading] = useState(false)
  const [starting, setStarting] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const navigate = useNavigate()

  const handleFileSelect = (selected) => {
    if (selected && selected[0]) {
      setFile(selected[0])
      setError('')
    }
  }

  const handleFileChange = (e) => {
    handleFileSelect(e.target.files)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!dragActive) setDragActive(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
  }

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    setError('')
    setUploadProgress(10)
    const formData = new FormData()
    formData.append('resume', file)

    try {
      const { data } = await api.post('/resume/upload', formData, {
        onUploadProgress: (event) => {
          if (!event.total) return
          const percent = Math.round((event.loaded / event.total) * 100)
          setUploadProgress(percent)
        },
      })
      setResumeText(data.text)
      setUploadProgress(100)
    } catch (error) {
      const backendError = error.response?.data?.error
      if (backendError === 'InvalidFileType') {
        setError('Please upload a valid PDF resume file.')
      } else if (backendError === 'FileTooLarge') {
        setError('File is too large (maximum size is 5MB).')
      } else if (backendError === 'Unauthorized') {
        setError('Your session has expired. Please log in again.')
      } else if (backendError) {
        setError(backendError)
      } else {
        setError('Failed to parse resume. Please try again.')
      }
      setUploadProgress(0)
    } finally {
      setUploading(false)
    }
  }

  const handleStartInterview = async () => {
    if (!resumeText || !role) return

    setStarting(true)
    setError('')
    try {
      const { data } = await api.post('/interview/start', {
        resumeText,
        role,
        experienceLevel,
      })
      navigate(`/interview/${data.interviewId}`, { state: { initialData: data } })
    } catch {
      setError('Failed to start interview. Please try again.')
    } finally {
      setStarting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 px-4 py-10 flex items-start justify-center">
      <div className="w-full max-w-5xl space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Step 1 · Setup your interview
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            <span className="bg-clip-text text-transparent bg-linear-to-r from-indigo-400 via-purple-400 to-cyan-400">
              Upload your resume
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300/80 max-w-2xl mx-auto">
            Upload your resume and define your target role. We will tailor the interview questions based on your experience.
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            {error}
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-slate-50">1. Upload resume (PDF)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
                dragActive ? 'border-indigo-400 bg-indigo-500/10' : 'border-white/15 bg-slate-950/60'
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <Upload className="h-8 w-8 text-indigo-400" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-100">
                  Drag and drop your resume here
                </p>
                <p className="text-xs text-slate-400">
                  PDF only, up to 5MB
                </p>
              </div>
              <div>
                <label className="inline-flex items-center rounded-full border border-white/15 bg-slate-900/80 px-4 py-1.5 text-sm font-medium text-slate-100 shadow-sm cursor-pointer hover:bg-slate-800/90 hover:border-white/25 transition-colors">
                  <span>Browse files</span>
                  <Input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
              {file && (
                <p className="text-xs text-slate-300">
                  Selected: <span className="font-medium">{file.name}</span>
                </p>
              )}
            </div>

            {uploading && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Uploading and parsing resume...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="bg-slate-800" />
              </div>
            )}

            <div className="flex justify-end">
              <Button
                onClick={handleUpload}
                disabled={!file || uploading || !!resumeText}
                variant="secondary"
                className="gap-2"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    {resumeText ? 'Parsed' : 'Upload & parse'}
                  </>
                )}
              </Button>
            </div>

            {resumeText && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
                <FileText className="h-4 w-4" />
                <span>Resume parsed successfully. ({resumeText.length} characters)</span>
              </div>
            )}
          </CardContent>
        </Card>

        {resumeText && (
          <Card>
            <CardHeader>
            <CardTitle className="text-slate-50">2. Interview details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="role">Target role</Label>
                <Input
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Senior Frontend Engineer"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="level">Experience level</Label>
                <select
                  id="level"
                  className="flex h-10 w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                >
                  <option value="Junior">Junior (0-2 years)</option>
                  <option value="Mid">Mid-Level (3-5 years)</option>
                  <option value="Senior">Senior (5+ years)</option>
                </select>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                onClick={handleStartInterview}
                disabled={starting || !role}
                className="w-full"
                size="lg"
              >
                {starting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating questions...
                  </>
                ) : (
                  'Start AI interview'
                )}
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </div>
  )
}
