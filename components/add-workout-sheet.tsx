"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Plus, Minus, Dumbbell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { toast } from "sonner"
import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"

interface AddWorkoutSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type WorkoutType = "push" | "pull" | "legs" | "custom"

export function AddWorkoutSheet({ open, onOpenChange }: AddWorkoutSheetProps) {
  const [workoutType, setWorkoutType] = useState<WorkoutType>("push")
  const [exercises, setExercises] = useState([{ name: "", sets: 3, reps: 10, expanded: false }])
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const createWorkout = useMutation(api.workouts.createWorkout)

  const workoutTypes = [
    { value: "push" as const, label: "Push", color: "blue" },
    { value: "pull" as const, label: "Pull", color: "green" },
    { value: "legs" as const, label: "Legs", color: "orange" },
    { value: "custom" as const, label: "Custom", color: "purple" },
  ]

  const handleSave = async () => {
    if (exercises.some((e) => !e.name.trim())) {
      toast.error('Please name all exercises')
      return
    }

    setIsSubmitting(true)
    try {
      await createWorkout({
        name: `${workoutType.charAt(0).toUpperCase() + workoutType.slice(1)} Day`,
        type: workoutType,
        exercises: exercises.map((e) => ({
          name: e.name,
          sets: Array.from({ length: e.sets }, () => ({
            weight: 0,
            reps: e.reps,
            completed: false,
          })),
        })),
      })

      toast.success("Workout saved! 💪", {
        description: "Great job logging your workout!",
      })
      onOpenChange(false)
      
      // Reset form
      setExercises([{ name: '', sets: 3, reps: 10, expanded: false }])
      setWorkoutType('push')
    } catch (error) {
      toast.error('Failed to save workout')
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const addExercise = () => {
    setExercises([...exercises, { name: "", sets: 3, reps: 10, expanded: false }])
  }

  const removeExercise = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index))
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-50 bg-background rounded-t-3xl shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-background/95 backdrop-blur-lg border-b border-border p-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Add Workout</h2>
              <Button size="icon" variant="ghost" onClick={() => onOpenChange(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="p-4 space-y-6 pb-8">
              {/* Workout Type Selector */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Workout Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {workoutTypes.map((type) => (
                    <Button
                      key={type.value}
                      variant={workoutType === type.value ? "default" : "outline"}
                      onClick={() => setWorkoutType(type.value)}
                      className={`h-12 ${workoutType === type.value ? `gradient-primary text-white` : ""}`}
                    >
                      {type.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Exercises */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Exercises</label>
                  <Button size="sm" variant="outline" onClick={addExercise}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Exercise
                  </Button>
                </div>

                <div className="space-y-3">
                  {exercises.map((exercise, index) => (
                    <Card key={index} className="p-4 space-y-3">
                      <div className="flex items-start gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-2">
                          <Dumbbell className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1 space-y-3">
                          <Input
                            placeholder="Exercise name"
                            value={exercise.name}
                            onChange={(e) => {
                              const newExercises = [...exercises]
                              newExercises[index].name = e.target.value
                              setExercises(newExercises)
                            }}
                          />
                          <div className="flex items-center gap-4">
                            {/* Sets */}
                            <div className="flex-1 space-y-2">
                              <label className="text-xs text-muted-foreground">Sets</label>
                              <div className="flex items-center gap-2">
                                <Button
                                  size="icon"
                                  variant="outline"
                                  className="h-8 w-8 bg-transparent"
                                  onClick={() => {
                                    const newExercises = [...exercises]
                                    newExercises[index].sets = Math.max(1, exercise.sets - 1)
                                    setExercises(newExercises)
                                  }}
                                >
                                  <Minus className="w-3 h-3" />
                                </Button>
                                <span className="w-8 text-center font-mono font-semibold">{exercise.sets}</span>
                                <Button
                                  size="icon"
                                  variant="outline"
                                  className="h-8 w-8 bg-transparent"
                                  onClick={() => {
                                    const newExercises = [...exercises]
                                    newExercises[index].sets = exercise.sets + 1
                                    setExercises(newExercises)
                                  }}
                                >
                                  <Plus className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>

                            {/* Reps */}
                            <div className="flex-1 space-y-2">
                              <label className="text-xs text-muted-foreground">Reps</label>
                              <div className="flex items-center gap-2">
                                <Button
                                  size="icon"
                                  variant="outline"
                                  className="h-8 w-8 bg-transparent"
                                  onClick={() => {
                                    const newExercises = [...exercises]
                                    newExercises[index].reps = Math.max(1, exercise.reps - 1)
                                    setExercises(newExercises)
                                  }}
                                >
                                  <Minus className="w-3 h-3" />
                                </Button>
                                <span className="w-8 text-center font-mono font-semibold">{exercise.reps}</span>
                                <Button
                                  size="icon"
                                  variant="outline"
                                  className="h-8 w-8 bg-transparent"
                                  onClick={() => {
                                    const newExercises = [...exercises]
                                    newExercises[index].reps = exercise.reps + 1
                                    setExercises(newExercises)
                                  }}
                                >
                                  <Plus className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                        {exercises.length > 1 && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive flex-shrink-0"
                            onClick={() => removeExercise(index)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              <Button 
                onClick={handleSave} 
                disabled={isSubmitting}
                className="w-full h-12 gradient-success text-white font-semibold text-lg"
              >
                {isSubmitting ? 'Saving...' : 'Save Workout'}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
