import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Agentation } from "agentation";
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import AdminSettings from '@/pages/AdminSettings';
import EligibilityWeights from '@/pages/admin/EligibilityWeights';

// Dashboard shell + child routes (sidebar layout).
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import RoleGuard from '@/components/common/RoleGuard';
import DashboardOverview from '@/pages/dashboard/Overview';
import BeneficiaryForm from '@/pages/dashboard/BeneficiaryForm';
import BeneficiaryList from '@/pages/dashboard/BeneficiaryList';
import AdminVerifications from '@/pages/admin/Verifications';
import MyBeneficiaries from '@/pages/officer/MyBeneficiaries';
import DashboardHistory from '@/pages/dashboard/History';
import DashboardDistributions from '@/pages/dashboard/Distributions';
import Donate from '@/pages/donor/Donate';
import Donations from '@/pages/donor/Donations';

// Wraps Routes so we can read the current path and hide the top Navbar
// while a dashboard or admin sidebar layout is mounted.
function AppShell() {
  const location = useLocation();
  const onDashboard =
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/donor');

  return (
    <div className="flex flex-col min-h-screen bg-snow-canvas">
      {!onDashboard && <Navbar />}

      <main className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected User & Admin Routes — Unified sidebar shell */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardOverview />} />
              <Route path="/dashboard/history" element={<DashboardHistory />} />
              <Route path="/dashboard/distributions" element={<DashboardDistributions />} />
              <Route path="/dashboard/beneficiaries" element={<RoleGuard roles={['admin', 'fieldOfficer']}><BeneficiaryList /></RoleGuard>} />
              <Route path="/dashboard/beneficiaries/new" element={<RoleGuard roles={['admin', 'fieldOfficer']}><BeneficiaryForm /></RoleGuard>} />
              <Route path="/dashboard/beneficiaries/edit/:id" element={<RoleGuard roles={['admin', 'fieldOfficer']}><BeneficiaryForm /></RoleGuard>} />
              <Route path="/dashboard/my-beneficiaries" element={<RoleGuard roles={['fieldOfficer']}><MyBeneficiaries /></RoleGuard>} />
              <Route path="/admin/dashboard" element={<RoleGuard roles={['admin']}><AdminSettings /></RoleGuard>} />
              <Route path="/admin/settings/eligibility" element={<RoleGuard roles={['admin']}><EligibilityWeights /></RoleGuard>} />
              <Route path="/admin/verifications" element={<RoleGuard roles={['admin']}><AdminVerifications /></RoleGuard>} />
              <Route path="/donor/donate" element={<RoleGuard roles={['donor']}><Donate /></RoleGuard>} />
              <Route path="/donor/donations" element={<RoleGuard roles={['donor', 'admin']}><Donations /></RoleGuard>} />
            </Route>
          </Route>
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppShell />
      </Router>
      {process.env.NODE_ENV === "development" && <Agentation />}
    </AuthProvider>
  );
}

export default App;