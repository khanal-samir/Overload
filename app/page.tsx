"use client"

import { motion } from "framer-motion"
import { Dumbbell, TrendingUp, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SignInButton, SignedIn, SignedOut } from '@clerk/nextjs'
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function HomePage() {

  return (
    <>
      <SignedIn>
        <RedirectToDashboard />
      </SignedIn>
      
      <SignedOut>
        <LandingPage />
      </SignedOut>
    </>
  )
}

function RedirectToDashboard() {
  const router = useRouter()
  
  useEffect(() => {
    router.push('/dashboard')
  }, [router])
  
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  )
}

function LandingPage() {
  return (
    <div className="min-h-screen gradient-hero overflow-hidden">
      {/* Floating background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-4 md:left-10 opacity-10"
          animate={{
            y: [0, -20, 0],
            rotate: [0, 10, 0],
          }}
          transition={{
            duration: 4,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        >
          <Dumbbell className="w-16 h-16 md:w-24 md:h-24 text-primary" />
        </motion.div>
        <motion.div
          className="absolute bottom-32 right-4 md:right-10 opacity-10"
          animate={{
            y: [0, 20, 0],
            rotate: [0, -10, 0],
          }}
          transition={{
            duration: 5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
            delay: 1,
          }}
        >
          <TrendingUp className="w-20 h-20 md:w-32 md:h-32 text-accent" />
        </motion.div>
        <motion.div
          className="absolute top-1/2 right-1/4 opacity-10"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 8,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        >
          <Zap className="w-16 h-16 md:w-20 md:h-20 text-secondary" />
        </motion.div>
      </div>

      {/* Hero Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-12">
        <motion.div
          className="text-center space-y-6 max-w-3xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Logo/Brand */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="flex items-center justify-center gap-2 md:gap-3 mb-8"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl gradient-primary flex items-center justify-center">
              <Dumbbell className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
              Overload
            </h1>
          </motion.div>

          {/* Headline */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-4xl md:text-5xl lg:text-7xl font-bold leading-tight text-balance px-2"
          >
            Track. Progress.{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Overload.</span>
          </motion.h2>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-lg md:text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto text-pretty leading-relaxed px-2"
          >
            Your ultimate companion for progressive overload training. Log workouts, track your gains, and crush your
            fitness goals with AI-powered insights.
          </motion.p>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="pt-8"
          >
            <SignInButton mode="modal">
              <Button
                size="lg"
                className="h-12 md:h-14 px-6 md:px-8 text-base md:text-lg font-semibold gradient-primary text-white shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                <Zap className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                Get Started
              </Button>
            </SignInButton>
          </motion.div>

          {/* Feature Pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-2 md:gap-3 pt-8 px-2"
          >
            {["AI Workout Plans", "Progress Tracking", "Community Features"].map((feature, i) => (
              <motion.div
                key={feature}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.9 + i * 0.1 }}
                className="px-3 md:px-4 py-1.5 md:py-2 rounded-full bg-card border border-border text-xs md:text-sm font-medium"
              >
                {feature}
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-8 hidden md:flex"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 10, 0] }}
          transition={{
            opacity: { delay: 1.2, duration: 0.5 },
            y: { duration: 1.5, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" },
          }}
        >
          <div className="w-6 h-10 border-2 border-primary rounded-full flex items-start justify-center p-2">
            <motion.div
              className="w-1.5 h-1.5 bg-primary rounded-full"
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      </div>
    </div>
  )
}
