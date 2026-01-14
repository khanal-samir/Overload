import { v } from 'convex/values';
import { mutation, query } from './_generated/server';
import { Doc, Id } from './_generated/dataModel';

// Type definitions for workout with exercises and sets
type SetWithId = Doc<'sets'>;
type ExerciseWithSets = Doc<'exercises'> & { sets: SetWithId[] };
type WorkoutWithExercises = Doc<'workouts'> & { exercises: ExerciseWithSets[] };

// Get all workouts for current user
export const getUserWorkouts = query({
  args: {},
  handler: async (ctx): Promise<WorkoutWithExercises[]> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
      .unique();

    if (!user) return [];

    const workouts = await ctx.db
      .query('workouts')
      .withIndex('by_user', (q) => q.eq('userId', user._id))
      .order('desc')
      .collect();

    // Fetch exercises and sets for each workout
    const workoutsWithExercises: WorkoutWithExercises[] = await Promise.all(
      workouts.map(async (workout): Promise<WorkoutWithExercises> => {
        const exercises = await ctx.db
          .query('exercises')
          .withIndex('by_workout', (q) => q.eq('workoutId', workout._id))
          .order('asc')
          .collect();

        const exercisesWithSets: ExerciseWithSets[] = await Promise.all(
          exercises.map(async (exercise): Promise<ExerciseWithSets> => {
            const sets = await ctx.db
              .query('sets')
              .withIndex('by_exercise', (q) => q.eq('exerciseId', exercise._id))
              .collect();
            return { ...exercise, sets };
          })
        );

        return { ...workout, exercises: exercisesWithSets };
      })
    );

    return workoutsWithExercises;
  },
});

// Get single workout by ID
export const getWorkoutById = query({
  args: { workoutId: v.id('workouts') },
  handler: async (ctx, args): Promise<WorkoutWithExercises | null> => {
    const workout = await ctx.db.get(args.workoutId);
    if (!workout) return null;

    const exercises = await ctx.db
      .query('exercises')
      .withIndex('by_workout', (q) => q.eq('workoutId', args.workoutId))
      .order('asc')
      .collect();

    const exercisesWithSets: ExerciseWithSets[] = await Promise.all(
      exercises.map(async (exercise): Promise<ExerciseWithSets> => {
        const sets = await ctx.db
          .query('sets')
          .withIndex('by_exercise', (q) => q.eq('exerciseId', exercise._id))
          .collect();
        return { ...exercise, sets };
      })
    );

    return { ...workout, exercises: exercisesWithSets };
  },
});

// Create a new workout
export const createWorkout = mutation({
  args: {
    name: v.string(),
    type: v.union(
      v.literal('push'),
      v.literal('pull'),
      v.literal('legs'),
      v.literal('custom')
    ),
    date: v.optional(v.number()),
    duration: v.optional(v.number()),
    notes: v.optional(v.string()),
    exercises: v.array(
      v.object({
        name: v.string(),
        sets: v.array(
          v.object({
            weight: v.number(),
            reps: v.number(),
            completed: v.optional(v.boolean()),
          })
        ),
      })
    ),
  },
  handler: async (ctx, args): Promise<Id<'workouts'>> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Not authenticated');

    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
      .unique();

    if (!user) throw new Error('User not found');

    const workoutId = await ctx.db.insert('workouts', {
      userId: user._id,
      name: args.name,
      type: args.type,
      date: args.date ?? Date.now(),
      duration: args.duration,
      notes: args.notes,
    });

    // Create exercises and sets
    for (let i = 0; i < args.exercises.length; i++) {
      const exercise = args.exercises[i];
      const exerciseId = await ctx.db.insert('exercises', {
        workoutId,
        name: exercise.name,
        order: i,
      });

      for (let j = 0; j < exercise.sets.length; j++) {
        const set = exercise.sets[j];
        await ctx.db.insert('sets', {
          exerciseId,
          setNumber: j + 1,
          weight: set.weight,
          reps: set.reps,
          completed: set.completed ?? false,
        });
      }
    }

    return workoutId;
  },
});

// Delete workout with cascade
export const deleteWorkout = mutation({
  args: { workoutId: v.id('workouts') },
  handler: async (ctx, args): Promise<void> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Not authenticated');

    // Delete all sets for all exercises
    const exercises = await ctx.db
      .query('exercises')
      .withIndex('by_workout', (q) => q.eq('workoutId', args.workoutId))
      .collect();

    for (const exercise of exercises) {
      const sets = await ctx.db
        .query('sets')
        .withIndex('by_exercise', (q) => q.eq('exerciseId', exercise._id))
        .collect();

      for (const set of sets) {
        await ctx.db.delete(set._id);
      }

      await ctx.db.delete(exercise._id);
    }

    await ctx.db.delete(args.workoutId);
  },
});

// Update an existing workout
export const updateWorkout = mutation({
  args: {
    workoutId: v.id('workouts'),
    name: v.string(),
    type: v.union(
      v.literal('push'),
      v.literal('pull'),
      v.literal('legs'),
      v.literal('custom')
    ),
    duration: v.optional(v.number()),
    notes: v.optional(v.string()),
    exercises: v.array(
      v.object({
        name: v.string(),
        sets: v.array(
          v.object({
            weight: v.number(),
            reps: v.number(),
            completed: v.optional(v.boolean()),
          })
        ),
      })
    ),
  },
  handler: async (ctx, args): Promise<void> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Not authenticated');

    const workout = await ctx.db.get(args.workoutId);
    if (!workout) throw new Error('Workout not found');

    // Update workout details
    await ctx.db.patch(args.workoutId, {
      name: args.name,
      type: args.type,
      duration: args.duration,
      notes: args.notes,
    });

    // Delete existing exercises and sets
    const existingExercises = await ctx.db
      .query('exercises')
      .withIndex('by_workout', (q) => q.eq('workoutId', args.workoutId))
      .collect();

    for (const exercise of existingExercises) {
      const sets = await ctx.db
        .query('sets')
        .withIndex('by_exercise', (q) => q.eq('exerciseId', exercise._id))
        .collect();

      for (const set of sets) {
        await ctx.db.delete(set._id);
      }
      await ctx.db.delete(exercise._id);
    }

    // Create new exercises and sets
    for (let i = 0; i < args.exercises.length; i++) {
      const exercise = args.exercises[i];
      const exerciseId = await ctx.db.insert('exercises', {
        workoutId: args.workoutId,
        name: exercise.name,
        order: i,
      });

      for (let j = 0; j < exercise.sets.length; j++) {
        const set = exercise.sets[j];
        await ctx.db.insert('sets', {
          exerciseId,
          setNumber: j + 1,
          weight: set.weight,
          reps: set.reps,
          completed: set.completed ?? false,
        });
      }
    }
  },
});

// Get workout statistics
export const getWorkoutStats = query({
  args: {},
  handler: async (ctx): Promise<{ totalWorkouts: number; streak: number; prsHit: number }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return { totalWorkouts: 0, streak: 0, prsHit: 0 };

    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
      .unique();

    if (!user) return { totalWorkouts: 0, streak: 0, prsHit: 0 };

    const workouts = await ctx.db
      .query('workouts')
      .withIndex('by_user', (q) => q.eq('userId', user._id))
      .collect();

    // Calculate streak (simplified - count consecutive days)
    const sortedDates = workouts
      .map((w) => new Date(w.date).toDateString())
      .filter((v, i, a) => a.indexOf(v) === i)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let streak = 0;
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    
    if (sortedDates[0] === today || sortedDates[0] === yesterday) {
      streak = 1;
      for (let i = 1; i < sortedDates.length; i++) {
        const prevDate = new Date(sortedDates[i - 1]);
        const currDate = new Date(sortedDates[i]);
        const diff = (prevDate.getTime() - currDate.getTime()) / 86400000;
        if (diff === 1) {
          streak++;
        } else {
          break;
        }
      }
    }

    return {
      totalWorkouts: workouts.length,
      streak,
      prsHit: 0, // Placeholder - would need PR tracking logic
    };
  },
});
