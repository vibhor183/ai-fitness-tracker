import { useContext, useEffect, useState } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate, Link } from "react-router";
import { Button } from "@/components/ui/button";
import { AuthContext } from "react-oauth2-code-pkce";
import { useDispatch } from "react-redux";
import { setCredentials } from "./store/authSlice";
import { CheckCircle2Icon, Plus, LayoutDashboard, History, Activity as ActivityIcon, Target, BarChart3 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import ActivityForm from "./components/ActivityForm";
import ActivityList from "./components/ActivityList";
import ActivityDetail from "./components/ActivityDetail";
import AiInsights from "./components/AiInsights";
import Goals from "./components/Goals";
import Progress from "./components/Progress";

function App() {
  const { token, tokenData, logIn, logOut } = useContext(AuthContext);
  const dispatch = useDispatch();
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (token) {
      dispatch(setCredentials({ token, user: tokenData }));
      setAuthReady(true);
    }
  }, [token, tokenData, dispatch]);

  return (
    <Router>
      {!token ? (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Welcome to the App</h1>
            <p className="mb-4">Please log in to continue.</p>
            <Button
              className="cursor-pointer"
              onClick={() => {
                logIn()
                  .then(() => {
                    setAuthReady(true);
                  })
                  .catch((error) => {
                    console.error("Login failed:", error);
                  });
              }}
            >
              Login
            </Button>
          </div>
        </div>
      ) : (
        <div className="min-h-screen bg-[#fcfcfc] text-gray-900 font-sans">
          {/* Modern Navigation Bar */}
          <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-20 items-center">
                <Link to="/" className="flex items-center space-x-3 group">
                  <div className="p-2 bg-[#ff6900] rounded-xl text-white shadow-lg group-hover:scale-110 transition-transform">
                    <ActivityIcon className="w-6 h-6" />
                  </div>
                  <span className="text-2xl font-black tracking-tight text-gray-900">
                    FITNESS<span className="text-[#ff6900]">AI</span>
                  </span>
                </Link>
                
                <div className="hidden md:flex items-center space-x-8">
                  <Link to="/activities" className="flex items-center space-x-2 text-sm font-bold text-gray-600 hover:text-[#ff6900] transition-colors">
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                  <Link to="/progress" className="flex items-center space-x-2 text-sm font-bold text-gray-600 hover:text-[#ff6900] transition-colors">
                    <BarChart3 className="w-4 h-4" />
                    <span>Progress</span>
                  </Link>
                  <Link to="/goals" className="flex items-center space-x-2 text-sm font-bold text-gray-600 hover:text-[#ff6900] transition-colors">
                    <Target className="w-4 h-4" />
                    <span>Goals</span>
                  </Link>
                  <Link to="/insights" className="flex items-center space-x-2 text-sm font-bold text-gray-600 hover:text-[#ff6900] transition-colors">
                    <History className="w-4 h-4" />
                    <span>AI Insights</span>
                  </Link>
                  <Link 
                    to="/add-activity"
                    className="inline-flex items-center space-x-2 bg-[#ff6900] text-white px-6 py-3 rounded-2xl text-sm font-black shadow-lg shadow-orange-200 hover:bg-[#e65c00] hover:-translate-y-0.5 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Log Activity</span>
                  </Link>
                  <Button
                    className="cursor-pointer bg-gray-100 text-gray-900 hover:bg-gray-200"
                    onClick={() => {
                      logOut()
                        .then(() => {
                          setAuthReady(false);
                        })
                        .catch((error) => {
                          console.error("Logout failed:", error);
                        });
                    }}
                  >
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </nav>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <Alert className="mb-4 flex items-center shadow-lg bg-white border-green-100">
              <CheckCircle2Icon className="text-green-500" />
              <AlertTitle className="font-bold">
                Logged in as "{tokenData?.name || "User"}"
              </AlertTitle>
            </Alert>
          </div>

          {/* Main Content Area */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <Routes>
              <Route
                path="/"
                element={<Navigate to="/activities" replace />}
              />
              <Route
                path="/activities"
                element={
                  <div className="space-y-10">
                    <header>
                      <h1 className="text-4xl font-black text-gray-900 mb-2">Welcome Back! 👋</h1>
                      <p className="text-gray-500 font-medium text-lg">Track your progress and get AI-powered insights.</p>
                    </header>
                    <ActivityList />
                  </div>
                }
              />
              <Route
                path="/insights"
                element={<AiInsights />}
              />
              <Route path="/progress" element={<Progress />} />
              <Route path="/goals" element={<Goals />} />
              <Route path="/add-activity" element={
                <div className="max-w-2xl mx-auto">
                  <header className="mb-8 text-center">
                    <h1 className="text-3xl font-black text-gray-900">Log Your Workout</h1>
                    <p className="text-gray-500 mt-2">The AI will analyze your data once you save.</p>
                  </header>
                  <ActivityForm onActivityAdded={() => {}} />
                </div>
              } />
              <Route path="/activities/:id" element={<ActivityDetail />} />
            </Routes>
          </main>

          {/* Footer */}
          <footer className="border-t border-gray-100 py-10 mt-20">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <p className="text-gray-400 text-sm font-medium">
                &copy; {new Date().getFullYear()} FitnessAI Microservices. Powered by Gemini Pro.
              </p>
            </div>
          </footer>
        </div>
      )}
    </Router>
  );
}

export default App;
