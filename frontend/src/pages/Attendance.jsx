import { useState, useEffect } from "react";
import API from "../api/api";

export default function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    employeeId: "",
    date: new Date().toISOString().split("T")[0],
    status: "Present",
  });
  const [loading, setLoading] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedEmployees, setSelectedEmployees] = useState([]);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoadingEmployees(true);
    try {
      const res = await API.get("/employees");
      setEmployees(res.data);
    } catch (err) {
      setError("Failed to load employees");
      console.error("Failed to fetch employees:", err);
    } finally {
      setLoadingEmployees(false);
    }
  };

  const filteredEmployees = employees.filter((emp) =>
    emp.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.employeeId) {
      setError("Please select an employee");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await API.post("/attendance", form);
      setSuccess(true);
      setForm({
        employeeId: "",
        date: new Date().toISOString().split("T")[0],
        status: "Present",
      });
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to mark attendance");
    } finally {
      setLoading(false);
    }
  };

  const submitBulkAttendance = async (e) => {
    e.preventDefault();

    if (!form.date) {
      setError("Please select a date");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const promises = [];

      // Mark selected employees with chosen status
      selectedEmployees.forEach((empId) => {
        promises.push(
          API.post("/attendance", {
            employeeId: empId,
            date: form.date,
            status: form.status,
          })
        );
      });

      // Mark unselected employees as Absent
      const unselectedEmployees = filteredEmployees
        .filter((emp) => !selectedEmployees.includes(emp._id))
        .map((emp) => emp._id);

      unselectedEmployees.forEach((empId) => {
        promises.push(
          API.post("/attendance", {
            employeeId: empId,
            date: form.date,
            status: "Absent",
          })
        );
      });

      await Promise.all(promises);

      setSuccess(true);
      setSelectedEmployees([]);
      setForm({
        employeeId: "",
        date: new Date().toISOString().split("T")[0],
        status: "Present",
      });

      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to mark bulk attendance");
    } finally {
      setLoading(false);
    }
  };

  const toggleEmployeeSelection = (empId) => {
    setSelectedEmployees((prev) =>
      prev.includes(empId) ? prev.filter((id) => id !== empId) : [...prev, empId]
    );
  };

  const selectAll = () => {
    if (selectedEmployees.length === filteredEmployees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(filteredEmployees.map((emp) => emp._id));
    }
  };

  const quickMarkAll = async (attendanceStatus) => {
    if (!form.date) {
      setError("Please select a date");
      return;
    }

    const confirmed = window.confirm(
      `Mark all ${filteredEmployees.length} employees as ${attendanceStatus} for ${form.date}?`
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      const promises = filteredEmployees.map((emp) =>
        API.post("/attendance", {
          employeeId: emp._id,
          date: form.date,
          status: attendanceStatus,
        })
      );

      await Promise.all(promises);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError("Failed to mark bulk attendance");
    } finally {
      setLoading(false);
    }
  };

  const selectedEmployee = employees.find((e) => e._id === form.employeeId);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Sora:wght@600;700;800&display=swap');
        * {
          font-family: 'Inter', sans-serif;
        }
        h1, h2, h3 {
          font-family: 'Sora', sans-serif;
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-3">Mark Attendance</h1>
            <p className="text-lg text-slate-600">
              Record employee presence for today
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="mb-6 flex justify-center gap-3">
            <button
              onClick={() => setBulkMode(false)}
              className={`px-6 py-2.5 rounded-xl font-semibold transition-all ${
                !bulkMode
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20"
                  : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
              }`}
            >
              Single Entry
            </button>
            <button
              onClick={() => setBulkMode(true)}
              className={`px-6 py-2.5 rounded-xl font-semibold transition-all ${
                bulkMode
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20"
                  : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
              }`}
            >
              Bulk Entry
            </button>
          </div>

          {loadingEmployees ? (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-slate-900 border-t-transparent"></div>
              <p className="mt-4 text-slate-600 font-medium">Loading employees...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Form Section */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                <h2 className="text-xl font-bold text-slate-900 mb-6">
                  {bulkMode ? "Bulk Attendance" : "Attendance Details"}
                </h2>

                {/* Success Message */}
                {success && (
                  <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-lg animate-in">
                    <div className="flex items-center">
                      <svg className="w-5 h-5 text-emerald-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <p className="text-emerald-800 font-medium">Attendance marked successfully!</p>
                    </div>
                  </div>
                )}

                {/* Error Message */}
                {error && (
                  <div className="mb-6 p-4 bg-rose-50 border-l-4 border-rose-500 rounded-r-lg">
                    <p className="text-rose-800">{error}</p>
                  </div>
                )}

                {!bulkMode ? (
                  /* Single Entry Form */
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Employee Selection */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">
                        Select Employee <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={form.employeeId}
                        onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent transition"
                      >
                        <option value="">Choose an employee</option>
                        {employees.map((emp) => (
                          <option key={emp._id} value={emp._id}>
                            {emp.fullName} ({emp.employeeId}) - {emp.department}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Date */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">
                        Date <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={form.date}
                        max={today}
                        onChange={(e) => setForm({ ...form, date: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent transition"
                      />
                    </div>

                    {/* Status */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-3">
                        Status <span className="text-rose-500">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {["Present", "Absent", "Half Day", "On Leave"].map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setForm({ ...form, status })}
                            className={`p-4 rounded-xl border-2 transition-all ${
                              form.status === status
                                ? status === "Present"
                                  ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                                  : status === "Absent"
                                  ? "border-rose-500 bg-rose-50 text-rose-900"
                                  : status === "Half Day"
                                  ? "border-amber-500 bg-amber-50 text-amber-900"
                                  : "border-blue-500 bg-blue-50 text-blue-900"
                                : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <div className="flex items-center justify-center gap-2">
                              <div
                                className={`w-3 h-3 rounded-full ${
                                  form.status === status
                                    ? status === "Present"
                                      ? "bg-emerald-500"
                                      : status === "Absent"
                                      ? "bg-rose-500"
                                      : status === "Half Day"
                                      ? "bg-amber-500"
                                      : "bg-blue-500"
                                    : "bg-slate-300"
                                }`}
                              ></div>
                              <span className="font-semibold text-sm">{status}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-3.5 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? "Marking Attendance..." : "Mark Attendance"}
                    </button>
                  </form>
                ) : (
                  /* Bulk Entry Form */
                  <form onSubmit={submitBulkAttendance} className="space-y-6">
                    {/* Info Banner */}
                    <div className="p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg">
                      <div className="flex gap-3">
                        <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-amber-900 mb-1">Bulk Mode Active</p>
                          <p className="text-sm text-amber-700">
                            Selected employees will be marked as <span className="font-semibold">{form.status}</span>. 
                            Unselected employees will automatically be marked as <span className="font-semibold">Absent</span>.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Date */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">
                        Date <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={form.date}
                        max={today}
                        onChange={(e) => setForm({ ...form, date: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent transition"
                      />
                    </div>

                    {/* Status */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">
                        Status <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent transition"
                      >
                        <option value="Present">Present</option>
                        <option value="Absent">Absent</option>
                        <option value="Half Day">Half Day</option>
                        <option value="On Leave">On Leave</option>
                      </select>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => quickMarkAll("Present")}
                        disabled={loading}
                        className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition disabled:opacity-50 font-medium text-sm"
                      >
                        Mark All Present
                      </button>
                      <button
                        type="button"
                        onClick={() => quickMarkAll("Absent")}
                        disabled={loading}
                        className="px-4 py-2 bg-rose-100 text-rose-700 rounded-lg hover:bg-rose-200 transition disabled:opacity-50 font-medium text-sm"
                      >
                        Mark All Absent
                      </button>
                    </div>

                    {/* Search */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">
                        Search Employees
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search by name, ID, or department..."
                          className="w-full px-4 py-3 pl-11 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent transition"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <svg className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                    </div>

                    {/* Employee List */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <div className="bg-slate-50 px-4 py-3 flex items-center justify-between border-b border-slate-200">
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedEmployees.length === filteredEmployees.length && filteredEmployees.length > 0}
                            onChange={selectAll}
                            className="w-4 h-4 text-slate-900 rounded focus:ring-slate-900"
                          />
                          <span className="ml-2 text-sm font-semibold text-slate-900">
                            Select All ({selectedEmployees.length}/{filteredEmployees.length})
                          </span>
                        </label>
                      </div>

                      <div className="max-h-80 overflow-y-auto">
                        {filteredEmployees.length === 0 ? (
                          <p className="p-4 text-center text-slate-500">No employees found</p>
                        ) : (
                          filteredEmployees.map((emp) => (
                            <label
                              key={emp._id}
                              className="flex items-center px-4 py-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition"
                            >
                              <input
                                type="checkbox"
                                checked={selectedEmployees.includes(emp._id)}
                                onChange={() => toggleEmployeeSelection(emp._id)}
                                className="w-4 h-4 text-slate-900 rounded focus:ring-slate-900"
                              />
                              <div className="ml-3 flex-1">
                                <p className="text-sm font-semibold text-slate-900">{emp.fullName}</p>
                                <p className="text-xs text-slate-500">
                                  {emp.employeeId} • {emp.department}
                                </p>
                              </div>
                            </label>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-3.5 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading
                        ? "Marking Attendance..."
                        : `Mark All ${filteredEmployees.length} Employee${
                            filteredEmployees.length !== 1 ? "s" : ""
                          }`}
                    </button>
                  </form>
                )}
              </div>

              {/* Preview Section */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                <h2 className="text-xl font-bold text-slate-900 mb-6">Preview</h2>

                {!bulkMode && selectedEmployee ? (
                  <div className="space-y-6">
                    {/* Employee Card */}
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                          {selectedEmployee.fullName.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-slate-900">{selectedEmployee.fullName}</h3>
                          <p className="text-sm text-slate-600">{selectedEmployee.email}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-200">
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Employee ID</p>
                          <p className="font-semibold text-slate-900">{selectedEmployee.employeeId}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Department</p>
                          <p className="font-semibold text-slate-900">{selectedEmployee.department}</p>
                        </div>
                      </div>
                    </div>

                    {/* Attendance Info */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                        <span className="text-sm font-medium text-slate-600">Date</span>
                        <span className="font-semibold text-slate-900">
                          {new Date(form.date).toLocaleDateString("en-US", {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                        <span className="text-sm font-medium text-slate-600">Status</span>
                        <span
                          className={`px-4 py-2 rounded-lg font-semibold ${
                            form.status === "Present"
                              ? "bg-emerald-100 text-emerald-700"
                              : form.status === "Absent"
                              ? "bg-rose-100 text-rose-700"
                              : form.status === "Half Day"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {form.status}
                        </span>
                      </div>
                    </div>

                    {/* Info Box */}
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                      <div className="flex gap-3">
                        <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-blue-900 mb-1">Quick Tip</p>
                          <p className="text-sm text-blue-700">
                            Attendance is being marked for{" "}
                            {new Date(form.date).toLocaleDateString("en-US", { month: "long", day: "numeric" })}.
                            Make sure the date and status are correct before submitting.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : bulkMode && selectedEmployees.length > 0 ? (
                  <div className="space-y-6">
                    {/* Bulk Summary */}
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                      <h3 className="text-lg font-bold text-slate-900 mb-4">Bulk Selection Summary</h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-slate-600">Total Employees</span>
                          <span className="font-bold text-slate-900 text-lg">{filteredEmployees.length}</span>
                        </div>
                        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                          <span className="text-sm font-medium text-slate-600">Date</span>
                          <span className="font-semibold text-slate-900 text-sm">
                            {new Date(form.date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-emerald-700">✓ Selected ({form.status})</span>
                          <span className="font-bold text-emerald-700 text-lg">{selectedEmployees.length}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-rose-700">✗ Unselected (Absent)</span>
                          <span className="font-bold text-rose-700 text-lg">{filteredEmployees.length - selectedEmployees.length}</span>
                        </div>
                      </div>
                    </div>

                    {/* Selected Employees Preview */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <p className="text-xs font-semibold text-slate-900 mb-3 uppercase">Selected Employees</p>
                      <div className="max-h-48 overflow-y-auto space-y-2">
                        {selectedEmployees.slice(0, 10).map((empId) => {
                          const emp = employees.find((e) => e._id === empId);
                          return emp ? (
                            <div key={empId} className="flex items-center gap-2 text-sm">
                              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xs">
                                {emp.fullName.charAt(0)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-slate-900 truncate">{emp.fullName}</p>
                                <p className="text-xs text-slate-500 truncate">{emp.department}</p>
                              </div>
                            </div>
                          ) : null;
                        })}
                        {selectedEmployees.length > 10 && (
                          <p className="text-xs text-slate-500 text-center pt-2">
                            +{selectedEmployees.length - 10} more employees
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Info Box */}
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                      <div className="flex gap-3">
                        <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-blue-900 mb-1">Bulk Operation</p>
                          <p className="text-sm text-blue-700">
                            Selected: {selectedEmployees.length} employee{selectedEmployees.length !== 1 ? "s" : ""} as{" "}
                            <span className="font-semibold">{form.status}</span><br/>
                            Unselected: {filteredEmployees.length - selectedEmployees.length} employee{(filteredEmployees.length - selectedEmployees.length) !== 1 ? "s" : ""} as{" "}
                            <span className="font-semibold">Absent</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                      <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <p className="text-slate-500 mb-2">
                      {bulkMode ? "No employees selected" : "No employee selected"}
                    </p>
                    <p className="text-sm text-slate-400">
                      {bulkMode ? "Select employees to see preview" : "Select an employee to see preview"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Stats Section */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Total Employees</p>
                  <p className="text-2xl font-bold text-slate-900">{employees.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-slate-600">{bulkMode ? "Selected" : "Active Today"}</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {bulkMode ? selectedEmployees.length : form.status === "Present" && form.employeeId ? "1" : "0"}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Today's Date</p>
                  <p className="text-xl font-bold text-slate-900">
                    {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Trusted By Section */}
          <div className="mt-8 bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <p className="text-center text-sm font-semibold text-slate-400 mb-4">TRUSTED BY 100+ COMPANIES</p>
            <div className="flex items-center justify-center gap-8 opacity-40 flex-wrap">
              <span className="text-lg font-bold text-slate-600">PELOTON</span>
              <span className="text-lg font-bold text-slate-600">LEVER</span>
              <span className="text-lg font-bold text-slate-600">GUSTO</span>
              <span className="text-lg font-bold text-slate-600">HIREVALUE</span>
              <span className="text-lg font-bold text-slate-600">ZAPIER</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}