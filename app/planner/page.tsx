"use client"

import { motion } from "framer-motion"
import { Sparkles, Dumbbell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { BottomNav } from "@/components/bottom-nav"
import { useState } from "react"

export default function PlannerPage() {
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [plan, setPlan] = useState<any>(null)

  const examplePrompts = [
    "Create a 5-day push/pull/legs split",
    "Beginner full-body workout 3x/week",
    "Strength training for marathon prep",
  ]

  const handleGenerate = async () => {
    setIsGenerating(true)
    // Simulate AI generation
    setTimeout(() => {
      setPlan({
        name: "AI Generated Workout Plan",
        exercises: [
          { name: "Bench Press", sets: 4, reps: 8, rest: "90s" },
          { name: "Incline Dumbbell Press", sets: 3, reps: 10, rest: "60s" },
          { name: "Cable Flyes", sets: 3, reps: 12, rest: "45s" },
          { name: "Overhead Press", sets: 3, reps: 8, rest: "90s" },
          { name: "Lateral Raises", sets: 3, reps: 15, rest: "45s" },
        ],
      })
      setIsGenerating(false)
    }, 2000)
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <motion.header
        className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="px-4 py-4 flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">AI Workout Planner</h1>
              <p className="text-xs text-muted-foreground">Powered by AI</p>
            </div>
          </div>
        </div>
      </motion.header>

      <div className="px-4 py-6 space-y-6 max-w-7xl mx-auto">
        {/* Prompt Input */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <Card className="p-4 space-y-4">
            <label className="text-sm font-medium">Describe your workout goals</label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g., I want to build upper body strength with 4 exercises focusing on chest and shoulders..."
              className="min-h-[100px] md:min-h-[120px] resize-none"
            />
            <Button
              onClick={handleGenerate}
              disabled={!prompt || isGenerating}
              className="w-full gradient-accent text-white font-semibold h-11"
            >
              {isGenerating ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                  </motion.div>
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Workout Plan
                </>
              )}
            </Button>
          </Card>

          {/* Example Prompts */}
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Try these examples:</p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
              {examplePrompts.map((example) => (
                <Button
                  key={example}
                  variant="outline"
                  size="sm"
                  onClick={() => setPrompt(example)}
                  className="text-xs sm:text-sm justify-start sm:justify-center h-auto py-2 px-3"
                >
                  {example}
                </Button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* AI Response */}
        {isGenerating && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-4">
                <div className="space-y-3 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                  <div className="h-3 bg-muted rounded w-2/3" />
                </div>
              </Card>
            ))}
          </motion.div>
        )}

        {plan && !isGenerating && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-xl font-bold">{plan.name}</h2>
              <Button size="sm" className="gradient-success text-white w-full sm:w-auto">
                Save Plan
              </Button>
            </div>

            {plan.exercises.map((exercise: any, index: number) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                      <Dumbbell className="w-5 h-5 text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold mb-2">{exercise.name}</h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                        <span>
                          {exercise.sets} sets × {exercise.reps} reps
                        </span>
                        <span>•</span>
                        <span>{exercise.rest} rest</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
