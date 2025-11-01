'use client';

import React, { useEffect, useRef, useState } from 'react';
import { format, startOfDay } from 'date-fns';

export default function HabitCard({ habit, onToggle }) {
  // local state for small pulse animation when toggled
  const [pulse, setPulse] = useState(false);
  const ref = useRef();

  // compute progress: last 7 days completions
  const days = 7;
  const today = startOfDay(new Date());
  const lastDays = Array.from({ length: days }).map((_, i) => {
    const d = new Date();
    d.setDate(today.getDate() - (days - 1 - i));
    return d;
  });

  const completionSet = new Set((habit.completions || []).map(c => startOfDay(new Date(c.date)).toISOString().slice(0,10)));
  const completedCount = lastDays.reduce((acc, d) => {
    const key = d.toISOString().slice(0,10);
    return acc + (completionSet.has(key) ? 1 : 0);
  }, 0);

  const completionRate = Math.round((completedCount / days) * 100);

  useEffect(() => {
    if (pulse) {
      const t = setTimeout(() => setPulse(false), 700);
      return () => clearTimeout(t);
    }
  }, [pulse]);

  // small confetti effect (DOM squares) — no lib
  function spawnConfetti(el) {
    if (!el) return;
    const root = el;
    for (let i = 0; i < 10; i++) {
      const span = document.createElement('span');
      span.style.position = 'absolute';
      span.style.left = `${Math.random() * 80 + 10}%`;
      span.style.top = '10%';
      span.style.width = `${Math.random() * 8 + 6}px`;
      span.style.height = span.style.width;
      span.style.background = ['#F97316', '#60A5FA', '#A78BFA', '#34D399'][Math.floor(Math.random()*4)];
      span.style.borderRadius = '2px';
      span.style.opacity = '0.95';
      span.style.transform = `translateY(0) rotate(${Math.random()*360}deg)`;
      span.style.transition = 'transform 900ms cubic-bezier(.2,.9,.2,1), opacity 900ms';
      root.appendChild(span);
      requestAnimationFrame(() => {
        span.style.transform = `translateY(${200 + Math.random()*120}px) rotate(${Math.random()*720}deg)`;
        span.style.opacity = '0';
      });
      setTimeout(() => span.remove(), 1000);
    }
  }

  function handleToggle() {
    setPulse(true);
    spawnConfetti(ref.current);
    onToggle();
  }

  return (
    <div ref={ref} className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-white/5 to-white/2 border border-slate-700 shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h4 className="text-lg font-semibold leading-tight">{habit.name}</h4>
            <span className="text-xs text-slate-400 px-2 py-0.5 rounded-full bg-slate-800/40">{habit.frequency}</span>
          </div>
          <p className="text-xs text-slate-400 mt-2">{(habit.description) ? habit.description : ''}</p>

          <div className="mt-3">
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${completionRate}%`, background: 'linear-gradient(90deg,#34D399,#60A5FA)' }}
              />
            </div>
            <div className="mt-2 text-xs text-slate-400">{completedCount}/{days} this week • {completionRate}%</div>

            <div className="flex items-center gap-1 mt-3">
              {lastDays.map(d => {
                const key = d.toISOString().slice(0,10);
                const done = completionSet.has(key);
                return (
                  <div key={key} title={format(d, 'EEE d MMM')} className={`w-6 h-6 rounded-sm border ${done ? 'bg-gradient-to-br from-emerald-400 to-emerald-500 border-transparent shadow' : 'bg-transparent border-slate-700'}`}></div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            onClick={handleToggle}
            className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transform transition-transform ${pulse ? 'scale-110' : 'scale-100'}`}
            style={{ background: 'linear-gradient(180deg,#10B981,#06B6D4)', color: '#012' }}
            aria-label="toggle"
          >
            ✓
          </button>

          <div className="text-xs text-slate-400">{(habit.completions||[]).length} done</div>
        </div>
      </div>
    </div>
  );
}
