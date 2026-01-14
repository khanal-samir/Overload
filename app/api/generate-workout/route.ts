import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);


const workoutSchema = {
  type: SchemaType.OBJECT,
  properties: {
    workouts: {
      type: SchemaType.ARRAY,
      description: "Array of workout plans. Generate multiple workouts if user requests a multi-day split or program.",
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: {
            type: SchemaType.STRING,
            description: "Descriptive workout name (e.g., 'Push Day A - Chest Focus', 'Pull Day - Back & Biceps')",
          },
          type: {
            type: SchemaType.STRING,
            format: "enum",
            enum: ["push", "pull", "legs", "custom"],
            description: "Workout type: push (chest/shoulders/triceps), pull (back/biceps), legs (lower body), custom (mixed/other)",
          },
          day: {
            type: SchemaType.INTEGER,
            description: "Day number in the program (1, 2, 3, etc.)",
          },
          exercises: {
            type: SchemaType.ARRAY,
            items: {
              type: SchemaType.OBJECT,
              properties: {
                name: {
                  type: SchemaType.STRING,
                  description: "Exercise name",
                },
                sets: {
                  type: SchemaType.ARRAY,
                  items: {
                    type: SchemaType.OBJECT,
                    properties: {
                      weight: {
                        type: SchemaType.INTEGER,
                        description: "Suggested weight in kg (0 if user should choose)",
                      },
                      reps: {
                        type: SchemaType.INTEGER,
                        description: "Target rep count",
                      },
                    },
                    required: ["weight", "reps"],
                  },
                },
              },
              required: ["name", "sets"],
            },
          },
          notes: {
            type: SchemaType.STRING,
            description: "Tips, rest times, or important notes for this workout",
          },
        },
        required: ["name", "type", "day", "exercises"],
      },
    },
    programNotes: {
      type: SchemaType.STRING,
      description: "Overall program notes, weekly schedule suggestions, progression tips",
    },
  },
  required: ["workouts"],
};

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt } = await req.json();

    const model = genAI.getGenerativeModel({ 
    model: "gemini-2.5-flash-lite"
,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: workoutSchema  as any,
      },
    });

  const systemPrompt = `
Generate a workout plan based on the user request.
If multiple days are implied, generate all days.
Use weight = 0.
Return JSON only.
User request: ${prompt}
`;
    const result = await model.generateContent(systemPrompt);
    const response = result.response;
    const text = response.text();

    const workoutPlan = JSON.parse(text);    
    return NextResponse.json(workoutPlan);
  } catch (error) {
    console.error('Workout generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate workout' },
      { status: 500 }
    );
  }
}
