import dbConnect from '@/lib/mongoose';
import Habit from '@/models/Habit';

export async function GET() {
  await dbConnect();

  // ✅ await the promise before returning
  const habits = await Habit.find().sort({ createdAt: -1 }).lean();

  return Response.json(habits, { status: 200 });
}

export async function POST(req) {
  await dbConnect();
  const body = await req.json();
  const { name, frequency = 'daily' } = body;

  if (!name)
    return Response.json({ error: 'Name required' }, { status: 400 });

  // ✅ await creation too
  const habit = await Habit.create({ name, frequency });

  return Response.json(habit, { status: 201 });
}
