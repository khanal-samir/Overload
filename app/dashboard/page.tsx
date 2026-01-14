"use client"

import { motion } from "framer-motion"
import { Plus, Dumbbell, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { WorkoutCard } from "@/components/workout-card"
import { BottomNav } from "@/components/bottom-nav"
import { useState, useMemo } from "react"
import { AddWorkoutSheet } from "@/components/add-workout-sheet"
import Link from "next/link"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { UserButton } from "@clerk/nextjs"
import { useUserSync } from "@/hooks/useUserSync"

export default function DashboardPage() {
  useUserSync()
  const [isAddWorkoutOpen, setIsAddWorkoutOpen] = useState(false)
  
  const workouts = useQuery(api.workouts.getUserWorkouts)
  const statsData = useQuery(api.workouts.getWorkoutStats)

  const isLoading = workouts === undefined || statsData === undefined

  // Memoize transformation
  const formattedWorkouts = useMemo(() => {
    if (!workouts) return []
    
    return workouts.map((workout) => ({
      id: workout._id,
      name: workout.name,
      type: workout.type,
      date: new Date(workout.date),
      duration: workout.duration || 0,
      notes: workout.notes,
      exercises: workout.exercises.map((ex) => ({
        name: ex.name,
        sets: ex.sets.length,
        reps: ex.sets[0]?.reps || 0,
        weight: ex.sets[0]?.weight || 0,
        setsData: ex.sets.map((set) => ({
          weight: set.weight,
          reps: set.reps,
          completed: set.completed
        }))
      })),
    }))
  }, [workouts])

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="px-4 py-4 flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Overload</h1>
              <p className="text-xs text-muted-foreground">Track. Progress. Overload.</p>
            </div>
          </div>
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>

      <div className="px-4 py-6 space-y-6 max-w-7xl mx-auto">
        {/* Stats Card - Minimalist */}
        <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Workouts</p>
              <p className="text-4xl font-bold">{isLoading ? "..." : statsData?.totalWorkouts || 0}</p>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Dumbbell className="w-8 h-8 text-primary" />
            </div>
          </div>
        </Card>

        {/* Recent Workouts */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold">Recent Workouts</h2>
              <p className="text-sm text-muted-foreground">Your latest training sessions</p>
            </div>
            <Link href="/workouts">
              <Button size="sm" variant="ghost" className="text-primary">
                View All
              </Button>
            </Link>
          </div>

          {isLoading ? (
            // Skeleton loading
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-4">
                  <div className="animate-pulse space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-muted rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-muted rounded w-1/3" />
                        <div className="h-3 bg-muted rounded w-1/4" />
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : formattedWorkouts.length === 0 ? (
            <Card className="p-8 md:p-12 text-center">
              <div className="space-y-4">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full gradient-primary mx-auto flex items-center justify-center">
                  <Dumbbell className="w-8 h-8 md:w-10 md:h-10 text-white" />
                </div>
                <h3 className="text-lg md:text-xl font-semibold">No workouts yet</h3>
                <p className="text-sm md:text-base text-muted-foreground max-w-xs mx-auto">
                  Start your fitness journey by logging your first workout!
                </p>
                <Button onClick={() => setIsAddWorkoutOpen(true)} className="gradient-primary text-white mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Workout
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {formattedWorkouts.slice(0, 5).map((workout) => (
                <motion.div 
                  key={workout.id} 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  layout
                >
                  <WorkoutCard workout={workout} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FAB */}
      <motion.div
        className="fixed bottom-24 right-4 z-30"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 260, damping: 20 }}
      >
        <Button
          size="lg"
          onClick={() => setIsAddWorkoutOpen(true)}
          className="h-14 w-14 rounded-full gradient-primary text-white shadow-lg hover:shadow-xl transition-all hover:scale-110"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </motion.div>

      <BottomNav />
      <AddWorkoutSheet open={isAddWorkoutOpen} onOpenChange={setIsAddWorkoutOpen} />
    </div>
  )
}
