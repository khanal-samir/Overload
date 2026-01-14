"use client"

import { motion } from "framer-motion"
import { Lightbulb, ThumbsUp, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { BottomNav } from "@/components/bottom-nav"
import { useState } from "react"
import { toast } from "sonner"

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

export default function FeaturesPage() {
  const [request, setRequest] = useState("")

  const [requests, setRequests] = useState([
    {
      id: "1",
      title: "Add workout templates for quick logging",
      date: "2 days ago",
      votes: 24,
    },
    {
      id: "2",
      title: "Export workout data to CSV",
      date: "5 days ago",
      votes: 18,
    },
    {
      id: "3",
      title: "Integration with Apple Health",
      date: "1 week ago",
      votes: 32,
    },
    {
      id: "4",
      title: "Social features - share workouts with friends",
      date: "1 week ago",
      votes: 15,
    },
  ])

  const handleSubmit = () => {
    if (!request.trim()) return

    toast.success("Feature request submitted! 🎉", {
      description: "Thank you for helping us improve Overload!",
    })
    setRequest("")
  }

  const handleVote = (id: string) => {
    setRequests((prev) => prev.map((req) => (req.id === id ? { ...req, votes: req.votes + 1 } : req)))
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <motion.header
        className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-success flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Feature Requests</h1>
              <p className="text-xs text-muted-foreground">Help shape Overload</p>
            </div>
          </div>
        </div>
      </motion.header>

      <div className="px-4 py-6 space-y-6">
        {/* Submit Form */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-4 space-y-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-accent" />
              <h2 className="font-semibold">Submit a Feature Request</h2>
            </div>
            <Textarea
              value={request}
              onChange={(e) => setRequest(e.target.value)}
              placeholder="Describe your feature idea..."
              className="min-h-[100px] resize-none"
              maxLength={500}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{request.length}/500</span>
              <Button onClick={handleSubmit} disabled={!request.trim()} className="gradient-accent text-white">
                <Send className="w-4 h-4 mr-2" />
                Submit Request
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* Community Requests */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Community Requests</h2>
            <Button size="sm" variant="outline">
              Most Voted
            </Button>
          </div>

          <motion.div className="space-y-3" variants={container} initial="hidden" animate="show">
            {requests.map((req) => (
              <motion.div key={req.id} variants={item}>
                <Card className="p-4 hover:shadow-md transition-all">
                  <div className="flex items-start gap-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleVote(req.id)}
                      className="flex-col h-auto py-2 px-3 gap-1 hover:bg-accent/10 hover:border-accent"
                    >
                      <ThumbsUp className="w-4 h-4 text-accent" />
                      <span className="text-xs font-semibold">{req.votes}</span>
                    </Button>
                    <div className="flex-1">
                      <h3 className="font-medium mb-1 text-pretty leading-relaxed">{req.title}</h3>
                      <p className="text-xs text-muted-foreground">{req.date}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
