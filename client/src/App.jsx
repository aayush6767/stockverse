import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, hasClerkKey } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { SignIn, SignUp, Show } from "@clerk/react";

import Landing from "./pages/Landing";

const AIChatbot = lazy(() => import("./components/AIChatbot"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const StockDetail = lazy(() => import("./pages/StockDetail"));
const Portfolio = lazy(() => import("./pages/Portfolio"));
const Watchlist = lazy(() => import("./pages/Watchlist"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const AIAdvisor = lazy(() => import("./pages/AIAdvisor"));
const News = lazy(() => import("./pages/News"));
const Screener = lazy(() => import("./pages/Screener"));
const Profile = lazy(() => import("./pages/Profile"));

const clerkAppearance = {
  variables: {
    colorPrimary: "#1f2de6",
    colorBackground: "#ffffff",
    colorText: "#0b0c0e",
    colorTextSecondary: "#5d6470",
    colorInputBackground: "#ffffff",
    colorInputText: "#0b0c0e",
    borderRadius: "4px",
    fontFamily: '"Funnel Sans", system-ui, sans-serif',
  },
  elements: {
    card: "border border-[#0b0c0e]/12 shadow-sm",
    formButtonPrimary: "bg-[#1f2de6] hover:bg-[#1924c2] text-white font-medium shadow-none",
  },
};

function AppLayout() {
  const location = useLocation();
  const isLanding = location.pathname === "/";

  if (isLanding) {
    return (
      <>
        <Navbar />
        <Routes>
          <Route path="/" element={<Landing />} />
        </Routes>
      </>
    );
  }

  return (
    <div className="app-shell">
      <Navbar />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#ffffff",
            color: "#0b0c0e",
            border: "1px solid rgba(11, 12, 14, 0.14)",
            borderRadius: "4px",
            fontFamily: '"Funnel Sans", system-ui, sans-serif',
            fontSize: "14px",
          },
          success: {
            iconTheme: { primary: "#0f8a54", secondary: "#ffffff" },
          },
          error: {
            iconTheme: { primary: "#c92a2a", secondary: "#ffffff" },
          },
        }}
      />
      <Suspense
        fallback={
          <div className="page-container">
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#0b0c0e]/15 border-t-[#1f2de6]" />
            </div>
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route
            path="/sign-in/*"
            element={
              hasClerkKey ? (
                <>
                  <Show when="signed-in">
                    <Navigate to="/dashboard" replace />
                  </Show>
                  <Show when="signed-out">
                    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 bg-[#eef0f3]">
                      <SignIn routing="path" path="/sign-in" appearance={clerkAppearance} />
                    </div>
                  </Show>
                </>
              ) : (
                <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
                  <div className="glass-card p-6 max-w-md text-center">
                    <h1 className="text-xl font-medium mb-2">Clerk key not configured</h1>
                    <p className="text-sm text-[#5d6470]">
                      Set VITE_CLERK_PUBLISHABLE_KEY in your environment to sign in.
                    </p>
                  </div>
                </div>
              )
            }
          />
          <Route
            path="/sign-up/*"
            element={
              hasClerkKey ? (
                <>
                  <Show when="signed-in">
                    <Navigate to="/dashboard" replace />
                  </Show>
                  <Show when="signed-out">
                    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 bg-[#eef0f3]">
                      <SignUp routing="path" path="/sign-up" appearance={clerkAppearance} />
                    </div>
                  </Show>
                </>
              ) : (
                <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
                  <div className="glass-card p-6 max-w-md text-center">
                    <h1 className="text-xl font-medium mb-2">Clerk key not configured</h1>
                    <p className="text-sm text-[#5d6470]">
                      Set VITE_CLERK_PUBLISHABLE_KEY in your environment to create an account.
                    </p>
                  </div>
                </div>
              )
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/stock/:symbol"
            element={
              <ProtectedRoute>
                <StockDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portfolio"
            element={
              <ProtectedRoute>
                <Portfolio />
              </ProtectedRoute>
            }
          />
          <Route
            path="/watchlist"
            element={
              <ProtectedRoute>
                <Watchlist />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leaderboard"
            element={
              <ProtectedRoute>
                <Leaderboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ai-advisor"
            element={
              <ProtectedRoute>
                <AIAdvisor />
              </ProtectedRoute>
            }
          />
          <Route
            path="/news"
            element={
              <ProtectedRoute>
                <News />
              </ProtectedRoute>
            }
          />
          <Route
            path="/screener"
            element={
              <ProtectedRoute>
                <Screener />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
        </Routes>
        <AIChatbot />
      </Suspense>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppLayout />
      </Router>
    </AuthProvider>
  );
}

export default App;
