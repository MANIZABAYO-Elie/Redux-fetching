import React, { type ReactNode } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./components/LoginPage";
import DashboardPage from "./components/DashBoardPage"; // make sure the file name matches
import { useSelector } from "react-redux";
import type { RootState } from "./features/auth/store";

const App: React.FC = () => {
  const token = useSelector((state: RootState) => state.auth.token);

  // Protected route component
  const ProtectedRoute: React.FC<{ children: ReactNode }> = ({ children }) => {
    if (!token) {
      return <Navigate to="/login" replace />;
    }
    return <>{children}</>; // wrap children in a fragment
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={<Navigate to={token ? "/dashboard" : "/login"} replace />}
        />
      </Routes>
    </Router>
  );
};

export default App;
