"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Lightbulb, ThumbsUp, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { BottomNav } from "@/components/bottom-nav"
import { useState, useMemo } from "react"
import { toast } from "sonner"
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"
import { formatDistanceToNow } from "date-fns"

export default function FeaturesPage() {
  const [request, setRequest] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const requests = useQuery(api.featureRequests.getFeatureRequests)
  const submitRequest = useMutation(api.featureRequests.submitFeatureRequest)
  const upvote = useMutation(api.featureRequests.upvoteFeatureRequest)

  const isLoading = requests === undefined

  // Memoize sorted requests (already sorted by upvotes from backend)
  const sortedRequests = useMemo(() => requests || [], [requests])

  const handleSubmit = async () => {
    if (!request.trim()) return

    setIsSubmitting(true)
    try {
      await submitRequest({ description: request })
      toast.success("Feature request submitted!", {
        description: "Thank you for helping us improve Overload!",
      })
      setRequest("")
    } catch (error) {
      toast.error("Failed to submit request")
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVote = async (id: Id<"featureRequests">) => {
    try {
      await upvote({ requestId: id })
    } catch (error) {
      toast.error("Please sign in to vote")
      console.error(error)
    }
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="px-4 py-4 flex items-center justify-between max-w-7xl mx-auto">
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
      </header>

      <div className="px-4 py-6 space-y-6 max-w-7xl mx-auto">
        {/* Submit Form */}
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
            <Button 
              onClick={handleSubmit} 
              disabled={!request.trim() || isSubmitting} 
              className="gradient-accent text-white"
            >
              <Send className="w-4 h-4 mr-2" />
              {isSubmitting ? "Submitting..." : "Submit Request"}
            </Button>
          </div>
        </Card>

        {/* Community Requests */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Community Requests</h2>
            <span className="text-sm text-muted-foreground">
              {isLoading ? "" : `${sortedRequests.length} requests`}
            </span>
          </div>

          {isLoading ? (
            // Skeleton loading
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-4">
                  <div className="animate-pulse flex items-start gap-3">
                    <div className="w-12 h-16 bg-muted rounded" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-4 bg-muted rounded w-1/2" />
                      <div className="h-3 bg-muted rounded w-1/4" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : sortedRequests.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
                <Lightbulb className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No feature requests yet</h3>
              <p className="text-sm text-muted-foreground">Be the first to submit a feature idea!</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {sortedRequests.map((req) => (
                  <motion.div 
                    key={req._id}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    layout
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  >
                    <Card className="p-4 hover:shadow-md transition-all">
                      <div className="flex items-start gap-3">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleVote(req._id)}
                          className="flex-col h-auto py-2 px-3 gap-1 hover:bg-accent/10 hover:border-accent"
                        >
                          <ThumbsUp className="w-4 h-4 text-accent" />
                          <span className="text-xs font-semibold">{req.upvotes}</span>
                        </Button>
                        <div className="flex-1">
                          <h3 className="font-medium mb-1 text-pretty leading-relaxed">{req.description}</h3>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(req.submittedAt), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
