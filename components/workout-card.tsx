"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dumbbell, Clock, Edit, Trash2 } from "lucide-react"
import { motion } from "framer-motion"

interface WorkoutCardProps {
  workout: {
    id: string
    name: string
    type: "push" | "pull" | "legs"
    date: Date
    duration: number
    exercises: Array<{
      name: string
      sets: number
      reps: number
    }>
  }
}

const typeColors = {
  push: "from-blue-500 to-blue-600",
  pull: "from-green-500 to-green-600",
  legs: "from-orange-500 to-orange-600",
}

const typeBadgeColors = {
  push: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  pull: "bg-green-500/10 text-green-600 border-green-500/20",
  legs: "bg-orange-500/10 text-orange-600 border-orange-500/20",
}

export function WorkoutCard({ workout }: WorkoutCardProps) {
  const formatDate = (date: Date) => {
    const now = new Date()
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

    if (diffInDays === 0) return "Today"
    if (diffInDays === 1) return "Yesterday"
    return `${diffInDays} days ago`
  }

  return (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow">
        {/* Header with gradient */}
        <div className={`h-1 bg-gradient-to-r ${typeColors[workout.type]}`} />

        <div className="p-4 space-y-3">
          {/* Title Row */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h3 className="font-semibold text-base md:text-lg truncate">{workout.name}</h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium border ${typeBadgeColors[workout.type]} shrink-0`}
                >
                  {workout.type}
                </span>
              </div>
              <div className="flex items-center gap-2 md:gap-3 text-xs md:text-sm text-muted-foreground flex-wrap">
                <span>{formatDate(workout.date)}</span>
                <span className="hidden sm:inline">•</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3 md:w-3.5 md:h-3.5" />
                  <span>{workout.duration}min</span>
                </div>
              </div>
            </div>
            <div className="flex gap-1 shrink-0">
              <Button size="icon" variant="ghost" className="h-8 w-8">
                <Edit className="w-4 h-4" />
              </Button>
              <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Exercise Summary */}
          <div className="space-y-2 pt-2 border-t border-border">
            {workout.exercises.map((exercise, index) => (
              <div key={index} className="flex items-center justify-between text-xs md:text-sm gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Dumbbell className="w-3 h-3 md:w-3.5 md:h-3.5 text-muted-foreground shrink-0" />
                  <span className="text-foreground truncate">{exercise.name}</span>
                </div>
                <span className="text-muted-foreground font-mono text-xs shrink-0">
                  {exercise.sets} × {exercise.reps}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
