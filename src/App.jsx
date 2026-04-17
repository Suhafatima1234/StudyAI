import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './context/AppContext.jsx';
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import Landing from './pages/Landing.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Dashboard from './pages/Dashboard.jsx';
import UniversityExplorer from './pages/UniversityExplorer.jsx';
import UniversityDetail from './pages/UniversityDetail.jsx';
import Compare from './pages/Compare.jsx';
import ROICalculator from './pages/ROICalculator.jsx';
import AIMentor from './pages/AIMentor.jsx';
import LoanEligibility from './pages/LoanEligibility.jsx';
import Profile from './pages/Profile.jsx';

function AppLayout({ children }) {
  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const { onboardingDone } = useApp();

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/dashboard" element={<AppLayout><Dashboard /></AppLayout>} />
        <Route path="/universities" element={<AppLayout><UniversityExplorer /></AppLayout>} />
        <Route path="/universities/:id" element={<AppLayout><UniversityDetail /></AppLayout>} />
        <Route path="/compare" element={<AppLayout><Compare /></AppLayout>} />
        <Route path="/roi" element={<AppLayout><ROICalculator /></AppLayout>} />
        <Route path="/mentor" element={<AppLayout><AIMentor /></AppLayout>} />
        <Route path="/loan" element={<AppLayout><LoanEligibility /></AppLayout>} />
        <Route path="/profile" element={<AppLayout><Profile /></AppLayout>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}
