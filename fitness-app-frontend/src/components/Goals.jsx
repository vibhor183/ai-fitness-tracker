import { useEffect, useMemo, useState } from "react";
import { Target, Save } from "lucide-react";

const STORAGE_KEY = "fitnessGoals";

const defaultGoals = {
  weeklyMinutes: 150,
  weeklyCalories: 2000,
  weeklySessions: 3,
};

const toInt = (v) => {
  const n = Number.parseInt(String(v), 10);
  return Number.isFinite(n) ? n : 0;
};

const Goals = () => {
  const [draft, setDraft] = useState(defaultGoals);
  const [savedAt, setSavedAt] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") setDraft({ ...defaultGoals, ...parsed });
    } catch {
      // ignore invalid local storage
    }
  }, []);

  const canSave = useMemo(() => {
    return draft.weeklyMinutes > 0 || draft.weeklyCalories > 0 || draft.weeklySessions > 0;
  }, [draft.weeklyMinutes, draft.weeklyCalories, draft.weeklySessions]);

  const save = () => {
    const normalized = {
      weeklyMinutes: Math.max(0, toInt(draft.weeklyMinutes)),
      weeklyCalories: Math.max(0, toInt(draft.weeklyCalories)),
      weeklySessions: Math.max(0, toInt(draft.weeklySessions)),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    setDraft(normalized);
    setSavedAt(new Date());
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-black text-gray-900 mb-2 flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-[#ff6900] text-white shadow-lg shadow-orange-200">
            <Target className="w-5 h-5" />
          </span>
          Goals
        </h1>
        <p className="text-gray-500 font-medium text-lg">
          Set weekly targets to power your AI fitness tracking dashboard (stored locally in this browser).
        </p>
      </header>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <label className="space-y-2">
            <div className="text-sm font-black text-gray-700">Weekly minutes</div>
            <input
              id="goalWeeklyMinutes"
              name="goalWeeklyMinutes"
              type="number"
              min="0"
              className="w-full px-4 py-3 rounded-2xl bg-gray-50 focus:ring-2 focus:ring-[#ff6900] outline-none"
              value={draft.weeklyMinutes}
              onChange={(e) => setDraft((d) => ({ ...d, weeklyMinutes: e.target.value }))}
            />
            <div className="text-xs text-gray-400 font-medium">WHO baseline: 150 minutes/week</div>
          </label>

          <label className="space-y-2">
            <div className="text-sm font-black text-gray-700">Weekly calories</div>
            <input
              id="goalWeeklyCalories"
              name="goalWeeklyCalories"
              type="number"
              min="0"
              className="w-full px-4 py-3 rounded-2xl bg-gray-50 focus:ring-2 focus:ring-[#ff6900] outline-none"
              value={draft.weeklyCalories}
              onChange={(e) => setDraft((d) => ({ ...d, weeklyCalories: e.target.value }))}
            />
            <div className="text-xs text-gray-400 font-medium">Use this to track your energy burn target</div>
          </label>

          <label className="space-y-2">
            <div className="text-sm font-black text-gray-700">Weekly sessions</div>
            <input
              id="goalWeeklySessions"
              name="goalWeeklySessions"
              type="number"
              min="0"
              className="w-full px-4 py-3 rounded-2xl bg-gray-50 focus:ring-2 focus:ring-[#ff6900] outline-none"
              value={draft.weeklySessions}
              onChange={(e) => setDraft((d) => ({ ...d, weeklySessions: e.target.value }))}
            />
            <div className="text-xs text-gray-400 font-medium">Example: 3–5 sessions/week</div>
          </label>
        </div>

        <div className="mt-7 flex flex-col md:flex-row md:items-center gap-3 justify-between">
          <button
            type="button"
            disabled={!canSave}
            onClick={save}
            className="inline-flex items-center justify-center gap-2 bg-[#ff6900] text-white px-6 py-3 rounded-2xl text-sm font-black shadow-lg shadow-orange-200 hover:bg-[#e65c00] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            Save goals
          </button>
          <div className="text-xs text-gray-400 font-medium">
            {savedAt ? `Saved ${savedAt.toLocaleString()}` : "Not saved yet"}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Goals;

