import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Layout
import Layout from "./components/Layout";

// Context
import { AuthProvider } from "./Context/AuthContext";

// Route Protection
import AdminProtectedRoute from "./components/AdminProtectedRoute";
import CitizenProtectedRoute from "./components/CitizenProtectedRoute";
import PoliceProtectedRoute from "./components/PoliceProtectedRoute";
import TrafficFineProtectedRoute from "./components/TrafficFineProtectedRoute";

// Public Pages
import HomePage from "./pages/HomePage";
import UserGuidance from "./pages/UserGuidance";
import TrackOptions from "./pages/TrackOptions";
import TrackComplaint from "./pages/TrackComplaint";
import TrackFine from "./pages/TrackFine"; // ✅ New page
import PayFine from "./pages/PayFine";
import ClearanceCertificate from "./pages/ClearanceCertificate";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ComplaintType from "./components/ComplaintType";
import TrafficForm from "./pages/TrafficForm";
import CrimeForm from "./pages/CrimeForm";
import MinorOffenceForm from "./pages/MinorOffenceForm";

// PayHere redirect pages
import FinePaymentSuccess from "./pages/FinePaymentSuccess";
import FinePaymentCancel from "./pages/FinePaymentCancel";

// Admin Pages
import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import CreateOfficerForm from "./pages/CreateOfficerForm";
import AdminUserManagement from "./admin/AdminUserManagement";

// Police Officer Pages
import PoliceOfficerLogin from "./pages/PoliceOfficerLogin";
import PoliceOfficerDashboard from "./pages/PoliceOfficerDashboard";
import IssueFine from "./pages/IssueFine";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Layout Routes */}
          <Route element={<Layout />}>
            {/* Public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/guidance" element={<UserGuidance />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Citizen Protected Routes */}
            <Route
              path="/complaint"
              element={
                <CitizenProtectedRoute>
                  <ComplaintType />
                </CitizenProtectedRoute>
              }
            />
            <Route
              path="/complaints/traffic"
              element={
                <CitizenProtectedRoute>
                  <TrafficForm />
                </CitizenProtectedRoute>
              }
            />
            <Route
              path="/complaints/crime"
              element={
                <CitizenProtectedRoute>
                  <CrimeForm />
                </CitizenProtectedRoute>
              }
            />
            <Route
              path="/complaints/minor-offence"
              element={
                <CitizenProtectedRoute>
                  <MinorOffenceForm />
                </CitizenProtectedRoute>
              }
            />

            {/* Track Options & Related Pages */}
            <Route
              path="/track"
              element={
                <CitizenProtectedRoute>
                  <TrackOptions />
                </CitizenProtectedRoute>
              }
            />
            <Route
              path="/track-complaint"
              element={
                <CitizenProtectedRoute>
                  <TrackComplaint />
                </CitizenProtectedRoute>
              }
            />
            <Route
              path="/track-fine" // ✅ New route
              element={
                <CitizenProtectedRoute>
                  <TrackFine />
                </CitizenProtectedRoute>
              }
            />
            <Route
              path="/pay-fine"
              element={
                <CitizenProtectedRoute>
                  <PayFine />
                </CitizenProtectedRoute>
              }
            />

            {/* Clearance Certificate */}
            <Route
              path="/clearance"
              element={
                <CitizenProtectedRoute>
                  <ClearanceCertificate />
                </CitizenProtectedRoute>
              }
            />

            {/* PayHere Redirect Routes (no auth required) */}
            <Route path="/fines/success" element={<FinePaymentSuccess />} />
            <Route path="/fines/cancel" element={<FinePaymentCancel />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={
              <AdminProtectedRoute>
                <AdminDashboard />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/create-officer"
            element={
              <AdminProtectedRoute>
                <CreateOfficerForm />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminProtectedRoute>
                <AdminUserManagement />
              </AdminProtectedRoute>
            }
          />

          {/* Police Officer Routes */}
          <Route path="/police/login" element={<PoliceOfficerLogin />} />
          <Route
            path="/police/dashboard"
            element={
              <PoliceProtectedRoute>
                <PoliceOfficerDashboard />
              </PoliceProtectedRoute>
            }
          />
          <Route
            path="/police/issue-fine"
            element={
              <TrafficFineProtectedRoute>
                <IssueFine />
              </TrafficFineProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;