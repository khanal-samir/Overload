"use client"

import { motion } from "framer-motion"
import { Dumbbell, Search, Filter } from "lucide-react"
import { WorkoutCard } from "@/components/workout-card"
import { BottomNav } from "@/components/bottom-nav"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useState, useMemo } from "react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"

export default function WorkoutsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTypes, setSelectedTypes] = useState<string[]>(["push", "pull", "legs", "custom"])

  const allWorkouts = useQuery(api.workouts.getUserWorkouts)
  const isLoading = allWorkouts === undefined

  // Memoize transformation to prevent recalculation on every render
  const formattedWorkouts = useMemo(() => {
    if (!allWorkouts) return []
    
    return allWorkouts.map((workout) => ({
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
  }, [allWorkouts])

  // Memoize filtered results
  const filteredWorkouts = useMemo(() => {
    return formattedWorkouts.filter((workout) => {
      const matchesSearch = workout.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesType = selectedTypes.includes(workout.type)
      return matchesSearch && matchesType
    })
  }, [formattedWorkouts, searchQuery, selectedTypes])

  const handleTypeToggle = (type: string) => {
    setSelectedTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]))
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="px-4 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">All Workouts</h1>
              <p className="text-xs text-muted-foreground">
                {isLoading ? "Loading..." : `${filteredWorkouts.length} workouts`}
              </p>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search workouts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="h-10 w-10 shrink-0 bg-transparent">
                  <Filter className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuCheckboxItem
                  checked={selectedTypes.includes("push")}
                  onCheckedChange={() => handleTypeToggle("push")}
                >
                  Push Workouts
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={selectedTypes.includes("pull")}
                  onCheckedChange={() => handleTypeToggle("pull")}
                >
                  Pull Workouts
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={selectedTypes.includes("legs")}
                  onCheckedChange={() => handleTypeToggle("legs")}
                >
                  Leg Workouts
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={selectedTypes.includes("custom")}
                  onCheckedChange={() => handleTypeToggle("custom")}
                >
                  Custom Workouts
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="px-4 py-6 space-y-3 max-w-7xl mx-auto">
        {isLoading ? (
          // Skeleton loading state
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
                  <div className="space-y-2 pt-2 border-t border-border">
                    <div className="h-3 bg-muted rounded w-full" />
                    <div className="h-3 bg-muted rounded w-3/4" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : filteredWorkouts.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
              <Dumbbell className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No workouts found</h3>
            <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredWorkouts.map((workout) => (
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

      <BottomNav />
    </div>
  )
}
