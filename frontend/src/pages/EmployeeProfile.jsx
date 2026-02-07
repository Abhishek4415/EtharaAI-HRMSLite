import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import API from "../api/api";

export default function EmployeeProfile() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const employeeId = searchParams.get("id");

  const [employee, setEmployee] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [leaveRecords, setLeaveRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview"); // overview, attendance, leaves

  useEffect(() => {
    if (!employeeId) {
      navigate("/employees");
      return;
    }
    fetchEmployeeData();
  }, [employeeId]);

  const fetchEmployeeData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch employee details
      const employeesRes = await API.get("/employees");
      const employeeData = employeesRes.data.find((e) => e._id === employeeId);

      if (!employeeData) {
        setError("Employee not found");
        return;
      }

      setEmployee(employeeData);

      // Fetch attendance records
      try {
        const attendanceRes = await API.get(`/attendance/${employeeId}`);
        setAttendanceRecords(attendanceRes.data.sort((a, b) => 
          new Date(b.date) - new Date(a.date)
        ));
      } catch (err) {
        console.log("No attendance records found");
        setAttendanceRecords([]);
      }

      // Fetch leave records
      try {
        const leaveRes = await API.get(`/leave/employee/${employeeId}`);
        setLeaveRecords(leaveRes.data);
      } catch (err) {
        console.log("No leave records found");
        setLeaveRecords([]);
      }
    } catch (err) {
      setError("Failed to load employee data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateAttendanceStats = () => {
    const last30Days = attendanceRecords.filter((record) => {
      const recordDate = new Date(record.date);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return recordDate >= thirtyDaysAgo;
    });

    const present = last30Days.filter((r) => r.status === "Present").length;
    const absent = last30Days.filter((r) => r.status === "Absent").length;
    const total = last30Days.length;

    return {
      present,
      absent,
      total,
      rate: total > 0 ? ((present / total) * 100).toFixed(1) : 0,
    };
  };

  const calculateLeaveStats = () => {
    const currentYear = new Date().getFullYear();
    const yearLeaves = leaveRecords.filter((leave) => {
      return new Date(leave.startDate).getFullYear() === currentYear;
    });

    const approved = yearLeaves.filter((l) => l.status === "Approved");
    const pending = yearLeaves.filter((l) => l.status === "Pending");

    // Calculate total days taken
    let totalDays = 0;
    approved.forEach((leave) => {
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
      totalDays += days;
    });

    // Count by leave type
    const byType = {};
    approved.forEach((leave) => {
      if (!byType[leave.leaveType]) {
        byType[leave.leaveType] = 0;
      }
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
      byType[leave.leaveType] += days;
    });

    return {
      totalDays,
      approved: approved.length,
      pending: pending.length,
      byType,
      remaining: 20 - totalDays, // Assuming 20 days annual leave
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-red-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-lg font-medium text-gray-800 mb-4">
            {error || "Employee not found"}
          </p>
          <button
            onClick={() => navigate("/employees")}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Back to Employees
          </button>
        </div>
      </div>
    );
  }

  const attendanceStats = calculateAttendanceStats();
  const leaveStats = calculateLeaveStats();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/employees")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Employees
          </button>
        </div>

        {/* Profile Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-lg shadow-lg p-8 mb-6 text-white">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-white bg-opacity-20 backdrop-blur-sm rounded-full flex items-center justify-center text-4xl font-bold">
              {employee.fullName.charAt(0)}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{employee.fullName}</h1>
              <div className="flex flex-wrap gap-4 text-blue-100">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                  </svg>
                  <span>ID: {employee.employeeId}</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>{employee.department}</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>{employee.email}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setActiveTab("overview")}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition ${
                  activeTab === "overview"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300"
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab("attendance")}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition ${
                  activeTab === "attendance"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300"
                }`}
              >
                Attendance History
              </button>
              <button
                onClick={() => setActiveTab("leaves")}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition ${
                  activeTab === "leaves"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300"
                }`}
              >
                Leave Records
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <p className="text-sm text-blue-600 mb-1">Attendance Rate (30d)</p>
                    <h3 className="text-2xl font-bold text-blue-900">
                      {attendanceStats.rate}%
                    </h3>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <p className="text-sm text-green-600 mb-1">Present Days</p>
                    <h3 className="text-2xl font-bold text-green-900">
                      {attendanceStats.present}
                    </h3>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                    <p className="text-sm text-purple-600 mb-1">Leave Taken ({new Date().getFullYear()})</p>
                    <h3 className="text-2xl font-bold text-purple-900">
                      {leaveStats.totalDays} days
                    </h3>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                    <p className="text-sm text-orange-600 mb-1">Leave Remaining</p>
                    <h3 className="text-2xl font-bold text-orange-900">
                      {leaveStats.remaining} days
                    </h3>
                  </div>
                </div>

                {/* Leave Balance by Type */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">
                    Leave Usage ({new Date().getFullYear()})
                  </h3>
                  {Object.keys(leaveStats.byType).length > 0 ? (
                    <div className="space-y-3">
                      {Object.entries(leaveStats.byType).map(([type, days]) => (
                        <div key={type}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-700">
                              {type}
                            </span>
                            <span className="text-sm text-gray-600">
                              {days} day{days !== 1 ? "s" : ""}
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${(days / 20) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-4">
                      No leave taken this year
                    </p>
                  )}
                </div>

                {/* Quick Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-3">
                      Recent Attendance
                    </h3>
                    {attendanceRecords.slice(0, 5).length > 0 ? (
                      <div className="space-y-2">
                        {attendanceRecords.slice(0, 5).map((record, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-2 bg-gray-50 rounded"
                          >
                            <span className="text-sm text-gray-700">
                              {record.date}
                            </span>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                record.status === "Present"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {record.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-4">
                        No attendance records
                      </p>
                    )}
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-3">
                      Recent Leave Requests
                    </h3>
                    {leaveRecords.slice(0, 5).length > 0 ? (
                      <div className="space-y-2">
                        {leaveRecords.slice(0, 5).map((leave, index) => (
                          <div
                            key={index}
                            className="p-2 bg-gray-50 rounded"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-800">
                                {leave.leaveType}
                              </span>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  leave.status === "Approved"
                                    ? "bg-green-100 text-green-700"
                                    : leave.status === "Pending"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                              >
                                {leave.status}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600">
                              {leave.startDate} to {leave.endDate}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-4">
                        No leave requests
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Attendance Tab */}
            {activeTab === "attendance" && (
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-4">
                  Attendance History
                </h3>
                {attendanceRecords.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                            Day
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                            Marked At
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {attendanceRecords.map((record, index) => {
                          const date = new Date(record.date);
                          const dayName = date.toLocaleDateString("en-US", {
                            weekday: "long",
                          });
                          return (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {record.date}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {dayName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                  className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    record.status === "Present"
                                      ? "bg-green-100 text-green-800"
                                      : "bg-red-100 text-red-800"
                                  }`}
                                >
                                  {record.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                {new Date(record.createdAt).toLocaleString()}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500">No attendance records found</p>
                  </div>
                )}
              </div>
            )}

            {/* Leaves Tab */}
            {activeTab === "leaves" && (
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-4">
                  Leave Records
                </h3>
                {leaveRecords.length > 0 ? (
                  <div className="space-y-4">
                    {leaveRecords.map((leave) => {
                      const start = new Date(leave.startDate);
                      const end = new Date(leave.endDate);
                      const days =
                        Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

                      return (
                        <div
                          key={leave._id}
                          className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-semibold text-gray-800">
                                  {leave.leaveType}
                                </span>
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    leave.status === "Approved"
                                      ? "bg-green-100 text-green-700"
                                      : leave.status === "Pending"
                                      ? "bg-yellow-100 text-yellow-700"
                                      : "bg-red-100 text-red-700"
                                  }`}
                                >
                                  {leave.status}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">
                                {leave.startDate} to {leave.endDate} ({days}{" "}
                                day{days !== 1 ? "s" : ""})
                              </p>
                              <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                                <span className="font-medium">Reason:</span>{" "}
                                {leave.reason}
                              </p>
                              {leave.adminNote && (
                                <p className="text-sm text-blue-700 bg-blue-50 p-2 rounded mt-2">
                                  <span className="font-medium">
                                    Admin Note:
                                  </span>{" "}
                                  {leave.adminNote}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500">No leave records found</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}