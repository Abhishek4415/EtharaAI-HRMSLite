import { useState, useEffect } from "react";
import API from "../api/api";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    absentToday: 0,
    departments: {},
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [topPerformers, setTopPerformers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchDashboardData();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch employees
      const employeesRes = await API.get("/employees");
      const employees = employeesRes.data;

      // Calculate department distribution
      const deptCount = {};
      employees.forEach((emp) => {
        deptCount[emp.department] = (deptCount[emp.department] || 0) + 1;
      });

      // Fetch today's attendance and calculate top performers
      const today = new Date().toISOString().split("T")[0];
      let presentCount = 0;
      let absentCount = 0;
      const activities = [];
      const performanceData = [];

      for (const emp of employees) {
        try {
          const attendanceRes = await API.get(`/attendance/${emp._id}`);
          const records = attendanceRes.data;
          const todayAttendance = records.find((record) => record.date === today);

          if (todayAttendance) {
            if (todayAttendance.status === "Present") {
              presentCount++;
            } else {
              absentCount++;
            }

            activities.push({
              employeeName: emp.fullName,
              department: emp.department,
              status: todayAttendance.status,
              time: new Date(todayAttendance.createdAt).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              }),
            });
          }

          // Calculate attendance rate for last 30 days
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          const recentRecords = records.filter(
            (r) => new Date(r.date) >= thirtyDaysAgo
          );
          const presentDays = recentRecords.filter((r) => r.status === "Present").length;
          const totalDays = recentRecords.length;
          const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

          performanceData.push({
            employeeName: emp.fullName,
            department: emp.department,
            attendanceRate,
            presentDays,
            totalDays,
          });
        } catch (err) {
          // Skip if no attendance records
        }
      }

      // Sort and get top 5 performers
      const topFive = performanceData
        .filter((p) => p.totalDays > 0)
        .sort((a, b) => b.attendanceRate - a.attendanceRate)
        .slice(0, 5);

      setStats({
        totalEmployees: employees.length,
        presentToday: presentCount,
        absentToday: absentCount,
        departments: deptCount,
      });

      setRecentActivity(activities.slice(0, 8));
      setTopPerformers(topFive);
    } catch (err) {
      setError("Failed to load dashboard data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getDepartmentColor = (index) => {
    const colors = [
      { bg: "bg-blue-50", bar: "bg-blue-500", text: "text-blue-700" },
      { bg: "bg-emerald-50", bar: "bg-emerald-500", text: "text-emerald-700" },
      { bg: "bg-violet-50", bar: "bg-violet-500", text: "text-violet-700" },
      { bg: "bg-amber-50", bar: "bg-amber-500", text: "text-amber-700" },
      { bg: "bg-rose-50", bar: "bg-rose-500", text: "text-rose-700" },
      { bg: "bg-cyan-50", bar: "bg-cyan-500", text: "text-cyan-700" },
      { bg: "bg-fuchsia-50", bar: "bg-fuchsia-500", text: "text-fuchsia-700" },
      { bg: "bg-lime-50", bar: "bg-lime-500", text: "text-lime-700" },
    ];
    return colors[index % colors.length];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-blue-400 rounded-full animate-spin mx-auto" style={{ animationDirection: "reverse", animationDuration: "1s" }}></div>
          </div>
          <p className="mt-6 text-slate-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">{error}</h3>
          <button onClick={fetchDashboardData} className="mt-4 px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const attendanceRate = stats.totalEmployees > 0 ? ((stats.presentToday / stats.totalEmployees) * 100).toFixed(1) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Sora:wght@400;600;700;800&display=swap');
        
        * {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        
        h1, h2, h3, h4, h5, h6 {
          font-family: 'Sora', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .stat-card {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
        }

        .activity-item {
          animation: slideIn 0.4s ease-out forwards;
          opacity: 0;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .activity-item:nth-child(1) { animation-delay: 0.1s; }
        .activity-item:nth-child(2) { animation-delay: 0.2s; }
        .activity-item:nth-child(3) { animation-delay: 0.3s; }
        .activity-item:nth-child(4) { animation-delay: 0.4s; }
        .activity-item:nth-child(5) { animation-delay: 0.5s; }

        .progress-bar {
          animation: fillBar 1.5s ease-out forwards;
        }

        @keyframes fillBar {
          from { width: 0; }
        }

        .number-animate {
          animation: countUp 1s ease-out;
        }

        @keyframes countUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2 tracking-tight">
                Welcome back! 👋
              </h1>
              <p className="text-slate-600 text-lg">
                Here's your organization's attendance summary
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-indigo-600">
                {currentTime.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
              <div className="text-sm text-slate-500 font-medium">
                {currentTime.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Employees */}
          <div className="stat-card bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
            <div className="text-sm font-medium text-slate-600 mb-1">Total Employees</div>
            <div className="text-4xl font-bold text-slate-900 number-animate">{stats.totalEmployees}</div>
            <div className="mt-3 flex items-center text-sm text-slate-500">
              <span className="inline-flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                All departments
              </span>
            </div>
          </div>

          {/* Present Today */}
          <div className="stat-card bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="text-sm font-medium text-slate-600 mb-1">Present Today</div>
            <div className="text-4xl font-bold text-slate-900 number-animate">{stats.presentToday}</div>
            <div className="mt-3 flex items-center text-sm text-emerald-600 font-medium">
              <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
              Active workforce
            </div>
          </div>

          {/* Absent Today */}
          <div className="stat-card bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="text-sm font-medium text-slate-600 mb-1">Absent Today</div>
            <div className="text-4xl font-bold text-slate-900 number-animate">{stats.absentToday}</div>
            <div className="mt-3 flex items-center text-sm text-rose-600 font-medium">
              {stats.absentToday > 0 ? (
                <>
                  <span className="w-2 h-2 bg-rose-500 rounded-full mr-2"></span>
                  Require attention
                </>
              ) : (
                <>
                  <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
                  Full attendance
                </>
              )}
            </div>
          </div>

          {/* Attendance Rate */}
          <div className="stat-card bg-gradient-to-br from-indigo-600 to-blue-600 rounded-2xl p-6 shadow-lg text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <div className="text-sm font-medium text-blue-100 mb-1">Attendance Rate</div>
            <div className="text-4xl font-bold number-animate">{attendanceRate}%</div>
            <div className="mt-4 bg-white bg-opacity-20 rounded-full h-2 overflow-hidden">
              <div className="progress-bar bg-white h-full rounded-full" style={{ width: `${attendanceRate}%` }}></div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Department Distribution */}
          <div className="lg:col-span-1 bg-white rounded-2xl shadow-lg border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Department Distribution</h2>
              <span className="text-sm font-medium text-slate-500">{Object.keys(stats.departments).length} departments</span>
            </div>
            {Object.keys(stats.departments).length > 0 ? (
              <div className="space-y-4">
                {Object.entries(stats.departments).map(([dept, count], index) => {
                  const percentage = ((count / stats.totalEmployees) * 100).toFixed(0);
                  const colors = getDepartmentColor(index);
                  return (
                    <div key={dept} className="group">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-slate-700 group-hover:text-indigo-600 transition-colors">{dept}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-slate-500">{count} ({percentage}%)</span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div className={`progress-bar ${colors.bar} h-full rounded-full transition-all duration-500 group-hover:opacity-90`} style={{ width: `${percentage}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <p className="text-slate-500 text-sm">No departments found</p>
              </div>
            )}
          </div>

          {/* Top Performers */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Top Performers</h2>
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg">Last 30 days</span>
            </div>
            {topPerformers.length > 0 ? (
              <div className="space-y-3">
                {topPerformers.map((performer, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-all duration-200 group border border-transparent hover:border-slate-200">
                    <div className="flex-shrink-0 relative">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                        index === 0 ? "bg-gradient-to-br from-amber-400 to-yellow-500 text-white" :
                        index === 1 ? "bg-gradient-to-br from-slate-300 to-slate-400 text-white" :
                        index === 2 ? "bg-gradient-to-br from-amber-600 to-amber-700 text-white" :
                        "bg-gradient-to-br from-indigo-500 to-blue-500 text-white"
                      }`}>
                        {performer.employeeName.charAt(0)}
                      </div>
                      {index < 3 && (
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-md">
                          <span className="text-xs font-bold">{index + 1}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                        {performer.employeeName}
                      </h3>
                      <p className="text-xs text-slate-500">{performer.department}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-lg font-bold text-emerald-600">{performer.attendanceRate.toFixed(1)}%</div>
                        <div className="text-xs text-slate-500">{performer.presentDays}/{performer.totalDays} days</div>
                      </div>
                      <div className="w-16">
                        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${performer.attendanceRate}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </div>
                <p className="text-slate-500 text-sm">No attendance data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-6 bg-white rounded-2xl shadow-lg border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Recent Activity</h2>
            <span className="text-xs font-medium text-slate-500">Today's attendance</span>
          </div>
          {recentActivity.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recentActivity.map((activity, index) => (
                <div key={index} className="activity-item flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all duration-200">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activity.status === "Present" ? "bg-emerald-500 shadow-lg shadow-emerald-500/50" : "bg-rose-500 shadow-lg shadow-rose-500/50"}`}></div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 truncate">{activity.employeeName}</h3>
                    <p className="text-xs text-slate-500">{activity.department}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-slate-500">{activity.time}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${activity.status === "Present" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                      {activity.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-slate-500 text-sm">No attendance marked today</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mt-6 bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 rounded-2xl shadow-lg p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-5 rounded-full -ml-24 -mb-24"></div>
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-2">Ready to make hiring simple?</h2>
            <p className="text-blue-100 mb-6">Quick access to essential HRMS features</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button onClick={() => (window.location.href = "/add-employee")} className="bg-white bg-opacity-10 hover:bg-opacity-20 backdrop-blur-sm rounded-xl p-5 text-left transition-all duration-200 border border-white border-opacity-20 hover:border-opacity-30 group">
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
                <h3 className="font-bold text-lg mb-1">Add Employee</h3>
                <p className="text-sm text-blue-100">Add new team members</p>
              </button>

              <button onClick={() => (window.location.href = "/attendance")} className="bg-white bg-opacity-10 hover:bg-opacity-20 backdrop-blur-sm rounded-xl p-5 text-left transition-all duration-200 border border-white border-opacity-20 hover:border-opacity-30 group">
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <h3 className="font-bold text-lg mb-1">Mark Attendance</h3>
                <p className="text-sm text-blue-100">Record employee presence</p>
              </button>

              <button onClick={() => (window.location.href = "/reports")} className="bg-white bg-opacity-10 hover:bg-opacity-20 backdrop-blur-sm rounded-xl p-5 text-left transition-all duration-200 border border-white border-opacity-20 hover:border-opacity-30 group">
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="font-bold text-lg mb-1">View Reports</h3>
                <p className="text-sm text-blue-100">Generate insights</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}