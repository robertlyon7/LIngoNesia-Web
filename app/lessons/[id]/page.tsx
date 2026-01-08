"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Volume2, Star, Trophy, Check, Clock, BookOpen, Target, Lightbulb, ArrowRight } from "lucide-react"
import { lessons } from "@/data/lessons"
import { isLessonUnlocked, saveLessonProgress } from "@/lib/progress"
import { useAuth } from "@/components/auth-provider"

export default function LessonPage({ params }: { params: { id: string } }) {
  const { id } = params
  const router = useRouter()
  const { user } = useAuth()
  const [lesson, setLesson] = useState<(typeof lessons)[0] | null>(null)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [playingAudio, setPlayingAudio] = useState<string | null>(null)
  const [completedSections, setCompletedSections] = useState<Set<number>>(new Set())

  // Convert pronunciation guide to TTS-friendly format
  const convertToTTSFriendly = (pronunciation: string) => {
    return pronunciation
      .replace(/-/g, " ")
      .replace(/oo/g, "ooh")
      .replace(/ah/g, "aah")
      .replace(/eh/g, "ay")
      .replace(/ng/g, "ng")
      .replace(/nyoo/g, "nyooh")
      .replace(/dheh/g, "day")
      .replace(/koo/g, "kooh")
      .replace(/goo/g, "gooh")
      .replace(/see/g, "see")
      .replace(/teh/g, "tay")
      .replace(/weh/g, "way")
      .replace(/lah/g, "laah")
      .replace(/bahh/g, "baah")
      .replace(/seem/g, "seem")
      .replace(/pahk/g, "paak")
      .replace(/boo/g, "booh")
      .replace(/yoo/g, "yooh")
  }

  const playAudio = (javaneseText: string, pronunciation: string, id: string) => {
    window.speechSynthesis.cancel()

    if (playingAudio === id) {
      setPlayingAudio(null)
      return
    }

    const ttsText = convertToTTSFriendly(pronunciation)
    const utterance = new SpeechSynthesisUtterance(ttsText)
    const voices = window.speechSynthesis.getVoices()

    const preferredVoice = voices.find(
      (voice) =>
        voice.lang.includes("id") ||
        voice.lang.includes("ms") ||
        voice.lang.includes("jv") ||
        voice.name.toLowerCase().includes("indonesia") ||
        voice.name.toLowerCase().includes("malay"),
    )

    const fallbackVoice = voices.find(
      (voice) =>
        voice.name.toLowerCase().includes("natural") ||
        voice.name.toLowerCase().includes("neural") ||
        voice.name.toLowerCase().includes("premium"),
    )

    if (preferredVoice) {
      utterance.voice = preferredVoice
      utterance.lang = preferredVoice.lang
    } else if (fallbackVoice) {
      utterance.voice = fallbackVoice
      utterance.lang = "id-ID"
    } else {
      utterance.lang = "id-ID"
    }

    utterance.rate = 0.7
    utterance.pitch = 1.0
    utterance.volume = 0.9

    utterance.onstart = () => setPlayingAudio(id)
    utterance.onend = () => setPlayingAudio(null)
    utterance.onerror = () => {
      setPlayingAudio(null)
      const fallbackUtterance = new SpeechSynthesisUtterance(javaneseText)
      fallbackUtterance.lang = "id-ID"
      fallbackUtterance.rate = 0.6
      fallbackUtterance.pitch = 1.0
      fallbackUtterance.onend = () => setPlayingAudio(null)
      window.speechSynthesis.speak(fallbackUtterance)
    }

    window.speechSynthesis.speak(utterance)
  }

  const markSectionComplete = (sectionIndex: number) => {
    const newCompleted = new Set(completedSections)
    newCompleted.add(sectionIndex)
    setCompletedSections(newCompleted)

    // Calculate and save progress
    const lessonContent = getLessonContent()
    const totalSections = lessonContent.sections.length
    const progressPercentage = Math.round((newCompleted.size / totalSections) * 100)
    saveLessonProgress(id, progressPercentage)
  }

  useEffect(() => {
    const loadVoices = () => {
      window.speechSynthesis.getVoices()
    }

    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices

    const foundLesson = lessons.find((l) => l.id === id)
    if (foundLesson) {
      setLesson(foundLesson)
      const unlocked = isLessonUnlocked(id)
      setIsUnlocked(unlocked)

      if (!unlocked) {
        router.push("/dashboard")
      }
    } else {
      router.push("/dashboard")
    }
  }, [id, router])

  // Sample lesson content based on the lesson ID
  const getLessonContent = () => {
    switch (id) {
      case "greetings":
        return {
          vocabularyCount: 12,
          sections: [
            {
              title: "Common Greetings",
              content: "Here are the essential greetings in Javanese:",
              examples: [
                { javanese: "Sugeng rawuh", english: "Hello/Welcome", pronunciation: "soo-geng rah-wooh" },
                { javanese: "Sugeng enjing", english: "Good morning", pronunciation: "soo-geng en-jing" },
                { javanese: "Sugeng sonten", english: "Good evening", pronunciation: "soo-geng son-ten" },
              ],
            },
            {
              title: "Basic Phrases",
              content: "Here are some essential phrases in Javanese:",
              examples: [
                { javanese: "Matur nuwun", english: "Thank you", pronunciation: "mah-toor noo-woon" },
                { javanese: "Sami-sami", english: "You're welcome", pronunciation: "sah-mee sah-mee" },
                { javanese: "Nyuwun sewu", english: "Excuse me", pronunciation: "nyoo-woon seh-woo" },
                { javanese: "Inggih", english: "Yes", pronunciation: "ing-gih" },
                { javanese: "Mboten", english: "No", pronunciation: "mm-bo-ten" },
              ],
            },
            {
              title: "Introducing Yourself",
              content: "To introduce yourself in Javanese:",
              examples: [
                { javanese: "Jenengku...", english: "My name is...", pronunciation: "jeh-neng-koo" },
                { javanese: "Asalku saking...", english: "I am from...", pronunciation: "ah-sahl-koo sah-king" },
                { javanese: "Pripun kabare?", english: "How are you?", pronunciation: "pree-poon kah-bah-reh" },
                { javanese: "Kula sae", english: "I am fine", pronunciation: "koo-loh sah-eh" },
              ],
            },
          ],
        }
      case "numbers":
        return {
          vocabularyCount: 13,
          sections: [
            {
              title: "Counting from 1-10",
              content: "Here are the numbers 1-10 in Javanese:",
              examples: [
                { javanese: "Siji", english: "One", pronunciation: "see-jee" },
                { javanese: "Loro", english: "Two", pronunciation: "lo-ro" },
                { javanese: "Telu", english: "Three", pronunciation: "teh-loo" },
                { javanese: "Papat", english: "Four", pronunciation: "pah-paht" },
                { javanese: "Lima", english: "Five", pronunciation: "lee-mah" },
                { javanese: "Enem", english: "Six", pronunciation: "eh-nem" },
                { javanese: "Pitu", english: "Seven", pronunciation: "pee-too" },
                { javanese: "Wolu", english: "Eight", pronunciation: "wo-loo" },
                { javanese: "Sanga", english: "Nine", pronunciation: "sah-ngah" },
                { javanese: "Sepuluh", english: "Ten", pronunciation: "seh-poo-looh" },
              ],
            },
            {
              title: "Using Numbers in Sentences",
              content: "Here's how to use numbers in basic Javanese sentences:",
              examples: [
                { javanese: "Aku duwe siji", english: "I have one", pronunciation: "ah-koo doo-weh see-jee" },
                { javanese: "Iki loro", english: "These are two", pronunciation: "ee-kee lo-ro" },
                { javanese: "Telu wae", english: "Just three", pronunciation: "teh-loo wah-eh" },
              ],
            },
          ],
        }
      case "basic-sentences":
        return {
          vocabularyCount: 9,
          sections: [
            {
              title: "Simple Sentences",
              content: "Here are some basic sentence structures in Javanese:",
              examples: [
                { javanese: "Aku luwe", english: "I am hungry", pronunciation: "ah-koo loo-weh" },
                { javanese: "Kowe kesel?", english: "Are you tired?", pronunciation: "ko-weh keh-sel" },
                { javanese: "Dheweke turu", english: "He/She is sleeping", pronunciation: "dheh-weh-keh too-roo" },
              ],
            },
            {
              title: "Questions and Answers",
              content: "Learn how to ask and answer simple questions:",
              examples: [
                {
                  javanese: "Kowe saka ngendi?",
                  english: "Where are you from?",
                  pronunciation: "ko-weh sah-kah ngen-dee",
                },
                { javanese: "Aku saka Yogya", english: "I am from Yogya", pronunciation: "ah-koo sah-kah yog-yah" },
                {
                  javanese: "Kowe arep menyang ngendi?",
                  english: "Where are you going?",
                  pronunciation: "ko-weh ah-rep meh-nyang ngen-dee",
                },
              ],
            },
          ],
        }
      case "family-members":
        return {
          vocabularyCount: 14,
          sections: [
            {
              title: "Immediate Family",
              content: "Learn the basic terms for immediate family members in Javanese:",
              examples: [
                { javanese: "Bapak", english: "Father", pronunciation: "bah-pahk" },
                { javanese: "Ibu", english: "Mother", pronunciation: "ee-boo" },
                { javanese: "Kakang", english: "Older brother", pronunciation: "kah-kahng" },
                { javanese: "Mbakyu", english: "Older sister", pronunciation: "mm-bah-kyoo" },
                { javanese: "Adik", english: "Younger sibling", pronunciation: "ah-deek" },
                { javanese: "Anak", english: "Child", pronunciation: "ah-nahk" },
              ],
            },
            {
              title: "Extended Family",
              content: "Extended family terms in Javanese:",
              examples: [
                { javanese: "Simbah", english: "Grandparent", pronunciation: "seem-bahh" },
                { javanese: "Pakdhe", english: "Uncle (father's younger brother)", pronunciation: "pahk-dheh" },
                { javanese: "Bulik", english: "Aunt (father's younger sister)", pronunciation: "boo-leek" },
                { javanese: "Paklik", english: "Uncle (father's older brother)", pronunciation: "pahk-leek" },
                { javanese: "Yu", english: "Aunt (mother's sister)", pronunciation: "yoo" },
              ],
            },
            {
              title: "Family Sentences",
              content: "Common sentences about family:",
              examples: [
                {
                  javanese: "Iki kulawarga kula",
                  english: "This is my family",
                  pronunciation: "ee-kee koo-lah-wahr-gah koo-lah",
                },
                {
                  javanese: "Bapak kula guru",
                  english: "My father is a teacher",
                  pronunciation: "bah-pahk koo-lah goo-roo",
                },
                {
                  javanese: "Aku duwe adik loro",
                  english: "I have two younger siblings",
                  pronunciation: "ah-koo doo-weh ah-deek lo-ro",
                },
              ],
            },
          ],
        }
      case "food-and-drinks":
        return {
          vocabularyCount: 16,
          sections: [
            {
              title: "Basic Food Items",
              content: "Essential food vocabulary in Javanese:",
              examples: [
                { javanese: "Sega", english: "Rice", pronunciation: "seh-gah" },
                { javanese: "Iwak", english: "Fish/Side dish", pronunciation: "ee-wahk" },
                { javanese: "Jangan", english: "Vegetable", pronunciation: "jah-ngahn" },
                { javanese: "Panganan", english: "Food", pronunciation: "pah-ngah-nahn" },
                { javanese: "Gula", english: "Sugar", pronunciation: "goo-lah" },
                { javanese: "Uyah", english: "Salt", pronunciation: "oo-yahh" },
              ],
            },
            {
              title: "Drinks",
              content: "Common beverages in Javanese:",
              examples: [
                { javanese: "Banyu", english: "Water", pronunciation: "bah-nyoo" },
                { javanese: "Wedang", english: "Hot drink/Tea", pronunciation: "weh-dahng" },
                { javanese: "Kopi", english: "Coffee", pronunciation: "ko-pee" },
                { javanese: "Susu", english: "Milk", pronunciation: "soo-soo" },
                { javanese: "Es", english: "Ice", pronunciation: "ehs" },
              ],
            },
            {
              title: "Food-related Expressions",
              content: "Useful expressions about food and eating:",
              examples: [
                { javanese: "Aku ngelih", english: "I am hungry", pronunciation: "ah-koo ngeh-leeh" },
                { javanese: "Aku ngelak", english: "I am thirsty", pronunciation: "ah-koo ngeh-lahk" },
                { javanese: "Enak tenan", english: "Very delicious", pronunciation: "eh-nahk teh-nahn" },
                { javanese: "Wis wareg", english: "Already full", pronunciation: "wees wah-rehg" },
                { javanese: "Ayo mangan", english: "Let's eat", pronunciation: "ah-yo mah-ngahn" },
              ],
            },
          ],
        }
      case "daily-activities":
        return {
          vocabularyCount: 16,
          sections: [
            {
              title: "Daily Routines",
              content: "Common daily activities in Javanese:",
              examples: [
                { javanese: "Turu", english: "Sleep", pronunciation: "too-roo" },
                { javanese: "Tangi", english: "Wake up", pronunciation: "tah-ngee" },
                { javanese: "Adus", english: "Bathe", pronunciation: "ah-doos" },
                { javanese: "Mangan", english: "Eat", pronunciation: "mah-ngahn" },
                { javanese: "Ngombe", english: "Drink", pronunciation: "ngo-mbeh" },
                { javanese: "Mlaku", english: "Walk", pronunciation: "mm-lah-koo" },
              ],
            },
            {
              title: "Work and Study",
              content: "Activities related to work and learning:",
              examples: [
                { javanese: "Nyambut gawe", english: "Work", pronunciation: "nyahm-boot gah-weh" },
                { javanese: "Sinau", english: "Study/Learn", pronunciation: "see-now" },
                { javanese: "Maca", english: "Read", pronunciation: "mah-chah" },
                { javanese: "Nulis", english: "Write", pronunciation: "noo-lees" },
                { javanese: "Lunga", english: "Go", pronunciation: "loo-ngah" },
                { javanese: "Mulih", english: "Go home", pronunciation: "moo-leeh" },
              ],
            },
            {
              title: "Activity Sentences",
              content: "Complete sentences about daily activities:",
              examples: [
                { javanese: "Aku lagi sinau", english: "I am studying", pronunciation: "ah-koo lah-gee see-now" },
                {
                  javanese: "Dheweke nyambut gawe",
                  english: "He/She is working",
                  pronunciation: "dheh-weh-keh nyahm-boot gah-weh",
                },
                {
                  javanese: "Ayo lunga sekolah",
                  english: "Let's go to school",
                  pronunciation: "ah-yo loo-ngah seh-ko-lahh",
                },
                {
                  javanese: "Wis wayahe turu",
                  english: "It's time to sleep",
                  pronunciation: "wees wah-yah-heh too-roo",
                },
              ],
            },
          ],
        }
      default:
        return {
          vocabularyCount: 0,
          sections: [
            {
              title: "Introduction",
              content: `Welcome to the ${lesson?.title || "this"} lesson! Complete the sections below to learn.`,
              examples: [],
            },
          ],
        }
    }
  }

  if (!lesson || !isUnlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-950 dark:to-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading lesson...</p>
        </div>
      </div>
    )
  }

  const lessonContent = getLessonContent()
  const totalSections = lessonContent.sections.length
  const progressPercentage = Math.round((completedSections.size / totalSections) * 100)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:to-slate-900 transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-20 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              <Link href="/dashboard/javanese" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to Course</span>
              </Link>
            </Button>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">{lesson.title}</h1>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1 bg-yellow-100 dark:bg-yellow-900/50 rounded-full">
                <Star className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                <span className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                  {completedSections.size}/{totalSections}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Lesson Header */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-sm font-medium rounded-full">
                  Level {lesson.level}
                </span>
                <span className="flex items-center gap-1 px-3 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-sm rounded-full">
                  <Clock className="h-3 w-3" />
                  15-20 min
                </span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{lesson.title}</h1>
              <p className="text-gray-600 dark:text-gray-400">{lesson.description}</p>

              {/* Progress Bar */}
              <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-gray-200 dark:border-slate-700">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Lesson Progress</span>
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{progressPercentage}%</span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  {completedSections.size} of {totalSections} sections completed
                </p>
              </div>
            </div>

            {/* Learning Materials Banner */}
            <div className="relative rounded-xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 to-indigo-600/90 z-10"></div>
              <Image
                src="/images/learningmaterial.png"
                alt="Learning Materials"
                width={800}
                height={200}
                className="w-full h-32 object-cover"
              />
              <div className="absolute inset-0 z-20 flex items-center px-6">
                <div className="flex items-center gap-3 text-white">
                  <BookOpen className="h-6 w-6" />
                  <h2 className="text-xl font-bold">{lesson.title} - Learning Materials</h2>
                </div>
              </div>
            </div>

            {/* Lesson Sections */}
            <div className="space-y-6">
              {lessonContent.sections.map((section, index) => (
                <Card
                  key={index}
                  className="border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm overflow-hidden transition-colors duration-200"
                >
                  <CardHeader className="pb-4 border-b border-gray-100 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                            completedSections.has(index)
                              ? "bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400"
                              : "bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400"
                          }`}
                        >
                          {completedSections.has(index) ? <Check className="h-4 w-4" /> : index + 1}
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{section.title}</h3>
                      </div>
                      <Button
                        onClick={() => markSectionComplete(index)}
                        variant={completedSections.has(index) ? "outline" : "default"}
                        size="sm"
                        className={
                          completedSections.has(index)
                            ? "bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-700 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/50"
                            : ""
                        }
                      >
                        {completedSections.has(index) ? (
                          <>
                            <Check className="h-4 w-4 mr-1" />
                            Completed
                          </>
                        ) : (
                          "Mark Complete"
                        )}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    <p className="text-gray-600 dark:text-gray-400">{section.content}</p>

                    {section.examples && section.examples.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                          <Lightbulb className="h-4 w-4" />
                          <span className="text-sm font-medium">Examples:</span>
                        </div>
                        <div className="bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700 divide-y divide-gray-200 dark:divide-slate-700">
                          {section.examples.map((example, i) => (
                            <div key={i} className="p-4 flex items-start justify-between gap-4">
                              <div className="flex-1 space-y-1">
                                <p className="font-semibold text-gray-900 dark:text-white">{example.javanese}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{example.english}</p>
                                <p className="text-xs text-blue-600 dark:text-blue-400 italic">
                                  /{example.pronunciation}/
                                </p>
                              </div>
                              <button
                                onClick={() => playAudio(example.javanese, example.pronunciation, `${index}-${i}`)}
                                className={`p-2 rounded-full transition-colors ${
                                  playingAudio === `${index}-${i}`
                                    ? "bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400"
                                    : "hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 dark:text-gray-400"
                                }`}
                                aria-label="Play pronunciation"
                              >
                                <Volume2 className="h-5 w-5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Take Quiz Button */}
            <Button
              asChild
              className="w-full bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white h-14 text-lg font-semibold shadow-lg"
            >
              <Link href={`/quiz/${lesson.id}`} className="flex items-center justify-center gap-3">
                <Trophy className="h-6 w-6" />
                Take the Quiz
              </Link>
            </Button>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Vocabulary Card */}
            <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 text-white shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-blue-100 text-sm">Vocabulary</p>
                    <p className="text-2xl font-bold">{lessonContent.vocabularyCount} words</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sections Card */}
            <Card className="bg-gradient-to-br from-purple-500 to-purple-600 border-0 text-white shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <Target className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-purple-100 text-sm">Sections</p>
                    <p className="text-2xl font-bold">{totalSections} topics</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Tips */}
            <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Star className="h-5 w-5 text-yellow-500" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Quick Tips</h3>
                </div>
                <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">•</span>
                    Click the speaker icon to hear pronunciation
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">•</span>
                    Practice saying each word out loud
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">•</span>
                    Mark sections complete as you learn
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Achievement Card */}
            <Card className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 shadow-sm">
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Trophy className="h-5 w-5 text-green-600 dark:text-green-400" />
                  <h3 className="font-semibold text-green-800 dark:text-green-300">Achievement</h3>
                </div>
                <div className="text-4xl mb-2">🎯</div>
                <p className="text-sm text-green-700 dark:text-green-400">
                  Complete this lesson to earn the "{lesson.title}" badge!
                </p>
              </CardContent>
            </Card>

            {/* Up Next Card */}
            <Card className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <ArrowRight className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  <h3 className="font-semibold text-amber-800 dark:text-amber-300">Up Next</h3>
                </div>
                <p className="text-amber-700 dark:text-amber-400 font-medium">Quiz Time!</p>
                <p className="text-sm text-amber-600 dark:text-amber-500">
                  Test your knowledge with interactive questions and earn points.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
