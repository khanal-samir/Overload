"use client"

import { Home, Sparkles, Lightbulb, ListChecks, BookOpen } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/dashboard", icon: Home, label: "Dashboard" },
  { href: "/workouts", icon: ListChecks, label: "Workouts" },
  { href: "/templates", icon: BookOpen, label: "Templates" },
  { href: "/planner", icon: Sparkles, label: "Planner" },
  { href: "/features", icon: Lightbulb, label: "Features" },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border">
      <div className="flex items-center justify-around h-16 px-2 max-w-7xl mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className="relative flex flex-col items-center justify-center gap-1 flex-1 h-full min-w-[60px]"
            >
              <motion.div
                whileTap={{ scale: 0.9 }}
                className={cn("flex flex-col items-center justify-center gap-1", isActive && "scale-105")}
              >
                <div className={cn("relative p-2 rounded-xl transition-colors", isActive && "gradient-primary")}>
                  <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-muted-foreground")} />
                  {isActive && (
                    <motion.div
                      layoutId="active-nav"
                      className="absolute inset-0 rounded-xl gradient-primary"
                      style={{ zIndex: -1 }}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </div>
                <span className={cn("text-xs font-medium", isActive ? "text-primary" : "text-muted-foreground")}>
                  {item.label}
                </span>
              </motion.div>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
