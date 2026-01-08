"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, Heart, Lock, Trophy, Clock, Zap } from "lucide-react"
import { getQuizData } from "@/data/quizData"
import { saveQuizProgress, isLessonUnlocked } from "@/lib/progress"
import { lessons } from "@/data/lessons"
import { useAuth } from "@/components/auth-provider"

interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: string
}

export default function QuizPage({ params }: { params: { id: string } }) {
  const { id } = params
  const router = useRouter()
  const { user } = useAuth()
  const [quizData, setQuizData] = useState<QuizQuestion[]>([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [lives, setLives] = useState(3)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [lessonTitle, setLessonTitle] = useState("")
  const [lessonLevel, setLessonLevel] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [streak, setStreak] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [timeLeft, setTimeLeft] = useState(30)
  const [timerActive, setTimerActive] = useState(false)

  useEffect(() => {
    // Wrap in try/catch to handle any potential errors
    try {
      // Check if lesson is unlocked
      if (typeof window !== "undefined") {
        const unlocked = isLessonUnlocked(id)
        setIsUnlocked(unlocked)

        if (!unlocked) {
          // Redirect if lesson is locked
          router.push("/dashboard/javanese")
          return
        }

        // Find lesson info
        const lesson = lessons.find((l) => l.id === id)
        if (lesson) {
          setLessonTitle(lesson.title)
          setLessonLevel(lesson.level)
        }

        // Load quiz data
        const data = getQuizData(id)
        if (data) {
          setQuizData(data)
          setTimerActive(true)
        } else {
          // Redirect if quiz not found
          router.push("/dashboard/javanese")
        }
      }
    } catch (error) {
      console.error("Error initializing quiz:", error)
    } finally {
      setIsLoading(false)
    }
  }, [id, router])

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (timerActive && timeLeft > 0 && selectedAnswer === null) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
    } else if (timeLeft === 0 && selectedAnswer === null) {
      // Auto-select wrong answer when time runs out
      handleAnswerSelect("")
    }
    return () => clearInterval(interval)
  }, [timerActive, timeLeft, selectedAnswer])

  const resetQuiz = () => {
    setCurrentQuestion(0)
    setSelectedAnswer(null)
    setIsCorrect(null)
    setScore(0)
    setQuizCompleted(false)
    setLives(3)
    setStreak(0)
    setTimeLeft(30)
    setTimerActive(true)
  }

  const handleAnswerSelect = (answer: string) => {
    if (selectedAnswer !== null) return // Prevent changing answer after selection

    setSelectedAnswer(answer)
    setTimerActive(false)
    const correct = answer === quizData[currentQuestion]?.correctAnswer
    setIsCorrect(correct)

    if (correct) {
      setScore(score + 1)
      setStreak(streak + 1)
    } else {
      // Reduce lives on incorrect answer
      setLives(lives - 1)
      setStreak(0)
    }

    // Move to next question after delay or end quiz if out of lives
    setTimeout(() => {
      if (lives <= 1 && !correct) {
        // Game over - out of lives
        setQuizCompleted(true)
        const progressPercentage = Math.round((score / quizData.length) * 100)
        saveQuizProgress(id, progressPercentage)
      } else if (currentQuestion < quizData.length - 1) {
        setCurrentQuestion(currentQuestion + 1)
        setSelectedAnswer(null)
        setIsCorrect(null)
        setTimeLeft(30)
        setTimerActive(true)
        setShowHint(false)
      } else {
        // Quiz completed
        setQuizCompleted(true)
        const progressPercentage = Math.round(((score + (correct ? 1 : 0)) / quizData.length) * 100)
        saveQuizProgress(id, progressPercentage)
      }
    }, 1500)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center transition-colors duration-200">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full animate-pulse mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading quiz...</p>
        </div>
      </div>
    )
  }

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center transition-colors duration-200">
        <Card className="border-0 shadow-lg bg-white dark:bg-slate-900">
          <CardContent className="p-8 text-center">
            <Lock className="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Quiz Locked</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Complete the lesson to unlock this quiz.</p>
            <Button
              asChild
              className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white"
            >
              <Link href="/dashboard/javanese">Back to Lessons</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (quizData.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 px-4">
        <div className="text-center p-6 bg-white rounded-xl shadow-sm max-w-md border w-full">
          <h2 className="text-xl font-bold mb-2">Quiz Not Found</h2>
          <p className="text-muted-foreground mb-4">We couldn't find the quiz you're looking for.</p>
          <Button asChild className="bg-blue-600 hover:bg-blue-700 w-full">
            <Link href="/dashboard/javanese">Return to Lessons</Link>
          </Button>
        </div>
      </div>
    )
  }

  if (quizCompleted) {
    const finalScore = Math.round((score / quizData.length) * 100)
    const passed = finalScore >= 70

    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-200">
        {/* Header */}
        <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-20 transition-colors duration-200">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-3">
                <Button asChild variant="ghost" size="sm" className="text-gray-900 dark:text-gray-100">
                  <Link href="/dashboard/javanese" className="flex items-center gap-2">
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                </Button>
                <h1 className="text-lg font-semibold text-gray-900 dark:text-white">{lessonTitle} Quiz</h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Heart
                    className={`h-5 w-5 ${lives <= 0 ? "text-gray-300 dark:text-gray-600" : "text-red-500 dark:text-red-400"}`}
                  />
                  <span className="font-semibold text-gray-900 dark:text-white">{Math.max(0, lives)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500 dark:text-yellow-400" />
                  <span className="font-semibold text-gray-900 dark:text-white">{streak}</span>
                </div>
                {timerActive && (
                  <div
                    className={`flex items-center gap-2 ${timeLeft <= 10 ? "text-red-600 dark:text-red-400" : "text-gray-900 dark:text-gray-100"}`}
                  >
                    <Clock className="h-5 w-5" />
                    <span className="font-semibold">{timeLeft}s</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Quiz Completed */}
          <Card className="border-0 shadow-lg bg-white dark:bg-slate-900 transition-colors duration-200">
            <CardContent className="p-8 text-center">
              <Trophy
                className={`h-16 w-16 mx-auto mb-4 ${passed ? "text-yellow-500 dark:text-yellow-400" : "text-gray-400 dark:text-gray-500"}`}
              />
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {passed ? "Quiz Completed!" : "Keep Practicing!"}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                You scored{" "}
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {score}/{quizData.length}
                </span>
              </p>
              <p
                className={`text-sm mb-6 ${passed ? "text-green-600 dark:text-green-400" : "text-orange-600 dark:text-orange-400"}`}
              >
                {passed
                  ? "Congratulations! You passed and unlocked the next lesson!"
                  : "You need 70% or higher to pass. Try again!"}
              </p>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="p-4 bg-green-50 dark:bg-green-900 rounded-lg">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{score}</p>
                  <p className="text-xs text-green-600 dark:text-green-400">Correct</p>
                </div>
                <div className="p-4 bg-red-50 dark:bg-red-900 rounded-lg">
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">{quizData.length - score}</p>
                  <p className="text-xs text-red-600 dark:text-red-400">Incorrect</p>
                </div>
                <div
                  className={`p-4 rounded-lg ${passed ? "bg-yellow-50 dark:bg-yellow-900" : "bg-gray-50 dark:bg-gray-800"}`}
                >
                  <p
                    className={`text-2xl font-bold ${passed ? "text-yellow-600 dark:text-yellow-400" : "text-gray-600 dark:text-gray-400"}`}
                  >
                    {finalScore}%
                  </p>
                  <p
                    className={`text-xs ${passed ? "text-yellow-600 dark:text-yellow-400" : "text-gray-600 dark:text-gray-400"}`}
                  >
                    Accuracy
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  asChild
                  className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white"
                >
                  <Link href="/dashboard/javanese">Back to Lessons</Link>
                </Button>
                <Button
                  onClick={resetQuiz}
                  variant="outline"
                  className="w-full border-gray-300 dark:border-slate-700 text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-slate-800 bg-transparent"
                >
                  Retake Quiz
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  // Safety check to ensure we have a valid question
  const question = quizData[currentQuestion] || {
    id: "",
    question: "Loading question...",
    options: ["Option 1", "Option 2", "Option 3", "Option 4"],
    correctAnswer: "",
  }

  const progress = (currentQuestion / quizData.length) * 100

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-20 transition-colors duration-200">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <Button asChild variant="ghost" size="sm" className="text-gray-900 dark:text-gray-100">
                <Link href="/dashboard/javanese" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white">{lessonTitle} Quiz</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Heart
                  className={`h-5 w-5 ${lives <= 0 ? "text-gray-300 dark:text-gray-600" : "text-red-500 dark:text-red-400"}`}
                />
                <span className="font-semibold text-gray-900 dark:text-white">{Math.max(0, lives)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-yellow-500 dark:text-yellow-400" />
                <span className="font-semibold text-gray-900 dark:text-white">{streak}</span>
              </div>
              {timerActive && (
                <div
                  className={`flex items-center gap-2 ${timeLeft <= 10 ? "text-red-600 dark:text-red-400" : "text-gray-900 dark:text-gray-100"}`}
                >
                  <Clock className="h-5 w-5" />
                  <span className="font-semibold">{timeLeft}s</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <>
          {/* Progress */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Question {currentQuestion + 1} of {quizData.length}
              </span>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Score: {score}</span>
            </div>
            <Progress value={((currentQuestion + 1) / quizData.length) * 100} className="h-2" />
          </div>

          {/* Question Card */}
          <Card className="border-0 shadow-lg bg-white dark:bg-slate-900 mb-8 transition-colors duration-200">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">{quizData[currentQuestion]?.question}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {quizData[currentQuestion]?.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      if (selectedAnswer !== null) return
                      setSelectedAnswer(option)
                      const correct = option === quizData[currentQuestion].correctAnswer
                      setIsCorrect(correct)
                      setTimerActive(false)
                      if (correct) {
                        setScore(score + 1)
                        setStreak(streak + 1)
                      } else {
                        setLives(lives - 1)
                        setStreak(0)
                      }
                    }}
                    disabled={selectedAnswer !== null}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                      selectedAnswer === option
                        ? isCorrect
                          ? "bg-green-50 dark:bg-green-900 border-green-500 dark:border-green-500"
                          : "bg-red-50 dark:bg-red-900 border-red-500 dark:border-red-500"
                        : "border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800"
                    } ${selectedAnswer === null ? "cursor-pointer" : "cursor-default"}`}
                  >
                    <p
                      className={`font-medium ${
                        selectedAnswer === option
                          ? isCorrect
                            ? "text-green-700 dark:text-green-200"
                            : "text-red-700 dark:text-red-200"
                          : "text-gray-900 dark:text-gray-100"
                      }`}
                    >
                      {option}
                    </p>
                  </button>
                ))}
              </div>

              {selectedAnswer && (
                <div
                  className={`mt-6 p-4 rounded-lg ${isCorrect ? "bg-green-50 dark:bg-green-900" : "bg-red-50 dark:bg-red-900"}`}
                >
                  <p
                    className={`font-semibold ${isCorrect ? "text-green-700 dark:text-green-200" : "text-red-700 dark:text-red-200"}`}
                  >
                    {isCorrect ? "Correct!" : "Incorrect"}
                  </p>
                  {!isCorrect && (
                    <p
                      className={`text-sm mt-2 ${isCorrect ? "text-green-700 dark:text-green-200" : "text-red-600 dark:text-red-200"}`}
                    >
                      The correct answer is:{" "}
                      <span className="font-semibold">{quizData[currentQuestion]?.correctAnswer}</span>
                    </p>
                  )}
                </div>
              )}
            </CardContent>
            {selectedAnswer && (
              <CardFooter className="pt-0">
                <Button
                  onClick={() => {
                    if (lives <= 0) {
                      // Game over
                      setQuizCompleted(true)
                      const progressPercentage = Math.round((score / quizData.length) * 100)
                      saveQuizProgress(id, progressPercentage)
                    } else if (currentQuestion + 1 < quizData.length) {
                      setCurrentQuestion(currentQuestion + 1)
                      setSelectedAnswer(null)
                      setIsCorrect(null)
                      setShowHint(false)
                      setTimeLeft(30)
                      setTimerActive(true)
                    } else {
                      setQuizCompleted(true)
                      const finalScoreValue = isCorrect ? score + 1 : score
                      const progressPercentage = Math.round((finalScoreValue / quizData.length) * 100)
                      saveQuizProgress(id, progressPercentage)
                    }
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white"
                >
                  {lives <= 0
                    ? "See Results"
                    : currentQuestion + 1 === quizData.length
                      ? "Finish Quiz"
                      : "Next Question"}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardFooter>
            )}
          </Card>
        </>
      </main>
    </div>
  )
}
