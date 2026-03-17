import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { getActivityById, getActivityRecommendation } from "../services/api";

const ActivityDetail = () => {
  const { id } = useParams();
  const [activity, setActivity] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recStatus, setRecStatus] = useState({ state: "idle", attempts: 0, lastError: null });
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let pollTimer = null;

    const wait = (ms) =>
      new Promise((resolve) => {
        pollTimer = setTimeout(resolve, ms);
      });

    const fetchData = async () => {
      setLoading(true);
      setRecStatus({ state: "loading", attempts: 0, lastError: null });
      try {
        // Fetch Activity Base Details
        const activityRes = await getActivityById(id);
        if (!cancelled) setActivity(activityRes.data);

        // Fetch AI Recommendation (may be 204 while processing)
        // AI generation is async; allow enough time for queue + Gemini + DB write.
        const maxAttempts = 30;
        const backoffMs = [800, 1200, 1800, 2500, 3500, 5000, 7000, 9000, 10000];

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
          if (cancelled) return;
          setRecStatus((s) => ({ ...s, state: "polling", attempts: attempt }));

          try {
            const recommendationRes = await getActivityRecommendation(id);
            const data = recommendationRes?.data;

            // Axios resolves 204 with empty string; treat as "not ready"
            const hasPayload =
              data &&
              typeof data === "object" &&
              (data.recommendation || (Array.isArray(data.improvements) && data.improvements.length > 0));

            if (hasPayload) {
              if (!cancelled) setRecommendation(data);
              setRecStatus((s) => ({ ...s, state: "ready" }));
              break;
            }
          } catch (recError) {
            // 404/204/temporary errors: keep polling a bit, but remember last error for UX
            if (!cancelled) setRecStatus((s) => ({ ...s, lastError: recError }));
          }

          if (attempt < maxAttempts) {
            await wait(backoffMs[Math.min(attempt - 1, backoffMs.length - 1)]);
          } else {
            setRecStatus((s) => ({ ...s, state: "not_ready" }));
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [id, refreshKey]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ff6900]"></div>
        <p className="mt-4 text-gray-500 font-medium">Fetching session details...</p>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="text-center p-12">
        <h3 className="text-xl font-bold text-gray-600">Activity not found</h3>
        <p className="text-gray-400">The session you are looking for does not exist.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* Activity Core Details */}
      <div className="bg-white shadow-xl rounded-3xl border-2 p-6 border-[#ff6900] transition-all hover:shadow-2xl">
        <div className="flex justify-between items-start mb-6">
          <h2 className="text-3xl font-bold text-gray-800">Activity Metrics</h2>
          <div className="px-4 py-1 bg-[#ff6900] text-white rounded-full text-sm font-bold uppercase tracking-wider">
            {activity.type}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-orange-50 rounded-2xl flex flex-col items-center text-center">
            <span className="text-gray-500 text-sm uppercase font-bold mb-1">Duration</span>
            <span className="text-2xl font-black text-gray-800">{activity.duration} min</span>
          </div>
          <div className="p-4 bg-orange-50 rounded-2xl flex flex-col items-center text-center">
            <span className="text-gray-500 text-sm uppercase font-bold mb-1">Calories</span>
            <span className="text-2xl font-black text-gray-800">{activity.caloriesBurned} kcal</span>
          </div>
          <div className="p-4 bg-orange-50 rounded-2xl flex flex-col items-center text-center">
            <span className="text-gray-500 text-sm uppercase font-bold mb-1">Logged On</span>
            <span className="text-lg font-bold text-gray-800">
              {new Date(activity.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      {/* AI Recommendations Section */}
      {recommendation ? (
        <div className="bg-white shadow-xl rounded-3xl border-2 p-6 hover:border-[#ff6900] transition-all duration-300">
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-10 h-10 bg-[#ff6900] rounded-xl flex items-center justify-center text-white">
              <span className="text-xl font-bold">AI</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-800">Professional Insights</h2>
          </div>

          <div className="space-y-8">
            {/* Performance Analysis */}
            <section>
              <h3 className="text-xl font-bold text-gray-700 mb-4 flex items-center">
                <span className="mr-2">📊</span> Performance Analysis
              </h3>
              <div className="bg-gray-50 p-5 rounded-2xl text-gray-700 leading-relaxed whitespace-pre-line text-justify border-l-4 border-[#ff6900]">
                {recommendation.recommendation}
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Technical Improvements */}
              <section className="space-y-4">
                <h3 className="text-xl font-bold text-gray-700 flex items-center">
                  <span className="mr-2">🚀</span> Technical Improvements
                </h3>
                {recommendation.improvements && recommendation.improvements.length > 0 ? (
                  <div className="space-y-3">
                    {recommendation.improvements.map((improvement, index) => (
                      <div key={index} className="p-4 bg-blue-50 rounded-xl border-l-4 border-blue-400">
                        <p className="text-sm font-bold text-blue-800 mb-1">{improvement.split(":")[0]}</p>
                        <p className="text-sm text-blue-700">{improvement.split(":")[1]}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No specific improvements provided.</p>
                )}
              </section>

              {/* Next Workout Suggestions */}
              <section className="space-y-4">
                <h3 className="text-xl font-bold text-gray-700 flex items-center">
                  <span className="mr-2">📅</span> Next Session Plan
                </h3>
                {recommendation.suggestions && recommendation.suggestions.length > 0 ? (
                  <div className="space-y-3">
                    {recommendation.suggestions.map((suggestion, index) => (
                      <div key={index} className="p-4 bg-green-50 rounded-xl border-l-4 border-green-400">
                        <p className="text-sm font-bold text-green-800 mb-1">{suggestion.split(":")[0]}</p>
                        <p className="text-sm text-green-700">{suggestion.split(":")[1]}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No plan provided.</p>
                )}
              </section>
            </div>

            {/* Safety & Recovery */}
            <section className="bg-red-50 p-5 rounded-2xl border-l-4 border-red-500">
              <h3 className="text-xl font-bold text-red-800 mb-4 flex items-center">
                <span className="mr-2">⚠️</span> Critical Safety & Recovery
              </h3>
              {recommendation.safety && recommendation.safety.length > 0 ? (
                <ul className="space-y-2">
                  {recommendation.safety.map((safety, index) => (
                    <li key={index} className="flex items-start text-red-700">
                      <span className="mr-2 mt-1.5 w-1.5 h-1.5 bg-red-500 rounded-full flex-shrink-0" />
                      <span className="text-sm leading-relaxed">{safety}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-red-500 italic">Follow general safety guidelines.</p>
              )}
            </section>
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-3xl p-12 text-center border-2 border-dashed border-gray-200">
          <div className="text-4xl mb-4">🤖</div>
          <h3 className="text-xl font-bold text-gray-600 mb-2">
            {recStatus.state === "not_ready" ? "AI insights aren’t ready yet" : "Generating your AI insights..."}
          </h3>
          <p className="text-gray-400">
            {recStatus.state === "not_ready"
              ? "This can take a bit. Try refreshing in a moment, or come back later."
              : `Our fitness AI is analyzing your session (attempt ${Math.max(recStatus.attempts, 1)}).`}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              className="px-5 py-2.5 rounded-2xl bg-[#ff6900] text-white font-black shadow-lg shadow-orange-200 hover:bg-[#e65c00] transition-all"
              onClick={() => {
                setRecommendation(null);
                setRecStatus({ state: "idle", attempts: 0, lastError: null });
                setRefreshKey((k) => k + 1);
              }}
            >
              Refresh Insights
            </button>
            <span className="text-xs text-gray-400">
              {recStatus.state === "polling" ? "Polling for AI output…" : " "}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityDetail;
