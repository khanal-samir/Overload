"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, Dumbbell, Save, Plus, Trash2, X, Edit, ChevronDown, ChevronUp, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { BottomNav } from "@/components/bottom-nav"
import { useReducer, useCallback } from "react"
import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { toast } from "sonner"

// Types
interface GeneratedSet {
  weight: number
  reps: number
}

interface GeneratedExercise {
  name: string
  sets: GeneratedSet[]
}

interface GeneratedWorkout {
  name: string
  type: "push" | "pull" | "legs" | "custom"
  day: number
  exercises: GeneratedExercise[]
  notes?: string
}

interface GeneratedProgram {
  workouts: GeneratedWorkout[]
  programNotes?: string
}

// State & Actions
interface PlannerState {
  prompt: string
  isGenerating: boolean
  program: GeneratedProgram | null
  savingWorkouts: Set<number>
  savedWorkouts: Set<number>
  editingWorkout: number | null
  expandedWorkout: number | null
  expandedExercise: string | null
}

type PlannerAction =
  | { type: 'SET_PROMPT'; payload: string }
  | { type: 'START_GENERATING' }
  | { type: 'SET_PROGRAM'; payload: GeneratedProgram }
  | { type: 'GENERATION_ERROR' }
  | { type: 'START_SAVING'; payload: number }
  | { type: 'SAVE_SUCCESS'; payload: number }
  | { type: 'SAVE_ERROR'; payload: number }
  | { type: 'TOGGLE_EDITING'; payload: number | null }
  | { type: 'TOGGLE_EXPANDED_WORKOUT'; payload: number | null }
  | { type: 'TOGGLE_EXPANDED_EXERCISE'; payload: string | null }
  | { type: 'UPDATE_WORKOUT'; payload: { idx: number; updates: Partial<GeneratedWorkout> } }
  | { type: 'ADD_EXERCISE'; payload: number }
  | { type: 'REMOVE_EXERCISE'; payload: { workoutIdx: number; exerciseIdx: number } }
  | { type: 'UPDATE_EXERCISE'; payload: { workoutIdx: number; exerciseIdx: number; name: string } }
  | { type: 'ADD_SET'; payload: { workoutIdx: number; exerciseIdx: number } }
  | { type: 'REMOVE_SET'; payload: { workoutIdx: number; exerciseIdx: number; setIdx: number } }
  | { type: 'UPDATE_SET'; payload: { workoutIdx: number; exerciseIdx: number; setIdx: number; field: 'weight' | 'reps'; value: number } }

const initialState: PlannerState = {
  prompt: '',
  isGenerating: false,
  program: null,
  savingWorkouts: new Set(),
  savedWorkouts: new Set(),
  editingWorkout: null,
  expandedWorkout: null,
  expandedExercise: null,
}

function plannerReducer(state: PlannerState, action: PlannerAction): PlannerState {
  switch (action.type) {
    case 'SET_PROMPT':
      return { ...state, prompt: action.payload }
    
    case 'START_GENERATING':
      return {
        ...state,
        isGenerating: true,
        program: null,
        savedWorkouts: new Set(),
        editingWorkout: null,
        expandedWorkout: null,
        expandedExercise: null,
      }
    
    case 'SET_PROGRAM':
      return {
        ...state,
        isGenerating: false,
        program: action.payload,
        expandedWorkout: action.payload.workouts.length > 1 ? 0 : null,
      }
    
    case 'GENERATION_ERROR':
      return { ...state, isGenerating: false }
    
    case 'START_SAVING': {
      const saving = new Set(state.savingWorkouts)
      saving.add(action.payload)
      return { ...state, savingWorkouts: saving }
    }
    
    case 'SAVE_SUCCESS': {
      const saving = new Set(state.savingWorkouts)
      const saved = new Set(state.savedWorkouts)
      saving.delete(action.payload)
      saved.add(action.payload)
      return { ...state, savingWorkouts: saving, savedWorkouts: saved }
    }
    
    case 'SAVE_ERROR': {
      const saving = new Set(state.savingWorkouts)
      saving.delete(action.payload)
      return { ...state, savingWorkouts: saving }
    }
    
    case 'TOGGLE_EDITING':
      return { ...state, editingWorkout: action.payload }
    
    case 'TOGGLE_EXPANDED_WORKOUT':
      return { ...state, expandedWorkout: action.payload }
    
    case 'TOGGLE_EXPANDED_EXERCISE':
      return { ...state, expandedExercise: action.payload }
    
    case 'UPDATE_WORKOUT': {
      if (!state.program) return state
      const workouts = [...state.program.workouts]
      workouts[action.payload.idx] = { ...workouts[action.payload.idx], ...action.payload.updates }
      return { ...state, program: { ...state.program, workouts } }
    }
    
    case 'ADD_EXERCISE': {
      if (!state.program) return state
      const workouts = [...state.program.workouts]
      workouts[action.payload] = {
        ...workouts[action.payload],
        exercises: [...workouts[action.payload].exercises, { name: "New Exercise", sets: [{ weight: 0, reps: 10 }] }]
      }
      return { ...state, program: { ...state.program, workouts } }
    }
    
    case 'REMOVE_EXERCISE': {
      if (!state.program) return state
      const workouts = [...state.program.workouts]
      workouts[action.payload.workoutIdx] = {
        ...workouts[action.payload.workoutIdx],
        exercises: workouts[action.payload.workoutIdx].exercises.filter((_, i) => i !== action.payload.exerciseIdx)
      }
      return { ...state, program: { ...state.program, workouts } }
    }
    
    case 'UPDATE_EXERCISE': {
      if (!state.program) return state
      const workouts = [...state.program.workouts]
      const exercises = [...workouts[action.payload.workoutIdx].exercises]
      exercises[action.payload.exerciseIdx] = { ...exercises[action.payload.exerciseIdx], name: action.payload.name }
      workouts[action.payload.workoutIdx] = { ...workouts[action.payload.workoutIdx], exercises }
      return { ...state, program: { ...state.program, workouts } }
    }
    
    case 'ADD_SET': {
      if (!state.program) return state
      const workouts = [...state.program.workouts]
      const exercises = [...workouts[action.payload.workoutIdx].exercises]
      const sets = [...exercises[action.payload.exerciseIdx].sets]
      const lastSet = sets[sets.length - 1]
      sets.push({ weight: lastSet?.weight || 0, reps: lastSet?.reps || 10 })
      exercises[action.payload.exerciseIdx] = { ...exercises[action.payload.exerciseIdx], sets }
      workouts[action.payload.workoutIdx] = { ...workouts[action.payload.workoutIdx], exercises }
      return { ...state, program: { ...state.program, workouts } }
    }
    
    case 'REMOVE_SET': {
      if (!state.program) return state
      const { workoutIdx, exerciseIdx, setIdx } = action.payload
      const workouts = [...state.program.workouts]
      const exercises = [...workouts[workoutIdx].exercises]
      if (exercises[exerciseIdx].sets.length <= 1) return state
      exercises[exerciseIdx] = {
        ...exercises[exerciseIdx],
        sets: exercises[exerciseIdx].sets.filter((_, i) => i !== setIdx)
      }
      workouts[workoutIdx] = { ...workouts[workoutIdx], exercises }
      return { ...state, program: { ...state.program, workouts } }
    }
    
    case 'UPDATE_SET': {
      if (!state.program) return state
      const { workoutIdx, exerciseIdx, setIdx, field, value } = action.payload
      const workouts = [...state.program.workouts]
      const exercises = [...workouts[workoutIdx].exercises]
      const sets = [...exercises[exerciseIdx].sets]
      sets[setIdx] = { ...sets[setIdx], [field]: value }
      exercises[exerciseIdx] = { ...exercises[exerciseIdx], sets }
      workouts[workoutIdx] = { ...workouts[workoutIdx], exercises }
      return { ...state, program: { ...state.program, workouts } }
    }
    
    default:
      return state
  }
}

// Constants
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

const examplePrompts = [
  "5-day push/pull/legs split for muscle building",
  "3-day full body workout for beginners",
  "4-day upper/lower split for strength",
  "Single chest and triceps workout",
]

export default function PlannerPage() {
  const [state, dispatch] = useReducer(plannerReducer, initialState)
  const { prompt, isGenerating, program, savingWorkouts, savedWorkouts, editingWorkout, expandedWorkout, expandedExercise } = state

  const createWorkout = useMutation(api.workouts.createWorkout)

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return

    dispatch({ type: 'START_GENERATING' })

    try {
      const response = await fetch('/api/generate-workout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to generate workout')
      }

      const generatedProgram = await response.json()
      dispatch({ type: 'SET_PROGRAM', payload: generatedProgram })
    } catch (error: any) {
      dispatch({ type: 'GENERATION_ERROR' })
      toast.error(error?.message || 'Failed to generate workout plan')
    }
  }, [prompt])

  const handleSaveWorkout = useCallback(async (workoutIdx: number) => {
    if (!program) return
    const workout = program.workouts[workoutIdx]

    dispatch({ type: 'START_SAVING', payload: workoutIdx })
    try {
      await createWorkout({
        name: workout.name,
        type: workout.type,
        notes: workout.notes,
        exercises: workout.exercises.map((e) => ({
          name: e.name,
          sets: e.sets.map((s) => ({ weight: s.weight || 0, reps: s.reps || 10, completed: false })),
        })),
      })
      dispatch({ type: 'SAVE_SUCCESS', payload: workoutIdx })
      toast.success(`"${workout.name}" saved!`)
    } catch {
      dispatch({ type: 'SAVE_ERROR', payload: workoutIdx })
      toast.error('Failed to save workout')
    }
  }, [program, createWorkout])

  const handleSaveAll = useCallback(async () => {
    if (!program) return
    const unsaved = program.workouts.map((_, i) => i).filter(i => !savedWorkouts.has(i))
    for (const idx of unsaved) await handleSaveWorkout(idx)
  }, [program, savedWorkouts, handleSaveWorkout])

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="px-4 py-4 flex items-center gap-3 max-w-7xl mx-auto">
          <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">AI Workout Planner</h1>
            <p className="text-xs text-muted-foreground">Powered by Gemini AI</p>
          </div>
        </div>
      </header>

      <div className="px-4 py-6 space-y-6 max-w-7xl mx-auto">
        {/* Prompt Input */}
        <Card className="p-4 space-y-4">
          <label className="text-sm font-medium">Describe your workout goals</label>
          <Textarea
            value={prompt}
            onChange={(e) => dispatch({ type: 'SET_PROMPT', payload: e.target.value })}
            placeholder="E.g., Create a 5-day push/pull/legs split for intermediate lifters..."
            className="min-h-[100px] resize-none"
          />
          <Button
            onClick={handleGenerate}
            disabled={!prompt || isGenerating}
            className="w-full gradient-accent text-white font-semibold h-11"
          >
            {isGenerating ? (
              <>
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                  <Sparkles className="w-4 h-4 mr-2" />
                </motion.div>
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Workout Program
              </>
            )}
          </Button>
        </Card>

        {/* Example Prompts */}
        <div className="flex flex-wrap gap-2">
          {examplePrompts.map((ex) => (
            <Button key={ex} variant="outline" size="sm" onClick={() => dispatch({ type: 'SET_PROMPT', payload: ex })} className="text-xs h-auto py-2 px-3">
              {ex}
            </Button>
          ))}
        </div>

        {/* Loading */}
        {isGenerating && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-muted rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-1/3" />
                    <div className="h-3 bg-muted rounded w-1/4" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Generated Program */}
        {program && !isGenerating && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">{program.workouts.length} Workout{program.workouts.length > 1 ? 's' : ''}</h2>
                <p className="text-sm text-muted-foreground">{savedWorkouts.size}/{program.workouts.length} saved</p>
              </div>
              {program.workouts.length > 1 && savedWorkouts.size < program.workouts.length && (
                <Button onClick={handleSaveAll} className="gradient-success text-white" disabled={savingWorkouts.size > 0}>
                  <Save className="w-4 h-4 mr-2" />Save All
                </Button>
              )}
            </div>

            {program.programNotes && (
              <Card className="p-4 bg-accent/5 border-accent/20">
                <p className="text-sm text-muted-foreground">{program.programNotes}</p>
              </Card>
            )}

            <div className="space-y-3">
              {program.workouts.map((workout, wIdx) => {
                const isExpanded = expandedWorkout === wIdx || program.workouts.length === 1
                const isEditing = editingWorkout === wIdx
                const isSaved = savedWorkouts.has(wIdx)
                const isSaving = savingWorkouts.has(wIdx)

                return (
                  <Card key={wIdx} className="overflow-hidden">
                    <div className={`h-1.5 bg-gradient-to-r ${typeColors[workout.type]}`} />
                    <div className="p-4">
                      <div className="flex items-center gap-3 cursor-pointer" onClick={() => dispatch({ type: 'TOGGLE_EXPANDED_WORKOUT', payload: isExpanded ? null : wIdx })}>
                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${typeColors[workout.type]} flex items-center justify-center shrink-0`}>
                          <span className="text-white font-bold text-sm">D{workout.day}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          {isEditing ? (
                            <Input value={workout.name} onChange={(e) => dispatch({ type: 'UPDATE_WORKOUT', payload: { idx: wIdx, updates: { name: e.target.value } } })} onClick={(e) => e.stopPropagation()} className="font-semibold h-8" />
                          ) : (
                            <h3 className="font-semibold truncate">{workout.name}</h3>
                          )}
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${typeBadgeColors[workout.type]}`}>{workout.type}</span>
                            <span className="text-xs text-muted-foreground">{workout.exercises.length} exercises</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                          {isSaved ? (
                            <div className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
                              <Check className="w-4 h-4" /><span className="hidden sm:inline">Saved</span>
                            </div>
                          ) : (
                            <Button size="sm" onClick={() => handleSaveWorkout(wIdx)} disabled={isSaving} className="gradient-success text-white">
                              <Save className="w-4 h-4 sm:mr-1" /><span className="hidden sm:inline">{isSaving ? 'Saving...' : 'Save'}</span>
                            </Button>
                          )}
                          <Button size="icon" variant="ghost" className="h-8 w-8">
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                            <div className="mt-4 pt-4 border-t border-border space-y-3">
                              <div className="flex justify-end">
                                <Button size="sm" variant={isEditing ? "outline" : "secondary"} onClick={() => dispatch({ type: 'TOGGLE_EDITING', payload: isEditing ? null : wIdx })}>
                                  {isEditing ? <><X className="w-4 h-4 mr-1" />Done</> : <><Edit className="w-4 h-4 mr-1" />Edit</>}
                                </Button>
                              </div>

                              {(isEditing || workout.notes) && (
                                <div className="p-3 rounded-lg bg-muted/50">
                                  {isEditing ? (
                                    <Textarea value={workout.notes || ""} onChange={(e) => dispatch({ type: 'UPDATE_WORKOUT', payload: { idx: wIdx, updates: { notes: e.target.value } } })} placeholder="Add notes..." className="min-h-[60px] resize-none" />
                                  ) : (
                                    <p className="text-sm text-muted-foreground">{workout.notes}</p>
                                  )}
                                </div>
                              )}

                              {isEditing && (
                                <Button variant="outline" size="sm" className="w-full border-dashed" onClick={() => dispatch({ type: 'ADD_EXERCISE', payload: wIdx })}>
                                  <Plus className="w-4 h-4 mr-2" />Add Exercise
                                </Button>
                              )}

                              {workout.exercises.map((exercise, eIdx) => {
                                const exKey = `${wIdx}-${eIdx}`
                                const isExExpanded = expandedExercise === exKey

                                return (
                                  <div key={eIdx} className="p-3 rounded-lg bg-muted/30">
                                    {isEditing ? (
                                      <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                          <Dumbbell className="w-4 h-4 text-muted-foreground shrink-0" />
                                          <Input value={exercise.name} onChange={(e) => dispatch({ type: 'UPDATE_EXERCISE', payload: { workoutIdx: wIdx, exerciseIdx: eIdx, name: e.target.value } })} className="flex-1 h-8" />
                                          <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => dispatch({ type: 'REMOVE_EXERCISE', payload: { workoutIdx: wIdx, exerciseIdx: eIdx } })}>
                                            <Trash2 className="w-4 h-4" />
                                          </Button>
                                        </div>
                                        <div className="space-y-2 pl-6">
                                          <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 text-xs text-muted-foreground">
                                            <span>Set</span><span>Weight</span><span>Reps</span><span className="w-8" />
                                          </div>
                                          {exercise.sets.map((set, sIdx) => (
                                            <div key={sIdx} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center">
                                              <span className="text-sm text-center bg-background rounded px-2 py-1">{sIdx + 1}</span>
                                              <Input type="number" value={set.weight} onChange={(e) => dispatch({ type: 'UPDATE_SET', payload: { workoutIdx: wIdx, exerciseIdx: eIdx, setIdx: sIdx, field: 'weight', value: +e.target.value } })} className="h-8 text-sm text-center" min={0} />
                                              <Input type="number" value={set.reps} onChange={(e) => dispatch({ type: 'UPDATE_SET', payload: { workoutIdx: wIdx, exerciseIdx: eIdx, setIdx: sIdx, field: 'reps', value: +e.target.value } })} className="h-8 text-sm text-center" min={0} />
                                              <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => dispatch({ type: 'REMOVE_SET', payload: { workoutIdx: wIdx, exerciseIdx: eIdx, setIdx: sIdx } })} disabled={exercise.sets.length <= 1}>
                                                <X className="w-3 h-3" />
                                              </Button>
                                            </div>
                                          ))}
                                          <Button size="sm" variant="ghost" className="w-full text-xs" onClick={() => dispatch({ type: 'ADD_SET', payload: { workoutIdx: wIdx, exerciseIdx: eIdx } })}>
                                            <Plus className="w-3 h-3 mr-1" />Add Set
                                          </Button>
                                        </div>
                                      </div>
                                    ) : (
                                      <div>
                                        <div className="flex items-center gap-2 cursor-pointer" onClick={() => dispatch({ type: 'TOGGLE_EXPANDED_EXERCISE', payload: isExExpanded ? null : exKey })}>
                                          <Dumbbell className="w-4 h-4 text-muted-foreground shrink-0" />
                                          <span className="font-medium flex-1">{exercise.name}</span>
                                          <span className="text-sm text-muted-foreground">{exercise.sets.length} × {exercise.sets[0]?.reps || 10}</span>
                                          <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isExExpanded ? 'rotate-180' : ''}`} />
                                        </div>
                                        {isExExpanded && (
                                          <div className="mt-2 pt-2 border-t border-border/50 pl-6">
                                            <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground mb-1">
                                              <span>Set</span><span className="text-center">Weight</span><span className="text-center">Reps</span>
                                            </div>
                                            {exercise.sets.map((set, sIdx) => (
                                              <div key={sIdx} className="grid grid-cols-3 gap-2 text-sm py-1">
                                                <span>{sIdx + 1}</span>
                                                <span className="text-center">{set.weight > 0 ? `${set.weight}kg` : '-'}</span>
                                                <span className="text-center">{set.reps}</span>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                )
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
