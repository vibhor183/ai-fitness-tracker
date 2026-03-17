import { useEffect, useMemo, useState } from "react";
import { BarChart3, Flame, Clock, Activity as ActivityIcon } from "lucide-react";
import { getActivities } from "../services/api";

const GOALS_KEY = "fitnessGoals";

const clamp01 = (n) => Math.max(0, Math.min(1, n));

const getGoals = () => {
  try {
    const raw = localStorage.getItem(GOALS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
};

const Progress = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getActivities();
        if (!cancelled) setActivities(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        if (!cancelled) setError(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  const summary = useMemo(() => {
    const now = Date.now();
    const since = now - 7 * 24 * 60 * 60 * 1000;
    const last7 = activities.filter((a) => {
      const t = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
      return t >= since && t <= now;
    });
    const minutes = last7.reduce((sum, a) => sum + (a?.duration || 0), 0);
    const calories = last7.reduce((sum, a) => sum + (a?.caloriesBurned || 0), 0);
    const sessions = last7.length;
    return { last7, minutes, calories, sessions };
  }, [activities]);

  const goals = useMemo(() => getGoals(), []);

  const tiles = useMemo(() => {
    const g = goals || { weeklyMinutes: 0, weeklyCalories: 0, weeklySessions: 0 };

    const items = [
      {
        title: "Minutes (7d)",
        value: `${summary.minutes} min`,
        icon: <Clock className="w-5 h-5 text-blue-600" />,
        accent: "bg-blue-50",
        pct: g.weeklyMinutes ? clamp01(summary.minutes / g.weeklyMinutes) : null,
        goalLabel: g.weeklyMinutes ? `${g.weeklyMinutes} min goal` : "Set a goal in Goals",
      },
      {
        title: "Calories (7d)",
        value: `${summary.calories} kcal`,
        icon: <Flame className="w-5 h-5 text-orange-600" />,
        accent: "bg-orange-50",
        pct: g.weeklyCalories ? clamp01(summary.calories / g.weeklyCalories) : null,
        goalLabel: g.weeklyCalories ? `${g.weeklyCalories} kcal goal` : "Set a goal in Goals",
      },
      {
        title: "Sessions (7d)",
        value: `${summary.sessions}`,
        icon: <ActivityIcon className="w-5 h-5 text-green-600" />,
        accent: "bg-green-50",
        pct: g.weeklySessions ? clamp01(summary.sessions / g.weeklySessions) : null,
        goalLabel: g.weeklySessions ? `${g.weeklySessions} sessions goal` : "Set a goal in Goals",
      },
    ];

    return items;
  }, [goals, summary.minutes, summary.calories, summary.sessions]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-black text-gray-900 mb-2 flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-[#ff6900] text-white shadow-lg shadow-orange-200">
            <BarChart3 className="w-5 h-5" />
          </span>
          Progress
        </h1>
        <p className="text-gray-500 font-medium text-lg">
          Last 7 days vs your weekly goals.
        </p>
      </header>

      {loading ? (
        <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-sm">
          <div className="animate-pulse space-y-4">
            <div className="h-5 w-48 bg-gray-100 rounded" />
            <div className="h-4 w-full bg-gray-100 rounded" />
            <div className="h-4 w-5/6 bg-gray-100 rounded" />
          </div>
        </div>
      ) : error ? (
        <div className="bg-red-50 rounded-3xl p-10 border border-red-100">
          <h3 className="text-xl font-black text-red-800 mb-2">Couldn’t load activities</h3>
          <p className="text-red-700 text-sm">Please make sure the gateway is running and you’re logged in.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {tiles.map((t) => (
            <div key={t.title} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className={`${t.accent} p-5 flex items-center justify-between`}>
                <div className="p-2 bg-white rounded-2xl shadow-sm">{t.icon}</div>
                <div className="text-right">
                  <div className="text-sm font-black text-gray-700">{t.title}</div>
                  <div className="text-2xl font-black text-gray-900">{t.value}</div>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                  {t.goalLabel}
                </div>
                {t.pct == null ? (
                  <div className="text-sm text-gray-500 font-medium">
                    Set goals to see progress bars.
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-3 bg-[#ff6900] rounded-full"
                        style={{ width: `${Math.round(t.pct * 100)}%` }}
                      />
                    </div>
                    <div className="text-sm font-black text-gray-700">
                      {Math.round(t.pct * 100)}%
                      <span className="text-gray-400 font-medium"> completed</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error ? (
        <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100">
          <div className="text-sm font-black text-gray-700 mb-2">AI coach nudge</div>
          <div className="text-gray-600 font-medium">
            Based on your last 7 days, you’ve logged{" "}
            <span className="font-black text-gray-900">{summary.sessions}</span> sessions and{" "}
            <span className="font-black text-gray-900">{summary.minutes}</span> minutes. Open any activity to see
            detailed AI recommendations.
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default Progress;

