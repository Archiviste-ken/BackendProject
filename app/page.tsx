'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import HabitCard from '@/components/HabitCard';

type Habit = {
  _id: string;
  name: string;
  frequency?: string;
  description?: string;
  completions?: { date: string; completed?: boolean }[];
};

export default function Page() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [name, setName] = useState('');
  const [freq, setFreq] = useState('daily');
  const [aiMsg, setAiMsg] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    // fetch habits on mount
    fetchHabits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchHabits() {
    try {
      const res = await axios.get<Habit[]>('/api/habits');
      setHabits(res.data || []);
    } catch (err) {
      console.error('fetchHabits error', err);
    }
  }

  async function addHabit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    try {
      const res = await axios.post<Habit>('/api/habits', {
        name: name.trim(),
        frequency: freq,
      });
      setHabits(prev => [res.data, ...prev]);
      setName('');
    } catch (err) {
      console.error('addHabit error', err);
      alert('Failed to add habit');
    } finally {
      setAdding(false);
    }
  }

  // optimistic toggle + server sync
  async function toggleHabit(habitId: string) {
    // optimistic UI update
    setHabits(prev =>
      prev.map(h => {
        if (h._id !== habitId) return h;
        const last = (h.completions || []).slice(-1)[0];
        const todayIso = new Date().toISOString().slice(0, 10);
        const lastIso = last ? new Date(last.date).toISOString().slice(0, 10) : null;
        let newComps = [...(h.completions || [])];
        if (lastIso === todayIso) newComps = newComps.slice(0, -1);
        else newComps.push({ date: new Date().toISOString(), completed: true });
        return { ...h, completions: newComps };
      })
    );

    try {
      const res = await axios.post('/api/habits/toggle', { id: habitId, date: new Date().toISOString() });

      // merge authoritative server response if returned
      if (res.status === 200 && res.data?._id) {
        setHabits(prev => prev.map(h => (h._id === habitId ? res.data : h)));
      } else {
        // fallback: refetch
        await fetchHabits();
      }
    } catch (err) {
      console.error('toggle sync failed', err);
      // revert by refetching authoritative data
      await fetchHabits();
      alert('Failed to update habit on server.');
    }
  }

  async function askAI() {
    setLoadingAi(true);
    try {
      const ctx = habits.map(h => `${h.name} (${h.frequency || 'daily'})`).join(', ');
      const res = await axios.post('/api/ai', { prompt: `User habits: ${ctx}. Give 3 short suggestions.` });
      setAiMsg(res.data?.message || 'No suggestions.');
    } catch (err) {
      console.error('askAI error', err);
      setAiMsg('Failed to fetch AI suggestions.');
    } finally {
      setLoadingAi(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-indigo-900 via-slate-900 to-slate-800 text-slate-50 p-6">
      {/* Toast area (optional) */}
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">Habitu • habits made beautiful</h1>
            <p className="text-slate-300 mt-1">Tiny actions. Real momentum.</p>
          </div>

          <div>
            <button
              onClick={askAI}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-pink-500 to-indigo-500 shadow-sm hover:scale-105 transition-transform"
            >
              {loadingAi ? 'Thinking...' : 'AI Tips'}
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900/40 p-4 rounded-2xl backdrop-blur-sm border border-slate-700 shadow-lg">
              <form onSubmit={addHabit} className="flex gap-3 items-center">
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Add new habit (e.g. Journal 5 min)"
                  className="flex-1 bg-transparent border border-slate-700 rounded-xl px-4 py-3 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <select value={freq} onChange={e => setFreq(e.target.value)} className="bg-transparent border border-slate-700 rounded-xl px-3 py-2">
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
                <button type="submit" disabled={adding} className="px-4 py-2 rounded-xl bg-emerald-400 text-slate-900 font-semibold hover:scale-105 transition-transform">
                  {adding ? 'Adding...' : 'Add'}
                </button>
              </form>
            </div>

            <div className="grid gap-4">
              {habits.length === 0 && <div className="text-slate-400 p-8 bg-slate-900/30 rounded-xl text-center">No habits yet — add something small to begin.</div>}

              {habits.map(h => (
                <HabitCard key={h._id} habit={h} onToggle={() => toggleHabit(h._id)} />
              ))}
            </div>
          </div>

          <aside className="space-y-6">
            <div className="p-4 rounded-2xl bg-gradient-to-b from-slate-900/40 to-slate-900/20 border border-slate-700 shadow-inner">
              <h3 className="text-lg font-semibold">AI Suggestions</h3>
              <p className="text-slate-300 mt-2 text-sm">{aiMsg || 'Click "AI Tips" to get personalized suggestions based on your habits.'}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/30 border border-slate-700">
              <h4 className="text-sm text-slate-300 mb-2">Streak Tips</h4>
              <ul className="text-sm text-slate-400 space-y-2">
                <li>• Start tiny: make the habit take ≤5 minutes.</li>
                <li>• Stack it: attach the habit to an existing routine.</li>
                <li>• Visual cue: mark progress daily to keep momentum.</li>
              </ul>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
