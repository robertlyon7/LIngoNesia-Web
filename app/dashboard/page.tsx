"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  LogOut,
  BookOpen,
  Trophy,
  Clock,
  ArrowRight,
  Zap,
  Home,
  Settings,
  Bell,
  Menu,
  X,
  Target,
  Award,
  Flame,
  Star,
  ChevronRight,
  ChevronLeft,
} from "lucide-react"
import { useAuth } from "@/components/auth-provider"
import { LogoIcon } from "@/components/logo-icon"
import { getLessonProgress } from "@/lib/progress"
import { lessons } from "@/data/lessons"

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [stats, setStats] = useState({
    totalCoursesCompleted: 0,
    totalLessonsCompleted: 0,
    totalTimeSpent: 0,
    currentStreak: 7,
  })

  useEffect(() => {
    // Calculate stats across all courses
    let completedLessons = 0
    let completedCourses = 0

    // For Javanese course
    const javaneseProgress = lessons.map((lesson) => getLessonProgress(lesson.id))
    const javaneseCompleted = javaneseProgress.filter((p) => p >= 100).length
    completedLessons += javaneseCompleted

    if (javaneseCompleted === lessons.length) {
      completedCourses += 1
    }

    setStats({
      totalCoursesCompleted: completedCourses,
      totalLessonsCompleted: completedLessons,
      totalTimeSpent: completedLessons * 15, // Assume 15 minutes per lesson
      currentStreak: 7, // This would come from actual tracking
    })
  }, [])

  const handleLogout = () => {
    logout()
    window.location.href = "/"
  }

  const languages = [
    {
      id: "javanese",
      name: "Javanese",
      description: "Learn the Javanese language",
      progress: Math.round((stats.totalLessonsCompleted / lessons.length) * 100),
      lessonsCompleted: stats.totalLessonsCompleted,
      totalLessons: lessons.length,
      available: true,
      color: "bg-blue-500",
    },
    {
      id: "sundanese",
      name: "Sundanese",
      description: "Learn the Sundanese language",
      progress: 0,
      lessonsCompleted: 0,
      totalLessons: 12,
      available: true,
      color: "bg-emerald-500",
    },
    {
      id: "coming-soon",
      name: "More Languages",
      description: "Balinese, Minangkabau, and more coming soon...",
      progress: 0,
      lessonsCompleted: 0,
      totalLessons: 0,
      available: false,
      color: "bg-gray-400",
    },
  ]

  const sidebarLinks = [
    { name: "Dashboard", href: "/dashboard", icon: Home, active: true },
    { name: "Settings", href: "/profile?tab=settings", icon: Settings, active: false },
  ]

  const achievements = [
    {
      name: "First Lesson",
      description: "Complete your first lesson",
      earned: stats.totalLessonsCompleted >= 1,
      icon: Star,
    },
    { name: "Quick Learner", description: "Complete 3 lessons", earned: stats.totalLessonsCompleted >= 3, icon: Zap },
    { name: "Dedicated", description: "7 day streak", earned: stats.currentStreak >= 7, icon: Flame },
    { name: "Master", description: "Complete a course", earned: stats.totalCoursesCompleted >= 1, icon: Award },
  ]

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-slate-950 transition-colors duration-200 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 bg-slate-900 dark:bg-slate-900 transform transition-all duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${sidebarCollapsed ? "lg:w-20" : "w-64"}`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className={`p-6 flex items-center ${sidebarCollapsed ? "justify-center" : "justify-between"}`}>
            <LogoIcon size="sm" showText={!sidebarCollapsed} textColor="light" />
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-1">
            {!sidebarCollapsed && (
              <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Menu</p>
            )}
            {sidebarLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  link.active ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                } ${sidebarCollapsed ? "justify-center" : ""}`}
                title={sidebarCollapsed ? link.name : undefined}
              >
                <link.icon className="h-5 w-5 flex-shrink-0" />
                {!sidebarCollapsed && link.name}
              </Link>
            ))}

            <div className="pt-6">
              {!sidebarCollapsed && (
                <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Courses</p>
              )}
              {languages
                .filter((l) => l.available)
                .map((language) => (
                  <Link
                    key={language.id}
                    href={`/dashboard/${language.id}`}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors ${sidebarCollapsed ? "justify-center" : ""}`}
                    title={sidebarCollapsed ? language.name : undefined}
                  >
                    <div
                      className={`${language.color} w-6 h-6 rounded flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}
                    >
                      {language.name[0]}
                    </div>
                    {!sidebarCollapsed && language.name}
                  </Link>
                ))}
            </div>
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-slate-800">
            <button
              onClick={handleLogout}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors w-full ${sidebarCollapsed ? "justify-center" : ""}`}
              title={sidebarCollapsed ? "Logout" : undefined}
            >
              <LogOut className="h-5 w-5 flex-shrink-0" />
              {!sidebarCollapsed && "Logout"}
            </button>
          </div>

          {/* Collapse Button Inside Blue Gradient Circle */}
          <div className="relative h-32 overflow-hidden hidden lg:block">
            <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-full opacity-80" />
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/50 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-30 transition-colors duration-200">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  <Menu className="h-6 w-6" />
                </button>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Overview</h1>
              </div>
              <div className="flex items-center gap-4">
                <button className="relative text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                  <Bell className="h-5 w-5" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
                </button>
                <Link
                  href="/profile"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white font-medium text-sm">
                    {user?.displayName?.[0] || user?.username?.[0] || "U"}
                  </div>
                  <span className="hidden sm:inline text-sm font-medium text-gray-700 dark:text-gray-200">
                    {user?.displayName || user?.username}
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <div className="flex flex-col xl:flex-row gap-6">
            {/* Main Content Area */}
            <div className="flex-1 space-y-6">
              {/* Welcome Message */}
              <div className="mb-2">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  Welcome back, {user?.displayName || user?.username}!
                </h2>
                <p className="text-gray-600 dark:text-gray-400">Track your progress and continue learning</p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border-0 shadow-sm bg-white dark:bg-slate-900 transition-colors duration-200">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Lessons Done</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                          {stats.totalLessonsCompleted}
                        </p>
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                          <ArrowRight className="h-3 w-3 rotate-[-45deg]" />
                          Keep learning!
                        </p>
                      </div>
                      <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-xl">
                        <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm bg-white dark:bg-slate-900 transition-colors duration-200">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Courses Done</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                          {stats.totalCoursesCompleted}
                        </p>
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                          <ArrowRight className="h-3 w-3 rotate-[-45deg]" />
                          Great progress!
                        </p>
                      </div>
                      <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-xl">
                        <Trophy className="h-6 w-6 text-green-600 dark:text-green-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm bg-white dark:bg-slate-900 transition-colors duration-200">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Time Spent</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.totalTimeSpent}m</p>
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                          <ArrowRight className="h-3 w-3 rotate-[-45deg]" />
                          Time well spent!
                        </p>
                      </div>
                      <div className="p-3 bg-purple-100 dark:bg-purple-900/50 rounded-xl">
                        <Clock className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm bg-white dark:bg-slate-900 transition-colors duration-200">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Current Streak</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                          {stats.currentStreak} days
                        </p>
                        <p className="text-xs text-orange-600 dark:text-orange-400 mt-1 flex items-center gap-1">
                          <Flame className="h-5 w-5" />
                          On fire!
                        </p>
                      </div>
                      <div className="p-3 bg-orange-100 dark:bg-orange-900/50 rounded-xl">
                        <Zap className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Available Languages */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Available Languages</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {languages.map((language) => (
                    <Card
                      key={language.id}
                      className="border-0 shadow-sm overflow-hidden hover:shadow-md transition-all duration-200 bg-white dark:bg-slate-900"
                    >
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`${language.color} w-11 h-11 rounded-xl flex items-center justify-center text-white font-semibold text-lg`}
                            >
                              {language.id === "javanese" ? "J" : language.id === "sundanese" ? "S" : "?"}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white">{language.name}</h4>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{language.description}</p>
                            </div>
                          </div>
                        </div>

                        {language.available ? (
                          <>
                            <div className="mb-4">
                              <div className="flex justify-between mb-2">
                                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Progress</span>
                                <span className="text-sm font-bold text-gray-900 dark:text-white">
                                  {language.progress}%
                                </span>
                              </div>
                              <Progress value={language.progress} className="h-2" />
                            </div>

                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                              {language.lessonsCompleted} of {language.totalLessons} lessons completed
                            </p>

                            <Button
                              asChild
                              className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white"
                            >
                              <Link
                                href={`/dashboard/${language.id}`}
                                className="flex items-center justify-center gap-2"
                              >
                                Continue Learning
                                <ChevronRight className="h-4 w-4" />
                              </Link>
                            </Button>
                          </>
                        ) : (
                          <div className="flex items-center justify-center h-24 bg-gray-50 dark:bg-slate-800 rounded-xl">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Coming Soon</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Sidebar - Learning Stats */}
            <div className="w-full xl:w-80 space-y-6">
              {/* Achievements */}
              <Card className="border-0 shadow-sm bg-white dark:bg-slate-900">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white">Achievements</h3>
                    <Award className="h-5 w-5 text-yellow-500" />
                  </div>
                  <div className="space-y-3">
                    {achievements.map((achievement, index) => (
                      <div
                        key={index}
                        className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                          achievement.earned ? "bg-green-50 dark:bg-green-900/20" : "bg-gray-50 dark:bg-slate-800"
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            achievement.earned
                              ? "bg-green-500 text-white"
                              : "bg-gray-200 dark:bg-slate-700 text-gray-400 dark:text-slate-500"
                          }`}
                        >
                          <achievement.icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              achievement.earned ? "text-gray-900 dark:text-white" : "text-gray-500 dark:text-gray-400"
                            }`}
                          >
                            {achievement.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{achievement.description}</p>
                        </div>
                        {achievement.earned && (
                          <div className="text-green-500">
                            <Target className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Daily Goal */}
              <Card className="border-0 shadow-sm bg-white dark:bg-slate-900">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white">Daily Goal</h3>
                    <Target className="h-5 w-5 text-blue-500" />
                  </div>
                  <div className="flex items-center justify-center py-4">
                    <div className="relative w-32 h-32">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="12"
                          fill="none"
                          className="text-gray-200 dark:text-slate-700"
                        />
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="12"
                          fill="none"
                          strokeDasharray={`${(stats.totalLessonsCompleted / 3) * 100 * 3.51} 351`}
                          className="text-blue-500"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-gray-900 dark:text-white">
                          {Math.min(stats.totalLessonsCompleted, 3)}/3
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">lessons</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                    {stats.totalLessonsCompleted >= 3
                      ? "Goal achieved! Great job!"
                      : `${3 - Math.min(stats.totalLessonsCompleted, 3)} more lessons to reach your daily goal`}
                  </p>
                </CardContent>
              </Card>

              {/* Quick Action */}
              <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                <CardContent className="p-5">
                  <h3 className="font-semibold mb-2">Continue Learning</h3>
                  <p className="text-sm text-blue-100 mb-4">Pick up where you left off and keep your streak going!</p>
                  <Button asChild variant="secondary" className="w-full bg-white text-blue-600 hover:bg-blue-50">
                    <Link href="/dashboard/javanese">Start Lesson</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
