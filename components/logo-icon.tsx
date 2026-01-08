import Link from "next/link"
import Image from "next/image"

interface LogoIconProps {
  href?: string | null
  size?: "sm" | "md" | "lg"
  showText?: boolean
  textColor?: "light" | "dark" | "auto"
}

export function LogoIcon({ href = "/", size = "md", showText = true, textColor = "auto" }: LogoIconProps) {
  const sizeClasses = {
    sm: "gap-1",
    md: "gap-2",
    lg: "gap-2",
  }

  const imageSizes = {
    sm: 32,
    md: 48,
    lg: 56,
  }

  const textColorClasses = {
    light: "text-white",
    dark: "text-gray-900 dark:text-white",
    auto: "text-foreground",
  }

  const Logo = (
    <div className={`flex items-center ${sizeClasses[size]}`}>
      <Image
        src="/images/landingpagelogo-removebg-preview.png"
        alt="LingoNesia Logo"
        width={imageSizes[size]}
        height={imageSizes[size]}
        className="h-auto"
      />
      {showText && <span className={`font-bold text-lg ${textColorClasses[textColor]}`}>LingoNesia</span>}
    </div>
  )

  if (href) {
    return <Link href={href}>{Logo}</Link>
  }

  return Logo
}
