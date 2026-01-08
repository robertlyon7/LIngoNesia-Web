"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { ArrowLeft } from "lucide-react"
import { useAuth } from "@/components/auth-provider"
import { updateUserProfile, deleteUser } from "@/lib/auth"
import { clearAllProgress } from "@/lib/progress"
import ProtectedRoute from "@/components/protected-route"
import { ThemeToggle } from "@/components/theme-toggle"

export default function ProfilePage() {
  const { user, logout, refreshUser } = useAuth()
  const [displayName, setDisplayName] = useState(user?.displayName || "")
  const [email, setEmail] = useState(user?.email || "")
  const [message, setMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [username, setUsername] = useState(user?.username || "")

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault()
    setMessage("")
    setIsLoading(true)

    if (!user) {
      setMessage("You must be logged in to update your profile")
      setIsLoading(false)
      return
    }

    // Update profile
    const updatedUser = updateUserProfile(user.id, {
      username,
      displayName,
      email,
    })

    if (updatedUser) {
      setMessage("Profile updated successfully")
      // The AuthProvider will automatically refresh due to the custom event
    } else {
      setMessage("Failed to update profile")
    }

    setIsLoading(false)
  }

  const handleResetProgress = () => {
    clearAllProgress()
    setMessage("Progress reset successfully")
  }

  const handleDeleteAccount = () => {
    if (!user) return

    // Prevent admin deletion
    if (user.username === "admin") {
      setMessage("Admin account cannot be deleted")
      return
    }

    // Delete the account
    const deleted = deleteUser(user.id)
    if (deleted) {
      // Logout and redirect to home
      logout()
      window.location.href = "/"
    } else {
      setMessage("Failed to delete account")
    }
  }

  const handleLogout = () => {
    logout()
    window.location.href = "/"
  }

  const isAdmin = user?.username === "admin"

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-200">
      <ProtectedRoute>
        {/* Header */}
        <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-10 transition-colors duration-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Button asChild variant="ghost" size="sm" className="text-gray-900 dark:text-gray-100">
                <Link href="/dashboard" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">Back to Dashboard</span>
                </Link>
              </Button>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Profile Settings</h1>
              <div className="w-10" />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Tabs defaultValue="profile" className="space-y-8">
            <TabsList className="grid w-full grid-cols-3 bg-gray-100 dark:bg-slate-900">
              <TabsTrigger
                value="profile"
                className="text-gray-700 dark:text-gray-300 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800"
              >
                Profile
              </TabsTrigger>
              <TabsTrigger
                value="settings"
                className="text-gray-700 dark:text-gray-300 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800"
              >
                Settings
              </TabsTrigger>
              <TabsTrigger
                value="danger"
                className="text-gray-700 dark:text-gray-300 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800"
              >
                Danger Zone
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile" className="space-y-6">
              <Card className="border-0 shadow-sm bg-white dark:bg-slate-900 transition-colors duration-200">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white">Profile Information</CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    Update your profile details
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <div className="space-y-2">
                      <Label className="text-gray-700 dark:text-gray-300">Username</Label>
                      <Input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white"
                        disabled
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400">Username cannot be changed</p>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-gray-700 dark:text-gray-300">Display Name</Label>
                      <Input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Enter your display name"
                        className="bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-gray-700 dark:text-gray-300">Email</Label>
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        className="bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white"
                      />
                    </div>

                    {message && (
                      <div
                        className={`p-3 rounded-lg ${
                          message.includes("successfully")
                            ? "bg-green-50 dark:bg-green-900 text-green-700 dark:text-green-200"
                            : "bg-red-50 dark:bg-red-900 text-red-700 dark:text-red-200"
                        }`}
                      >
                        {message}
                      </div>
                    )}

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white"
                    >
                      {isLoading ? "Saving..." : "Save Changes"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-6">
              <Card className="border-0 shadow-sm bg-white dark:bg-slate-900 transition-colors duration-200">
                <CardHeader>
                  <CardTitle className="text-gray-900 dark:text-white">Preferences</CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    Manage your preferences
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Theme Toggle */}
                  <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-slate-700 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Theme</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Choose between light and dark mode</p>
                    </div>
                    <ThemeToggle variant="inline" />
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-slate-700 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Progress</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Reset all your learning progress</p>
                    </div>
                    <Button
                      onClick={() => {
                        if (window.confirm("Are you sure? This cannot be undone.")) {
                          handleResetProgress()
                        }
                      }}
                      variant="outline"
                      className="border-gray-300 dark:border-slate-700 text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-slate-800"
                    >
                      Reset Progress
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Danger Zone Tab */}
            <TabsContent value="danger" className="space-y-6">
              <Card className="border-0 shadow-sm bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 transition-colors duration-200">
                <CardHeader>
                  <CardTitle className="text-red-700 dark:text-red-300">Danger Zone</CardTitle>
                  <CardDescription className="text-red-600 dark:text-red-400">
                    Irreversible and destructive actions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-red-200 dark:border-red-800 rounded-lg">
                    <div>
                      <p className="font-medium text-red-700 dark:text-red-300">Delete Account</p>
                      <p className="text-sm text-red-600 dark:text-red-400">
                        Permanently delete your account and all data
                      </p>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="destructive"
                          className="bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white"
                        >
                          Delete Account
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-gray-900 dark:text-white">Delete Account</AlertDialogTitle>
                          <AlertDialogDescription className="text-gray-600 dark:text-gray-400">
                            Are you sure? This action cannot be undone. All your data will be permanently deleted.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-slate-700">
                            Cancel
                          </AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleDeleteAccount}
                            className="bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white"
                          >
                            Delete Account
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>

              {message && (
                <div
                  className={`p-3 rounded-lg ${
                    message.includes("successfully")
                      ? "bg-green-50 dark:bg-green-900 text-green-700 dark:text-green-200"
                      : "bg-red-50 dark:bg-red-900 text-red-700 dark:text-red-200"
                  }`}
                >
                  {message}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </main>
      </ProtectedRoute>
    </div>
  )
}
