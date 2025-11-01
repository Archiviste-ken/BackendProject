import dbConnect from '@/lib/mongoose';
import Habit from '@/models/Habit';
import { startOfDay } from 'date-fns';

export async function POST(req: Request) {
  await dbConnect();
  try {
    const body = await req.json();
    const { id, date } = body;
    if (!id) return new Response(JSON.stringify({ error: 'id required' }), { status: 400 });

    const d = startOfDay(new Date(date || new Date().toISOString()));
    const habit = await Habit.findById(id);
    if (!habit) return new Response(JSON.stringify({ error: 'not found' }), { status: 404 });

    const idx = habit.completions.findIndex(
      (c) => startOfDay(new Date(c.date)).getTime() === d.getTime()
    );

    if (idx > -1) habit.completions.splice(idx, 1);
    else habit.completions.push({ date: d, completed: true });

    await habit.save();
    return new Response(JSON.stringify(habit), { status: 200 });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || String(err) }), { status: 500 });
  }
}
