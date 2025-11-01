import dbConnect from '@/lib/mongoose';
import Habit from '@/models/Habit';

export async function POST(req) {
  await dbConnect();
  const body = await req.json();
  const { name, frequency = 'daily' } = body;
  const habit = await Habit.create({ name, frequency });
  return Response.json(habit, { status: 201 });
}

export async function GET() {
  await dbConnect();
  const habits = await Habit.find().sort({ createdAt: -1 });
  return Response.json(habits);
}
