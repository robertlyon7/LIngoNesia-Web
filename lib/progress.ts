import { getCurrentUser } from "@/lib/auth"

// Function to get user-specific storage key
function getUserProgressKey(): string | null {
  const user = getCurrentUser()
  if (!user) return null
  return `lingonesia_progress_${user.id}`
}

function getUserUnlockedKey(): string | null {
  const user = getCurrentUser()
  if (!user) return null
  return `lingonesia_unlocked_${user.id}`
}

function getUserQuizProgressKey(): string | null {
  const user = getCurrentUser()
  if (!user) return null
  return `lingonesia_quiz_progress_${user.id}`
}

// Function to save lesson progress to localStorage for current user
export function saveLessonProgress(lessonId: string, progressPercentage: number): void {
  if (typeof window !== "undefined") {
    try {
      const progressKey = getUserProgressKey()
      if (!progressKey) return

      // Get existing progress data for this user
      const progressData = localStorage.getItem(progressKey)
      let progress: Record<string, number> = {}

      if (progressData) {
        progress = JSON.parse(progressData)
      }

      // Update progress for this lesson
      progress[lessonId] = progressPercentage

      // Save back to localStorage
      localStorage.setItem(progressKey, JSON.stringify(progress))
    } catch (error) {
      console.error("Error saving lesson progress:", error)
    }
  }
}

// Function to save quiz progress to localStorage for current user
export function saveQuizProgress(lessonId: string, progressPercentage: number): void {
  if (typeof window !== "undefined") {
    try {
      const quizProgressKey = getUserQuizProgressKey()
      if (!quizProgressKey) return

      // Get existing quiz progress data for this user
      const quizProgressData = localStorage.getItem(quizProgressKey)
      let quizProgress: Record<string, number> = {}

      if (quizProgressData) {
        quizProgress = JSON.parse(quizProgressData)
      }

      // Update quiz progress for this lesson
      quizProgress[lessonId] = progressPercentage

      // Save back to localStorage
      localStorage.setItem(quizProgressKey, JSON.stringify(quizProgress))

      // This ensures the dashboard progress bar updates after completing a quiz
      if (progressPercentage >= 70) {
        saveLessonProgress(lessonId, 100)
        unlockNextLevel(lessonId)
      }
    } catch (error) {
      console.error("Error saving quiz progress:", error)
    }
  }
}

// Function to unlock the next level for current user
function unlockNextLevel(completedLessonId: string): void {
  if (typeof window !== "undefined") {
    try {
      const unlockedKey = getUserUnlockedKey()
      if (!unlockedKey) return

      // Get existing unlocked levels for this user
      const unlockedData = localStorage.getItem(unlockedKey)
      let unlocked: Record<string, boolean> = {}

      if (unlockedData) {
        unlocked = JSON.parse(unlockedData)
      }

      // Import lessons dynamically to avoid circular dependencies
      import("@/data/lessons")
        .then(({ lessons }) => {
          // Find the completed lesson
          const completedLesson = lessons.find((lesson) => lesson.id === completedLessonId)
          if (!completedLesson) return

          // Find the next lesson by level
          const nextLesson = lessons.find((lesson) => lesson.level === completedLesson.level + 1)
          if (!nextLesson) return

          // Unlock the next lesson
          unlocked[nextLesson.id] = true
          localStorage.setItem(unlockedKey, JSON.stringify(unlocked))
        })
        .catch((error) => {
          console.error("Error importing lessons:", error)
        })
    } catch (error) {
      console.error("Error unlocking next level:", error)
    }
  }
}

// Function to check if a lesson is unlocked for current user
export function isLessonUnlocked(lessonId: string): boolean {
  if (typeof window !== "undefined") {
    try {
      // First lesson is always unlocked
      if (lessonId === "greetings") return true

      const unlockedKey = getUserUnlockedKey()
      if (!unlockedKey) return false

      const unlockedData = localStorage.getItem(unlockedKey)
      if (unlockedData) {
        const unlocked = JSON.parse(unlockedData)
        return !!unlocked[lessonId]
      }
    } catch (error) {
      console.error("Error checking if lesson is unlocked:", error)
      return lessonId === "greetings" // Fallback to only first lesson unlocked
    }
  }

  // By default, only first lesson is unlocked
  return lessonId === "greetings"
}

// Function to get lesson progress from localStorage for current user
export function getLessonProgress(lessonId: string): number {
  if (typeof window !== "undefined") {
    try {
      const progressKey = getUserProgressKey()
      if (!progressKey) return 0

      const progressData = localStorage.getItem(progressKey)

      if (progressData) {
        const progress = JSON.parse(progressData)
        return progress[lessonId] || 0
      }
    } catch (error) {
      console.error("Error getting lesson progress:", error)
    }
  }

  return 0
}

export function getQuizProgress(lessonId: string): number {
  if (typeof window !== "undefined") {
    try {
      const quizProgressKey = getUserQuizProgressKey()
      if (!quizProgressKey) return 0

      const quizProgressData = localStorage.getItem(quizProgressKey)

      if (quizProgressData) {
        const quizProgress = JSON.parse(quizProgressData)
        return quizProgress[lessonId] || 0
      }
    } catch (error) {
      console.error("Error getting quiz progress:", error)
    }
  }

  return 0
}

// Function to get all progress data for current user
export function getAllProgress(): Record<string, number> {
  if (typeof window !== "undefined") {
    try {
      const progressKey = getUserProgressKey()
      if (!progressKey) return {}

      const progressData = localStorage.getItem(progressKey)

      if (progressData) {
        return JSON.parse(progressData)
      }
    } catch (error) {
      console.error("Error getting all progress:", error)
    }
  }

  return {}
}

// Function to clear all progress data for current user
export function clearAllProgress(): void {
  if (typeof window !== "undefined") {
    try {
      const progressKey = getUserProgressKey()
      const unlockedKey = getUserUnlockedKey()
      const quizProgressKey = getUserQuizProgressKey()

      if (progressKey) {
        localStorage.removeItem(progressKey)
      }
      if (unlockedKey) {
        localStorage.removeItem(unlockedKey)
      }
      if (quizProgressKey) {
        localStorage.removeItem(quizProgressKey)
      }
    } catch (error) {
      console.error("Error clearing all progress:", error)
    }
  }
}

// Function to migrate old progress data to user-specific format (for existing users)
export function migrateProgressData(): void {
  if (typeof window !== "undefined") {
    try {
      const user = getCurrentUser()
      if (!user) return

      // Check if old progress data exists
      const oldProgressData = localStorage.getItem("lingonesia_progress")
      const oldUnlockedData = localStorage.getItem("lingonesia_unlocked")

      if (oldProgressData || oldUnlockedData) {
        const userProgressKey = `lingonesia_progress_${user.id}`
        const userUnlockedKey = `lingonesia_unlocked_${user.id}`
        // Added migration for quiz progress
        const userQuizProgressKey = `lingonesia_quiz_progress_${user.id}`

        // Only migrate if user doesn't already have progress
        const existingUserProgress = localStorage.getItem(userProgressKey)
        const existingUserUnlocked = localStorage.getItem(userUnlockedKey)
        const existingUserQuizProgress = localStorage.getItem(userQuizProgressKey)

        if (!existingUserProgress && oldProgressData) {
          localStorage.setItem(userProgressKey, oldProgressData)
        }

        if (!existingUserUnlocked && oldUnlockedData) {
          localStorage.setItem(userUnlockedKey, oldUnlockedData)
        }

        if (!existingUserQuizProgress && oldProgressData) {
          localStorage.setItem(userQuizProgressKey, oldProgressData)
        }

        // Remove old global progress data
        localStorage.removeItem("lingonesia_progress")
        localStorage.removeItem("lingonesia_unlocked")
      }
    } catch (error) {
      console.error("Error migrating progress data:", error)
    }
  }
}
