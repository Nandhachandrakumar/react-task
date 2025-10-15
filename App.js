// App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ProjectList from './pages/ProjectList';

function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  // Check if user is already logged in (optional)
  React.useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  return (
    <Router>
      <Routes>
        {/* Default route redirects to login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Login route */}
        <Route 
          path="/login" 
          element={
            <LoginPage 
              onLoginSuccess={() => setIsAuthenticated(true)} 
            />
          } 
        />
        
        {/* Protected route - only accessible when authenticated */}
        <Route 
          path="/projects" 
          element={
            isAuthenticated ? (
              <ProjectList />
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        
        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;