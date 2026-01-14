"use client"

import { useState } from "react"
import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Dumbbell, 
  Clock, 
  Edit, 
  Save, 
  X, 
  Plus, 
  Trash2,
  Calendar,
  FileText
} from "lucide-react"

interface WorkoutSet {
  weight: number
  reps: number
  completed?: boolean
}

interface WorkoutExercise {
  name: string
  sets: WorkoutSet[]
}

interface WorkoutData {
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

interface WorkoutDetailDialogProps {
  workout: WorkoutData | null
  open: boolean
  onOpenChange: (open: boolean) => void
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

export function WorkoutDetailDialog({ workout, open, onOpenChange }: WorkoutDetailDialogProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  // Editable state
  const [editName, setEditName] = useState("")
  const [editType, setEditType] = useState<"push" | "pull" | "legs" | "custom">("push")
  const [editDuration, setEditDuration] = useState(0)
  const [editNotes, setEditNotes] = useState("")
  const [editExercises, setEditExercises] = useState<WorkoutExercise[]>([])

  const updateWorkout = useMutation(api.workouts.updateWorkout)

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    })
  }

  const startEditing = () => {
    if (!workout) return
    setEditName(workout.name)
    setEditType(workout.type)
    setEditDuration(workout.duration)
    setEditNotes(workout.notes || "")
    // Transform exercises to editable format
    setEditExercises(workout.exercises.map(ex => ({
      name: ex.name,
      sets: ex.setsData || Array(ex.sets).fill(null).map(() => ({
        weight: ex.weight || 0,
        reps: ex.reps,
        completed: false
      }))
    })))
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setIsEditing(false)
  }

  const handleSave = async () => {
    if (!workout) return
    
    setIsSaving(true)
    try {
      await updateWorkout({
        workoutId: workout.id as Id<"workouts">,
        name: editName,
        type: editType,
        duration: editDuration,
        notes: editNotes || undefined,
        exercises: editExercises.map(ex => ({
          name: ex.name,
          sets: ex.sets.map(set => ({
            weight: set.weight,
            reps: set.reps,
            completed: set.completed
          }))
        }))
      })
      toast.success("Workout updated!")
      setIsEditing(false)
    } catch (error) {
      toast.error("Failed to update workout")
      console.error(error)
    } finally {
      setIsSaving(false)
    }
  }

  const addExercise = () => {
    setEditExercises([...editExercises, {
      name: "New Exercise",
      sets: [{ weight: 0, reps: 10, completed: false }]
    }])
  }

  const removeExercise = (index: number) => {
    setEditExercises(editExercises.filter((_, i) => i !== index))
  }

  const updateExerciseName = (index: number, name: string) => {
    const updated = [...editExercises]
    updated[index].name = name
    setEditExercises(updated)
  }

  const addSet = (exerciseIndex: number) => {
    const updated = [...editExercises]
    const lastSet = updated[exerciseIndex].sets[updated[exerciseIndex].sets.length - 1]
    updated[exerciseIndex].sets.push({
      weight: lastSet?.weight || 0,
      reps: lastSet?.reps || 10,
      completed: false
    })
    setEditExercises(updated)
  }

  const removeSet = (exerciseIndex: number, setIndex: number) => {
    const updated = [...editExercises]
    if (updated[exerciseIndex].sets.length > 1) {
      updated[exerciseIndex].sets = updated[exerciseIndex].sets.filter((_, i) => i !== setIndex)
      setEditExercises(updated)
    }
  }

  const updateSet = (exerciseIndex: number, setIndex: number, field: 'weight' | 'reps', value: number) => {
    const updated = [...editExercises]
    updated[exerciseIndex].sets[setIndex][field] = value
    setEditExercises(updated)
  }

  if (!workout) return null

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      if (!newOpen) {
        setIsEditing(false)
      }
      onOpenChange(newOpen)
    }}>
      <DialogContent 
        className="max-w-lg w-full max-h-[92vh] sm:max-h-[85vh] overflow-hidden flex flex-col p-0"
        showCloseButton={false}
      >
        {/* Header with gradient */}
        <div className={`h-2 bg-gradient-to-r ${typeColors[isEditing ? editType : workout.type]}`} />
        
        <DialogHeader className="px-4 pt-4 pb-2 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              {isEditing ? (
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="text-xl font-bold h-auto py-1 px-2 -ml-2"
                  placeholder="Workout name"
                />
              ) : (
                <DialogTitle className="text-xl sm:text-2xl font-bold tracking-tight">
                  {workout.name}
                </DialogTitle>
              )}
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                {isEditing ? (
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value as typeof editType)}
                    className="px-2 py-1 rounded-md text-sm border bg-background"
                  >
                    <option value="push">Push</option>
                    <option value="pull">Pull</option>
                    <option value="legs">Legs</option>
                    <option value="custom">Custom</option>
                  </select>
                ) : (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${typeBadgeColors[workout.type]}`}>
                    {workout.type}
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-1 shrink-0">
              {isEditing ? (
                <>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={cancelEditing}
                    disabled={isSaving}
                  >
                    <X className="w-4 h-4 mr-1" />
                    <span className="hidden sm:inline">Cancel</span>
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={handleSave}
                    disabled={isSaving}
                    className="gradient-primary text-white"
                  >
                    <Save className="w-4 h-4 mr-1" />
                    <span className="hidden sm:inline">{isSaving ? "Saving..." : "Save"}</span>
                  </Button>
                </>
              ) : (
                <Button size="sm" variant="outline" onClick={startEditing}>
                  <Edit className="w-4 h-4 mr-1" />
                  <span className="hidden sm:inline">Edit</span>
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 sm:px-6">
          {/* Meta info */}
          <div className="flex flex-wrap gap-3 sm:gap-4 py-3 border-b border-border text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(workout.date)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {isEditing ? (
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    value={editDuration}
                    onChange={(e) => setEditDuration(Number(e.target.value))}
                    className="w-16 h-7 text-sm"
                    min={0}
                  />
                  <span>min</span>
                </div>
              ) : (
                <span>{workout.duration} min</span>
              )}
            </div>
          </div>

          {/* Notes */}
          {(isEditing || workout.notes) && (
            <div className="py-3 border-b border-border">
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-2">
                <FileText className="w-4 h-4" />
                <span>Notes</span>
              </div>
              {isEditing ? (
                <textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Add workout notes..."
                  className="w-full p-2 text-sm rounded-md border bg-background min-h-[60px] resize-none"
                />
              ) : (
                <p className="text-sm">{workout.notes}</p>
              )}
            </div>
          )}

          {/* Exercises */}
          <div className="py-3">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
                Exercises
              </h3>
              {isEditing && (
                <Button size="sm" variant="outline" onClick={addExercise}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              )}
            </div>

            <div className="space-y-4">
              {isEditing ? (
                // Edit mode - full exercise editor
                editExercises.map((exercise, exIndex) => (
                  <div key={exIndex} className="p-3 rounded-lg bg-muted/50 space-y-3">
                    <div className="flex items-center gap-2">
                      <Dumbbell className="w-4 h-4 text-primary shrink-0" />
                      <Input
                        value={exercise.name}
                        onChange={(e) => updateExerciseName(exIndex, e.target.value)}
                        className="flex-1 h-8 text-sm font-medium"
                        placeholder="Exercise name"
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive shrink-0"
                        onClick={() => removeExercise(exIndex)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Sets header */}
                    <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 text-xs text-muted-foreground px-1">
                      <span>Set</span>
                      <span>Weight (kg)</span>
                      <span>Reps</span>
                      <span className="w-8"></span>
                    </div>

                    {/* Sets */}
                    {exercise.sets.map((set, setIndex) => (
                      <div key={setIndex} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center">
                        <span className="text-sm font-medium text-center bg-background rounded px-2 py-1">
                          {setIndex + 1}
                        </span>
                        <Input
                          type="number"
                          value={set.weight}
                          onChange={(e) => updateSet(exIndex, setIndex, 'weight', Number(e.target.value))}
                          className="h-8 text-sm text-center"
                          min={0}
                        />
                        <Input
                          type="number"
                          value={set.reps}
                          onChange={(e) => updateSet(exIndex, setIndex, 'reps', Number(e.target.value))}
                          className="h-8 text-sm text-center"
                          min={0}
                        />
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => removeSet(exIndex, setIndex)}
                          disabled={exercise.sets.length <= 1}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}

                    <Button
                      size="sm"
                      variant="ghost"
                      className="w-full text-xs"
                      onClick={() => addSet(exIndex)}
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add Set
                    </Button>
                  </div>
                ))
              ) : (
                // View mode - detailed sets view
                workout.exercises.map((exercise, index) => (
                  <div 
                    key={index} 
                    className="p-3 rounded-lg bg-muted/50 space-y-2"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
                        <Dumbbell className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-medium flex-1 truncate">{exercise.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {exercise.sets} sets
                      </span>
                    </div>
                    
                    {/* Individual sets breakdown */}
                    {exercise.setsData && exercise.setsData.length > 0 ? (
                      <div className="ml-11 space-y-1">
                        <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground pb-1 border-b border-border/50">
                          <span>Set</span>
                          <span className="text-center">Weight</span>
                          <span className="text-center">Reps</span>
                        </div>
                        {exercise.setsData.map((set, setIdx) => (
                          <div 
                            key={setIdx} 
                            className="grid grid-cols-3 gap-2 text-sm py-1"
                          >
                            <span className="text-muted-foreground">{setIdx + 1}</span>
                            <span className="text-center font-mono">
                              {set.weight > 0 ? `${set.weight}kg` : '-'}
                            </span>
                            <span className="text-center font-mono">{set.reps}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="ml-11 text-sm text-muted-foreground">
                        {exercise.sets} × {exercise.reps} reps
                        {exercise.weight && exercise.weight > 0 && ` @ ${exercise.weight}kg`}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
