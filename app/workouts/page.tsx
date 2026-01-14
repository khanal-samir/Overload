"use client"

import { motion } from "framer-motion"
import { Dumbbell, Search, Filter } from "lucide-react"
import { WorkoutCard } from "@/components/workout-card"
import { BottomNav } from "@/components/bottom-nav"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
}

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 },
}

export default function WorkoutsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTypes, setSelectedTypes] = useState<string[]>(["push", "pull", "legs"])

  const allWorkouts = [
    {
      id: "1",
      name: "Push Day",
      type: "push" as const,
      date: new Date(Date.now() - 86400000),
      duration: 65,
      exercises: [
        { name: "Bench Press", sets: 4, reps: 8 },
        { name: "Overhead Press", sets: 3, reps: 10 },
        { name: "Tricep Dips", sets: 3, reps: 12 },
      ],
    },
    {
      id: "2",
      name: "Pull Day",
      type: "pull" as const,
      date: new Date(Date.now() - 259200000),
      duration: 70,
      exercises: [
        { name: "Deadlift", sets: 4, reps: 6 },
        { name: "Pull-ups", sets: 4, reps: 8 },
        { name: "Barbell Rows", sets: 3, reps: 10 },
      ],
    },
    {
      id: "3",
      name: "Leg Day",
      type: "legs" as const,
      date: new Date(Date.now() - 432000000),
      duration: 80,
      exercises: [
        { name: "Squats", sets: 5, reps: 5 },
        { name: "Leg Press", sets: 4, reps: 10 },
        { name: "Leg Curls", sets: 3, reps: 12 },
      ],
    },
    {
      id: "4",
      name: "Upper Body Strength",
      type: "push" as const,
      date: new Date(Date.now() - 604800000),
      duration: 75,
      exercises: [
        { name: "Incline Press", sets: 4, reps: 8 },
        { name: "Cable Flyes", sets: 3, reps: 12 },
        { name: "Dumbbell Press", sets: 3, reps: 10 },
      ],
    },
    {
      id: "5",
      name: "Back & Biceps",
      type: "pull" as const,
      date: new Date(Date.now() - 691200000),
      duration: 68,
      exercises: [
        { name: "Bent Over Rows", sets: 4, reps: 8 },
        { name: "Lat Pulldown", sets: 3, reps: 10 },
        { name: "Bicep Curls", sets: 3, reps: 12 },
      ],
    },
  ]

  const filteredWorkouts = allWorkouts.filter((workout) => {
    const matchesSearch = workout.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = selectedTypes.includes(workout.type)
    return matchesSearch && matchesType
  })

  const handleTypeToggle = (type: string) => {
    setSelectedTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]))
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <motion.header
        className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="px-4 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">All Workouts</h1>
              <p className="text-xs text-muted-foreground">{filteredWorkouts.length} workouts</p>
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
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </motion.header>

      <div className="px-4 py-6 space-y-3 max-w-7xl mx-auto">
        {filteredWorkouts.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
              <Dumbbell className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No workouts found</h3>
            <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
          </motion.div>
        ) : (
          <motion.div className="space-y-3" variants={container} initial="hidden" animate="show">
            {filteredWorkouts.map((workout) => (
              <motion.div key={workout.id} variants={item}>
                <WorkoutCard workout={workout} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
