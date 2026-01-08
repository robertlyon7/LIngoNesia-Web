"use client"

import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

export function HeroImage() {
  const { theme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="w-full max-w-sm mx-auto">
        <img src="/images/landingpagelogo-removebg-preview.png" alt="LingoNesia mascot learning" className="w-full" />
      </div>
    )
  }

  const currentTheme = theme === "system" ? resolvedTheme : theme
  const isDark = currentTheme === "dark"

  return (
    <div className="w-full max-w-sm mx-auto transition-opacity duration-300">
      <img
        src={isDark ? "/images/darkmode.png" : "/images/landingpagelogo-removebg-preview.png"}
        alt="LingoNesia mascot learning"
        className="w-full"
      />
    </div>
  )
}
