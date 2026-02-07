import { useState } from "react";
import API from "../api/api";

export default function AddEmployee() {
  const [form, setForm] = useState({
    employeeId: "",
    fullName: "",
    email: "",
    department: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const departments = [
    "Engineering",
    "Human Resources",
    "Marketing",
    "Sales",
    "Finance",
    "Operations",
    "Customer Support",
    "Product",
    "Design",
  ];

  const validateForm = () => {
    const newErrors = {};
    
    if (!form.employeeId.trim()) {
      newErrors.employeeId = "Employee ID is required";
    }
    
    if (!form.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (form.fullName.trim().length < 2) {
      newErrors.fullName = "Name must be at least 2 characters";
    }
    
    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    if (!form.department) {
      newErrors.department = "Please select a department";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
    
    if (success) {
      setSuccess(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      await API.post("/employees", form);
      setSuccess(true);
      setForm({ employeeId: "", fullName: "", email: "", department: "" });
      
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || "Failed to add employee. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({ employeeId: "", fullName: "", email: "", department: "" });
    setErrors({});
    setSuccess(false);
  };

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
        div{
        color:black;
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12 px-6">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-3">Add New Employee</h1>
            <p className="text-lg text-slate-600">
              Connect with standout candidates through curated details
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-lg">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-emerald-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <p className="text-emerald-800 font-medium">Employee added successfully!</p>
                </div>
              </div>
            )}

            {/* Error Message */}
            {errors.submit && (
              <div className="mb-6 p-4 bg-rose-50 border-l-4 border-rose-500 rounded-r-lg">
                <p className="text-rose-800">{errors.submit}</p>
              </div>
            )}

            <form onSubmit={submit} className="space-y-6">
              {/* Employee ID */}
              <div>
                <label htmlFor="employeeId" className="block text-sm font-semibold text-slate-900 mb-2">
                  Employee ID <span className="text-rose-500">*</span>
                </label>
                <input
                  id="employeeId"
                  name="employeeId"
                  type="text"
                  placeholder="e.g., EMP001"
                  onChange={handleChange}
                  value={form.employeeId}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent transition ${
                    errors.employeeId ? "border-rose-500 bg-rose-50" : "border-slate-200 bg-white"
                  }`}
                />
                {errors.employeeId && (
                  <p className="mt-2 text-sm text-rose-600">{errors.employeeId}</p>
                )}
              </div>

              {/* Full Name */}
              <div>
                <label htmlFor="fullName" className="block text-sm font-semibold text-slate-900 mb-2">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="e.g., John Doe"
                  onChange={handleChange}
                  value={form.fullName}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent transition ${
                    errors.fullName ? "border-rose-500 bg-rose-50" : "border-slate-200 bg-white"
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-2 text-sm text-rose-600">{errors.fullName}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-slate-900 mb-2">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="e.g., john.doe@company.com"
                  onChange={handleChange}
                  value={form.email}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent transition ${
                    errors.email ? "border-rose-500 bg-rose-50" : "border-slate-200 bg-white"
                  }`}
                />
                {errors.email && (
                  <p className="mt-2 text-sm text-rose-600">{errors.email}</p>
                )}
              </div>

              {/* Department */}
              <div>
                <label htmlFor="department" className="block text-sm font-semibold text-slate-900 mb-2">
                  Department <span className="text-rose-500">*</span>
                </label>
                <select
                  id="department"
                  name="department"
                  onChange={handleChange}
                  value={form.department}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent transition ${
                    errors.department ? "border-rose-500 bg-rose-50" : "border-slate-200 bg-white"
                  }`}
                >
                  <option value="">Select a department</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {errors.department && (
                  <p className="mt-2 text-sm text-rose-600">{errors.department}</p>
                )}
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-3.5 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Adding..." : "Add Employee"}
                </button>
                
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={loading}
                  className="px-6 py-3.5 border-2 border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Reset
                </button>
              </div>
            </form>


          </div>
        </div>
      </div>
    </>
  );
}