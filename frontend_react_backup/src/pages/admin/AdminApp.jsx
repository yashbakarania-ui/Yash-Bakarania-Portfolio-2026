import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AdminAuthProvider, useAdminAuth } from "./AdminAuthContext";
import AdminLogin from "./AdminLogin";
import AdminLayout from "./AdminLayout";
import AdminDashboard from "./AdminDashboard";
import AdminInquiries from "./AdminInquiries";
import AdminWorks from "./AdminWorks";
import AdminShowreel from "./AdminShowreel";
import AdminTestimonials from "./AdminTestimonials";
import AdminServices from "./AdminServices";
import AdminSkills from "./AdminSkills";
import AdminJourney from "./AdminJourney";
import AdminSEO from "./AdminSEO";

const RequireAuth = ({ children }) => {
  const { user, booting } = useAdminAuth();
  const location = useLocation();
  if (booting) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--ink-muted)] flex items-center justify-center font-mono text-[11px] tracking-[0.3em] uppercase">
        Authorising…
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/control-room/login" state={{ from: location.pathname }} replace />;
  }
  return children;
};

const AdminApp = () => (
  <AdminAuthProvider>
    <Routes>
      <Route path="login" element={<AdminLogin />} />
      <Route
        element={
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="inquiries" element={<AdminInquiries />} />
        <Route path="works" element={<AdminWorks />} />
        <Route path="showreel" element={<AdminShowreel />} />
        <Route path="testimonials" element={<AdminTestimonials />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="skills" element={<AdminSkills />} />
        <Route path="journey" element={<AdminJourney />} />
        <Route path="seo" element={<AdminSEO />} />
      </Route>
    </Routes>
  </AdminAuthProvider>
);

export default AdminApp;
