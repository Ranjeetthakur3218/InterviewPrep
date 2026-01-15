// import fetch from 'node-fetch'; // Native fetch in Node 18+

const BASE_URL = 'http://localhost:4000/api';

async function postJson(url, body, token) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
  const text = await res.text()
  if (!res.ok) {
    throw new Error(`${res.status} ${text}`)
  }
  return JSON.parse(text || '{}')
}

async function getJson(url, token) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(url, { headers })
  const text = await res.text()
  if (!res.ok) {
    throw new Error(`${res.status} ${text}`)
  }
  return JSON.parse(text || '{}')
}

async function testInterviewFlow() {
  try {
    // 0. Register User
    console.log('0. Registering User...');
    const randomSuffix = Math.floor(Math.random() * 10000);
    const email = `test${randomSuffix}@example.com`;
    const password = 'password123';
    
    const regData = await postJson(`${BASE_URL}/auth/register`, {
      name: 'Test User',
      email,
      password,
    })
    const token = regData.token;
    console.log('   User Registered. Token:', token.substring(0, 20) + '...');

    // 1. Start Interview
    console.log('1. Starting Interview...');
    const startData = await postJson(
      `${BASE_URL}/interview/start`,
      {
        resumeText: 'Software Engineer with 5 years of experience in React and Node.js.',
        role: 'Frontend Developer',
        experienceLevel: 'Mid',
      },
      token
    )
    console.log('   Interview Started:', startData.interviewId);
    console.log('   Question:', startData.question);

    const interviewId = startData.interviewId;

    // 2. Walk through all phases (Intro -> Project -> Technical -> DSA)
    let currentPhase = startData.currentPhase
    let nextQuestionType = startData.questionType
    let iteration = 1

    while (true) {
      console.log(`2.${iteration} Submitting answer for phase=${currentPhase}, type=${nextQuestionType}...`)

      if (nextQuestionType === 'dsa') {
        const codeAnswer = `function solve() { /* dummy solution */ return 42 }`
        const dsaData = await postJson(
          `${BASE_URL}/interview/${interviewId}/submit-code`,
          {
            code: codeAnswer,
            language: 'javascript',
          },
          token
        )
        console.log('   DSA evaluation received.')
        console.log('   Next phase:', dsaData.nextPhase)
        console.log('   Overall feedback summary:', dsaData.overallFeedback?.summary)

        if (dsaData.nextPhase === 'COMPLETED') {
          console.log('   Interview completed via DSA.')
          const reportId = dsaData.reportId
          if (reportId) {
            console.log('3. Fetching report by reportId:', reportId)
            const report = await getJson(`${BASE_URL}/interview/${reportId}`, token)
            console.log('   Report loaded. Role:', report.role)
            console.log('   Final score:', report.finalScore)
          } else {
            console.log('   No reportId returned from DSA completion.')
          }
          break
        }
      } else {
        const answerText = `Sample answer for ${currentPhase} / ${nextQuestionType} (${iteration})`
        const answerData = await postJson(
          `${BASE_URL}/interview/${interviewId}/answer`,
          { answer: answerText },
          token
        )

        console.log('   Answer Submitted Successfully.')
        console.log('   Feedback score:', answerData.feedback?.score)
        console.log('   Next phase:', answerData.nextPhase)
        console.log('   Next question type:', answerData.questionType)

        if (answerData.nextPhase === 'COMPLETED') {
          console.log('   Interview completed via text questions.')
          const reportId = answerData.reportId
          if (reportId) {
            console.log('3. Fetching report by reportId:', reportId)
            const report = await getJson(`${BASE_URL}/interview/${reportId}`, token)
            console.log('   Report loaded. Role:', report.role)
            console.log('   Final score:', report.finalScore)
          } else {
            console.log('   No reportId returned from completion.')
          }
          break
        }

        currentPhase = answerData.nextPhase
        nextQuestionType = answerData.questionType
      }

      iteration += 1
      if (iteration > 20) {
        throw new Error('Too many iterations, state machine may be stuck')
      }
    }

    console.log('SUCCESS: Full interview flow and report fetch verified.');

  } catch (error) {
    console.error('FAILURE:', error.message);
  }
}

testInterviewFlow();
