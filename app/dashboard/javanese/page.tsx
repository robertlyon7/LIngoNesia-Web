"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Play, Lock, Trophy, Target, Clock, BookOpen, CheckCircle } from "lucide-react"
import { getLessonProgress, isLessonUnlocked } from "@/lib/progress"
import { lessons } from "@/data/lessons"
import { useAuth } from "@/components/auth-provider"

export default function JavaneseDashboardPage() {
  const { user } = useAuth()
  const [progress, setProgress] = useState<Record<string, number>>({})
  const [unlockedLessons, setUnlockedLessons] = useState<Record<string, boolean>>({})

  useEffect(() => {
    // Load progress from localStorage
    const lessonProgress: Record<string, number> = {}
    const lessonUnlocked: Record<string, boolean> = {}

    lessons.forEach((lesson) => {
      lessonProgress[lesson.id] = getLessonProgress(lesson.id)
      lessonUnlocked[lesson.id] = isLessonUnlocked(lesson.id)
    })

    setProgress(lessonProgress)
    setUnlockedLessons(lessonUnlocked)
  }, [])

  // Calculate course-specific stats
  const totalProgress = (Object.values(progress).reduce((sum, value) => sum + value, 0) / (lessons.length * 100)) * 100
  const completedLessons = Object.values(progress).filter((p) => p >= 100).length
  const currentLevel = Math.floor(completedLessons / 3) + 1 // 3 lessons per level
  const lessonsInCurrentLevel = completedLessons % 3
  const timeSpent = completedLessons * 15 // 15 minutes per lesson

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-10 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Button asChild variant="ghost" size="sm" className="mr-4 text-gray-900 dark:text-gray-100">
              <Link href="/dashboard" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to Languages</span>
              </Link>
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-500 dark:bg-blue-600 rounded-lg flex items-center justify-center text-white font-semibold text-sm">
                J
              </div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Javanese Course</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Course Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card className="border-0 shadow-sm bg-white dark:bg-slate-900 transition-colors duration-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <Target className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Current Level</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{currentLevel}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white dark:bg-slate-900 transition-colors duration-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                  <Trophy className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Lessons Done</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {completedLessons}/{lessons.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white dark:bg-slate-900 transition-colors duration-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                  <Clock className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Time Spent</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{timeSpent}m</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Lessons Grid */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Lessons</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lessons.map((lesson) => {
              const lessonProgress = progress[lesson.id] || 0
              const isUnlocked = unlockedLessons[lesson.id]

              return (
                <Card
                  key={lesson.id}
                  className={`border-0 shadow-sm overflow-hidden transition-all duration-200 ${
                    isUnlocked
                      ? "hover:shadow-md bg-white dark:bg-slate-900 cursor-pointer"
                      : "bg-gray-50 dark:bg-slate-900 opacity-60"
                  }`}
                >
                  {isUnlocked ? (
                    <Link href={`/lessons/${lesson.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">{lesson.title}</h3>
                            <div className="flex items-center gap-4 mt-2 text-xs text-gray-600 dark:text-gray-400">
                              <span className="flex items-center gap-1">
                                <BookOpen className="h-3 w-3" />
                                Level {lesson.level}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />~{Math.ceil(Math.random() * 15 + 5)}m
                              </span>
                            </div>
                          </div>
                          {lessonProgress >= 100 ? (
                            <CheckCircle className="h-6 w-6 text-green-500" />
                          ) : (
                            <BookOpen className="h-6 w-6 text-blue-500" />
                          )}
                        </div>

                        <div className="mb-4">
                          <div className="flex justify-between mb-2">
                            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Progress</span>
                            <span className="text-xs font-bold text-gray-900 dark:text-white">{lessonProgress}%</span>
                          </div>
                          <Progress value={lessonProgress} className="h-2" />
                        </div>

                        <Button className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white">
                          <Play className="h-4 w-4 mr-2" />
                          {lessonProgress >= 100 ? "Review Lesson" : lessonProgress > 0 ? "Continue" : "Start Lesson"}
                        </Button>
                      </CardContent>
                    </Link>
                  ) : (
                    <CardContent className="p-6 flex flex-col items-center justify-center min-h-[200px]">
                      <Lock className="h-8 w-8 text-gray-400 dark:text-gray-500 mb-2" />
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{lesson.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 text-center mt-1">
                        Complete previous lessons to unlock
                      </p>
                    </CardContent>
                  )}
                </Card>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
