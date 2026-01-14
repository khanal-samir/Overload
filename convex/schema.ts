import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  }).index('by_clerk_id', ['clerkId']),

  workouts: defineTable({
    userId: v.id('users'),
    name: v.string(),
    type: v.union(
      v.literal('push'),
      v.literal('pull'),
      v.literal('legs'),
      v.literal('custom')
    ),
    date: v.number(),
    duration: v.optional(v.number()),
    notes: v.optional(v.string()),
  })
    .index('by_user', ['userId'])
    .index('by_user_and_date', ['userId', 'date']),

  exercises: defineTable({
    workoutId: v.id('workouts'),
    name: v.string(),
    order: v.number(),
  }).index('by_workout', ['workoutId']),

  sets: defineTable({
    exerciseId: v.id('exercises'),
    setNumber: v.number(),
    weight: v.number(),
    reps: v.number(),
    completed: v.boolean(),
  }).index('by_exercise', ['exerciseId']),

  featureRequests: defineTable({
    userId: v.optional(v.id('users')),
    description: v.string(),
    submittedAt: v.number(),
    upvotes: v.number(),
    upvotedBy: v.array(v.id('users')),
  })
    .index('by_submitted_at', ['submittedAt'])
    .index('by_upvotes', ['upvotes']),
});
