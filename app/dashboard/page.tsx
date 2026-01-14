"use client"

import { motion } from "framer-motion"
import { Plus, Dumbbell, TrendingUp, Flame } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { WorkoutCard } from "@/components/workout-card"
import { BottomNav } from "@/components/bottom-nav"
import { useState } from "react"
import { AddWorkoutSheet } from "@/components/add-workout-sheet"
import Link from "next/link"

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 },
}

export default function DashboardPage() {
  const [isAddWorkoutOpen, setIsAddWorkoutOpen] = useState(false)
  const [workouts, setWorkouts] = useState([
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
  ])

  const stats = [
    { label: "Workouts", value: "12", icon: Dumbbell, color: "primary" },
    { label: "Streak", value: "5", icon: Flame, color: "accent" },
    { label: "PRs Hit", value: "8", icon: TrendingUp, color: "success" },
  ]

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
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Dashboard</h1>
              <p className="text-xs text-muted-foreground">Welcome back!</p>
            </div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent" />
        </div>
      </motion.header>

      <div className="px-4 py-6 space-y-6 max-w-7xl mx-auto">
        {/* Stats Cards */}
        <motion.div
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 scrollbar-hide -mx-4 px-4"
          variants={container}
          initial="hidden"
          animate="show"
        >
          {stats.map((stat) => (
            <motion.div key={stat.label} variants={item} className="snap-start">
              <Card className="min-w-[140px] p-4 bg-gradient-to-br from-card to-muted border-border">
                <div className="flex items-center justify-between mb-2">
                  <stat.icon className={`w-5 h-5 text-${stat.color}`} />
                  <span className="text-xs text-muted-foreground">This week</span>
                </div>
                <div className="text-3xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Recent Workouts */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl md:text-2xl font-bold">Recent Workouts</h2>
            <Link href="/workouts">
              <Button size="sm" variant="ghost" className="text-primary">
                View All
              </Button>
            </Link>
          </div>

          {workouts.length === 0 ? (
            <Card className="p-8 md:p-12 text-center">
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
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
              </motion.div>
            </Card>
          ) : (
            <motion.div className="space-y-3" variants={container} initial="hidden" animate="show">
              {workouts.slice(0, 3).map((workout) => (
                <motion.div key={workout.id} variants={item}>
                  <WorkoutCard workout={workout} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* FAB */}
      <motion.div
        className="fixed bottom-24 right-4 z-30"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 20 }}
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
