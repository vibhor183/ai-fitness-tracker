import { useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "react-oauth2-code-pkce";
import { Link } from "react-router";
import { getUserRecommendations } from "../services/api";
import { Sparkles, ArrowRight, Calendar, Dumbbell } from "lucide-react";

const AiInsights = () => {
  const { tokenData } = useContext(AuthContext);
  const userId = tokenData?.sub;

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const sorted = useMemo(() => {
    const copy = [...items];
    copy.sort((a, b) => {
      const ad = a?.createdAt ? new Date(a.createdAt) : new Date(0);
      const bd = b?.createdAt ? new Date(b.createdAt) : new Date(0);
      return bd - ad;
    });
    return copy;
  }, [items]);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!userId) {
          setItems([]);
          return;
        }
        const res = await getUserRecommendations(userId);
        if (!cancelled) setItems(Array.isArray(res.data) ? res.data : []);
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
  }, [userId]);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2 flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-[#ff6900] text-white shadow-lg shadow-orange-200">
              <Sparkles className="w-5 h-5" />
            </span>
            AI Insights
          </h1>
          <p className="text-gray-500 font-medium text-lg">
            Your recommendation history, generated per activity.
          </p>
        </div>
        <Link
          to="/activities"
          className="inline-flex items-center gap-2 text-sm font-black text-[#ff6900] hover:text-[#e65c00] transition-colors"
        >
          Back to activities <ArrowRight className="w-4 h-4" />
        </Link>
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
          <h3 className="text-xl font-black text-red-800 mb-2">Couldn’t load insights</h3>
          <p className="text-red-700 text-sm">
            Please make sure the gateway and AI service are running and you’re logged in.
          </p>
        </div>
      ) : sorted.length === 0 ? (
        <div className="bg-gray-50 rounded-3xl p-12 text-center border-2 border-dashed border-gray-200">
          <div className="text-4xl mb-4">🧠</div>
          <h3 className="text-xl font-bold text-gray-600 mb-2">No insights yet</h3>
          <p className="text-gray-400">
            Log an activity and open it to trigger AI analysis. Your history will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {sorted.map((rec) => (
            <div
              key={rec.id || `${rec.activityId}-${rec.createdAt}`}
              className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-lg transition-shadow overflow-hidden"
            >
              <div className="h-1.5 bg-[#ff6900]" />
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-gray-900 font-black text-lg">
                      <Dumbbell className="w-5 h-5 text-[#ff6900]" />
                      <span>{rec.activityType || "Activity"}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {rec.createdAt ? new Date(rec.createdAt).toLocaleString() : "—"}
                      </span>
                    </div>
                  </div>
                  {rec.activityId ? (
                    <Link
                      to={`/activities/${rec.activityId}`}
                      className="shrink-0 inline-flex items-center gap-2 bg-orange-50 text-[#ff6900] px-4 py-2 rounded-2xl text-xs font-black hover:bg-orange-100 transition-colors"
                    >
                      View <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : null}
                </div>

                <div className="bg-gray-50 p-4 rounded-2xl text-gray-700 leading-relaxed whitespace-pre-line border-l-4 border-[#ff6900]">
                  {rec.recommendation || "No recommendation text available."}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-blue-50">
                    <div className="text-xs font-black text-blue-800 uppercase tracking-widest mb-2">
                      Improvements
                    </div>
                    <div className="text-sm text-blue-700">
                      {Array.isArray(rec.improvements) && rec.improvements.length > 0
                        ? rec.improvements[0]
                        : "—"}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-green-50">
                    <div className="text-xs font-black text-green-800 uppercase tracking-widest mb-2">
                      Next plan
                    </div>
                    <div className="text-sm text-green-700">
                      {Array.isArray(rec.suggestions) && rec.suggestions.length > 0
                        ? rec.suggestions[0]
                        : "—"}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-red-50">
                    <div className="text-xs font-black text-red-800 uppercase tracking-widest mb-2">
                      Safety
                    </div>
                    <div className="text-sm text-red-700">
                      {Array.isArray(rec.safety) && rec.safety.length > 0 ? rec.safety[0] : "—"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AiInsights;

