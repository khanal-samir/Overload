'use client';

import { useState } from 'react';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Dumbbell, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { BottomNav } from '@/components/bottom-nav';

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  weight?: string;
}

interface WorkoutTemplate {
  id: string;
  name: string;
  type: 'push' | 'pull' | 'legs' | 'custom';
  description: string;
  exercises: Exercise[];
  notes?: string;
}

const templates: WorkoutTemplate[] = [
  {
    id: 'push',
    name: 'Push Day',
    type: 'push',
    description: 'Chest, shoulders, and triceps focused workout',
    exercises: [
      { name: 'Bench Press', sets: 4, reps: '8-10' },
      { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12' },
      { name: 'Overhead Press', sets: 3, reps: '8-10' },
      { name: 'Lateral Raises', sets: 3, reps: '12-15' },
      { name: 'Tricep Dips', sets: 3, reps: '10-12' },
      { name: 'Tricep Pushdowns', sets: 3, reps: '12-15' },
    ],
    notes: 'Focus on progressive overload. Rest 2-3 minutes between compound movements.',
  },
  {
    id: 'pull',
    name: 'Pull Day',
    type: 'pull',
    description: 'Back and biceps focused workout',
    exercises: [
      { name: 'Deadlift', sets: 4, reps: '5-8' },
      { name: 'Pull-ups', sets: 3, reps: '8-12' },
      { name: 'Barbell Rows', sets: 4, reps: '8-10' },
      { name: 'Face Pulls', sets: 3, reps: '15-20' },
      { name: 'Barbell Curls', sets: 3, reps: '10-12' },
      { name: 'Hammer Curls', sets: 3, reps: '12-15' },
    ],
    notes: 'Maintain proper form on deadlifts. Engage lats on all pulling movements.',
  },
  {
    id: 'legs',
    name: 'Leg Day',
    type: 'legs',
    description: 'Comprehensive lower body workout',
    exercises: [
      { name: 'Squats', sets: 4, reps: '8-10' },
      { name: 'Romanian Deadlifts', sets: 3, reps: '10-12' },
      { name: 'Leg Press', sets: 3, reps: '12-15' },
      { name: 'Leg Curls', sets: 3, reps: '12-15' },
      { name: 'Calf Raises', sets: 4, reps: '15-20' },
      { name: 'Lunges', sets: 3, reps: '10-12 per leg' },
    ],
    notes: 'Squat to at least parallel. Focus on mind-muscle connection.',
  },
  {
    id: 'fullbody',
    name: 'Full Body Custom',
    type: 'custom',
    description: 'Balanced full body workout for efficiency',
    exercises: [
      { name: 'Squats', sets: 4, reps: '8-10' },
      { name: 'Bench Press', sets: 4, reps: '8-10' },
      { name: 'Barbell Rows', sets: 3, reps: '10-12' },
      { name: 'Overhead Press', sets: 3, reps: '8-10' },
      { name: 'Pull-ups', sets: 3, reps: 'Max reps' },
      { name: 'Plank', sets: 3, reps: '60 seconds' },
    ],
    notes: 'Great for 3x per week training. Hit all major muscle groups.',
  },
];

export default function TemplatesPage() {
  const router = useRouter();
  const createWorkout = useMutation(api.workouts.createWorkout);
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());

  const handleSaveTemplate = async (template: WorkoutTemplate) => {
    setSavingIds((prev) => new Set(prev).add(template.id));

    try {
      // Transform exercises to match the database schema
      const exercises = template.exercises.map((exercise) => ({
        name: exercise.name,
        sets: Array(exercise.sets).fill({
          reps: parseInt(exercise.reps.split('-')[0]) || 10,
          weight: 0,
        }),
      }));

      await createWorkout({
        name: template.name,
        type: template.type,
        exercises,
        notes: template.notes,
      });

      toast.success(`${template.name} saved to your workouts!`, {
        description: 'You can now track this workout from the Workouts page.',
      });

      // Wait a moment then navigate to workouts page
      setTimeout(() => {
        router.push('/workouts');
      }, 1000);
    } catch (error) {
      console.error('Failed to save template:', error);
      toast.error('Failed to save workout', {
        description: 'Please try again.',
      });
    } finally {
      setSavingIds((prev) => {
        const next = new Set(prev);
        next.delete(template.id);
        return next;
      });
    }
  };

  return (
    <div className="min-h-screen pb-20 px-4 pt-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <h1 className="text-3xl font-bold">Workout Templates</h1>
          </div>
          <p className="text-muted-foreground">
            Choose from pre-built workout templates to get started quickly
          </p>
        </div>

        {/* Templates Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {templates.map((template) => (
            <Card key={template.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Dumbbell className="w-5 h-5 text-primary" />
                    <CardTitle>{template.name}</CardTitle>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
                    {template.type}
                  </span>
                </div>
                <CardDescription>{template.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Exercise List */}
                <div className="space-y-2">
                  {template.exercises.map((exercise, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-sm py-1.5 px-3 rounded-lg bg-muted/50"
                    >
                      <span className="font-medium">{exercise.name}</span>
                      <span className="text-muted-foreground">
                        {exercise.sets} × {exercise.reps}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Notes */}
                {template.notes && (
                  <p className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
                    {template.notes}
                  </p>
                )}

                {/* Save Button */}
                <Button
                  onClick={() => handleSaveTemplate(template)}
                  disabled={savingIds.has(template.id)}
                  className="w-full"
                >
                  {savingIds.has(template.id) ? (
                    <>Saving...</>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Save to My Workouts
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
