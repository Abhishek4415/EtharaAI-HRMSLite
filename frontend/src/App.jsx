import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Attendance from "./pages/Attendance";
import AddEmployee from "./pages/AddEmployee";
import EmployeeList from "./pages/EmployeeList";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Navbar from "./components/navbar";
import EmployeeProfile from "./pages/EmployeeProfile";
import LeaveManagement from "./pages/Leavemanagement";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/employees" element={<EmployeeList />} />
          <Route path="/add-employee" element={<AddEmployee />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/reports" element={<Reports />} />
            <Route path="/leave-management" element={<LeaveManagement />} />
          <Route path="/employee-profile" element={<EmployeeProfile />} />
          {/* Redirect any unknown routes to dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}