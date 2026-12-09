import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { user, loading, isLoaded, isSignedIn } = useAuth();

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#eef0f3]">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#0b0c0e]/15 border-t-[#1f2de6]" />
      </div>
    );
  }

  if (!isSignedIn) return <Navigate to="/sign-in" />;
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#eef0f3]">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#0b0c0e]/15 border-t-[#1f2de6]" />
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
