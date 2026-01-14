"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dumbbell, Clock, Trash2 } from "lucide-react"
import { motion } from "framer-motion"
import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"
import { toast } from "sonner"
import { WorkoutDetailDialog } from "./workout-detail-dialog"

interface WorkoutSet {
  weight: number
  reps: number
  completed?: boolean
}

interface WorkoutCardProps {
  workout: {
    id: string | Id<"workouts">
    name: string
    type: "push" | "pull" | "legs" | "custom"
    date: Date
    duration: number
    notes?: string
    exercises: Array<{
      name: string
      sets: number
      reps: number
      weight?: number
      setsData?: WorkoutSet[]
    }>
  }
}

const typeColors = {
  push: "from-blue-500 to-blue-600",
  pull: "from-green-500 to-green-600",
  legs: "from-orange-500 to-orange-600",
  custom: "from-purple-500 to-purple-600",
}

const typeBadgeColors = {
  push: "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400",
  pull: "bg-green-500/10 text-green-600 border-green-500/20 dark:text-green-400",
  legs: "bg-orange-500/10 text-orange-600 border-orange-500/20 dark:text-orange-400",
  custom: "bg-purple-500/10 text-purple-600 border-purple-500/20 dark:text-purple-400",
}

export function WorkoutCard({ workout }: WorkoutCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const deleteWorkout = useMutation(api.workouts.deleteWorkout)

  const formatDate = (date: Date) => {
    const now = new Date()
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

    if (diffInDays === 0) return "Today"
    if (diffInDays === 1) return "Yesterday"
    if (diffInDays < 7) return `${diffInDays} days ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation() // Prevent opening dialog
    try {
      await deleteWorkout({ workoutId: workout.id as Id<"workouts"> })
      toast.success("Workout deleted")
    } catch (error) {
      toast.error("Failed to delete workout")
      console.error(error)
    }
  }

  const handleCardClick = () => {
    setIsDialogOpen(true)
  }

  return (
    <>
      <motion.div 
        whileHover={{ scale: 1.01 }} 
        whileTap={{ scale: 0.99 }}
        className="cursor-pointer"
        onClick={handleCardClick}
      >
        <Card className="overflow-hidden hover:shadow-lg transition-all active:shadow-md">
          {/* Header with gradient */}
          <div className={`h-1.5 bg-gradient-to-r ${typeColors[workout.type]}`} />

          <div className="p-4 space-y-3">
            {/* Title Row */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <h3 className="font-semibold text-base sm:text-lg truncate">{workout.name}</h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium border ${typeBadgeColors[workout.type]} shrink-0`}
                  >
                    {workout.type}
                  </span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-muted-foreground flex-wrap">
                  <span>{formatDate(workout.date)}</span>
                  <span className="text-muted-foreground/50">|</span>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    <span>{workout.duration}min</span>
                  </div>
                </div>
              </div>
              <Button 
                size="icon" 
                variant="ghost" 
                className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                onClick={handleDelete}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            {/* Exercise Summary */}
            <div className="space-y-2 pt-2 border-t border-border">
              {workout.exercises.slice(0, 4).map((exercise, index) => (
                <div key={index} className="flex items-center justify-between text-xs sm:text-sm gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Dumbbell className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-muted-foreground shrink-0" />
                    <span className="text-foreground truncate">{exercise.name}</span>
                  </div>
                  <span className="text-muted-foreground font-mono text-xs shrink-0">
                    {exercise.sets} x {exercise.reps}
                  </span>
                </div>
              ))}
              {workout.exercises.length > 4 && (
                <p className="text-xs text-muted-foreground text-center pt-1">
                  +{workout.exercises.length - 4} more exercises
                </p>
              )}
            </div>
          </div>
        </Card>
      </motion.div>

      <WorkoutDetailDialog
        workout={workout}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </>
  )
}
