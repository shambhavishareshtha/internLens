import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { UserProvider } from './context/UserContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Page components
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import Analyzer from './pages/Analyzer';
import Profile from './pages/Profile';
import SavedAnalyses from './pages/SavedAnalyses';

function App() {
  return (
    <Router>
      <AuthProvider>
        <UserProvider>
          <div className="min-h-screen bg-neutral-50 text-neutral-900 selection:bg-primary-100 selection:text-primary-900 font-sans">
            <Routes>
              {/* Public Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              
              {/* Protected Workspace Architecture */}
              {/* We wrap the entire branch in ProtectedRoute and use Layout as a persistent shell */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                {/* Nested routes are rendered within the Layout's <Outlet /> */}
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="applications" element={<Applications />} />
                <Route path="analyzer" element={<Analyzer />} />
                <Route path="saved-analysis" element={<SavedAnalyses />} />
                <Route path="profile" element={<Profile />} />
                
                {/* Catch-all for non-existent workspace paths */}
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>

              {/* Absolute Catch-all */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </UserProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
