import React, { useState, useEffect } from "react";
import {
  User,
  Plus,
  Search,
  Edit,
  Trash2,
  LogOut,
  Users,
  Briefcase,
  TrendingUp,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

export default function EmployeeManagement() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState("");
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState({
    employeeId: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    department: "",
    position: "",
    salary: "",
    status: "Active",
    address: "",
    dateOfBirth: "",
  });
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      setToken(savedToken);
      setIsLoggedIn(true);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchEmployees();
      fetchStats();
    }
  }, [isLoggedIn]);

  const fetchEmployees = async () => {
    try {
      const res = await fetch(`${API_URL}/api/employees`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setEmployees(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL}/api/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async () => {
    try {
      const endpoint = isRegistering
        ? "/api/admin/register"
        : "/api/admin/login";

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isRegistering
            ? { ...loginData, email: `${loginData.username}@admin.com` }
            : loginData
        ),
      });

      const data = await res.json();

      if (res.ok) {
        if (!isRegistering) {
          setToken(data.token);
          localStorage.setItem("token", data.token);
          setIsLoggedIn(true);
        } else {
          alert("Registration successful! Please login.");
          setIsRegistering(false);
        }
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setToken("");
  };

  const handleSubmit = async () => {
    try {
      const url = editingEmployee
        ? `${API_URL}/api/employees/${editingEmployee._id}`
        : `${API_URL}/api/employees`;
      const method = editingEmployee ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        fetchEmployees();
        fetchStats();
        resetForm();
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      try {
        await fetch(`${API_URL}/api/employees/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        fetchEmployees();
        fetchStats();
      } catch (err) {
        alert("Error: " + err.message);
      }
    }
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setFormData({
      employeeId: employee.employeeId,
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      phone: employee.phone,
      department: employee.department,
      position: employee.position,
      salary: employee.salary,
      status: employee.status,
      address: employee.address || "",
      dateOfBirth: employee.dateOfBirth
        ? employee.dateOfBirth.split("T")[0]
        : "",
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      employeeId: "",
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      department: "",
      position: "",
      salary: "",
      status: "Active",
      address: "",
      dateOfBirth: "",
    });
    setEditingEmployee(null);
    setShowForm(false);
  };

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isLoggedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-xl">
          <div className="flex items-center justify-center mb-6">
            <Users className="w-12 h-12 text-indigo-600" />
          </div>
          <h1 className="mb-8 text-3xl font-bold text-center text-gray-800">
            {isRegistering ? "Register Admin" : "Employee Management"}
          </h1>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Username"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={loginData.username}
              onChange={(e) =>
                setLoginData({ ...loginData, username: e.target.value })
              }
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={loginData.password}
              onChange={(e) =>
                setLoginData({ ...loginData, password: e.target.value })
              }
              onKeyPress={(e) => e.key === "Enter" && handleLogin()}
            />
            <button
              onClick={handleLogin}
              className="w-full py-3 font-semibold text-white transition bg-indigo-600 rounded-lg hover:bg-indigo-700"
            >
              {isRegistering ? "Register" : "Login"}
            </button>
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              className="w-full text-sm text-indigo-600 hover:text-indigo-700"
            >
              {isRegistering
                ? "Already have an account? Login"
                : "Need an account? Register"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* --- HEADER --- */}
      <header className="text-white bg-indigo-600 shadow-lg">
        <div className="container flex items-center justify-between px-4 py-4 mx-auto">
          <div className="flex items-center space-x-2">
            <Users className="w-8 h-8" />
            <h1 className="text-2xl font-bold">Employee Management System</h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center px-4 py-2 space-x-2 transition bg-indigo-700 rounded-lg hover:bg-indigo-800"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <div className="container px-4 py-8 mx-auto">
        {/* --- STATS --- */}
        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-3">
          <div className="p-6 bg-white rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Employees</p>
                <p className="text-3xl font-bold text-gray-800">
                  {stats.totalEmployees || 0}
                </p>
              </div>
              <Users className="w-12 h-12 text-indigo-600" />
            </div>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Employees</p>
                <p className="text-3xl font-bold text-green-600">
                  {stats.activeEmployees || 0}
                </p>
              </div>
              <TrendingUp className="w-12 h-12 text-green-600" />
            </div>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Departments</p>
                <p className="text-3xl font-bold text-purple-600">
                  {stats.departments?.length || 0}
                </p>
              </div>
              <Briefcase className="w-12 h-12 text-purple-600" />
            </div>
          </div>
        </div>

        {/* --- ACTIONS --- */}
        <div className="p-6 mb-8 bg-white rounded-lg shadow-md">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute w-5 h-5 text-gray-400 left-3 top-3" />
              <input
                type="text"
                placeholder="Search employees..."
                className="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center justify-center px-6 py-2 space-x-2 text-white transition bg-indigo-600 rounded-lg hover:bg-indigo-700"
            >
              <Plus className="w-5 h-5" />
              <span>Add Employee</span>
            </button>
          </div>
        </div>

        {/* --- EMPLOYEE FORM --- */}
        {showForm && (
          <div className="p-6 mb-8 bg-white rounded-lg shadow-md">
            <h2 className="mb-4 text-xl font-bold">
              {editingEmployee ? "Edit Employee" : "Add New Employee"}
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <input
                type="text"
                placeholder="Employee ID"
                className="px-4 py-2 border border-gray-300 rounded-lg"
                value={formData.employeeId}
                onChange={(e) =>
                  setFormData({ ...formData, employeeId: e.target.value })
                }
              />

              <input
                type="text"
                placeholder="First Name"
                className="px-4 py-2 border border-gray-300 rounded-lg"
                value={formData.firstName}
                onChange={(e) =>
                  setFormData({ ...formData, firstName: e.target.value })
                }
              />

              <input
                type="text"
                placeholder="Last Name"
                className="px-4 py-2 border border-gray-300 rounded-lg"
                value={formData.lastName}
                onChange={(e) =>
                  setFormData({ ...formData, lastName: e.target.value })
                }
              />

              <input
                type="email"
                placeholder="Email"
                className="px-4 py-2 border border-gray-300 rounded-lg"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />

              <input
                type="tel"
                placeholder="Phone"
                className="px-4 py-2 border border-gray-300 rounded-lg"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
              />

              <input
                type="text"
                placeholder="Department"
                className="px-4 py-2 border border-gray-300 rounded-lg"
                value={formData.department}
                onChange={(e) =>
                  setFormData({ ...formData, department: e.target.value })
                }
              />

              <input
                type="text"
                placeholder="Position"
                className="px-4 py-2 border border-gray-300 rounded-lg"
                value={formData.position}
                onChange={(e) =>
                  setFormData({ ...formData, position: e.target.value })
                }
              />

              <input
                type="number"
                placeholder="Salary"
                className="px-4 py-2 border border-gray-300 rounded-lg"
                value={formData.salary}
                onChange={(e) =>
                  setFormData({ ...formData, salary: e.target.value })
                }
              />

              <select
                className="px-4 py-2 border border-gray-300 rounded-lg"
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <input
                type="date"
                placeholder="Date of Birth"
                className="px-4 py-2 border border-gray-300 rounded-lg"
                value={formData.dateOfBirth}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfBirth: e.target.value })
                }
              />

              <input
                type="text"
                placeholder="Address"
                className="px-4 py-2 border border-gray-300 rounded-lg md:col-span-2"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
              />

              <div className="flex gap-4 md:col-span-2">
                <button
                  onClick={handleSubmit}
                  className="flex-1 py-2 text-white transition bg-indigo-600 rounded-lg hover:bg-indigo-700"
                >
                  {editingEmployee ? "Update Employee" : "Add Employee"}
                </button>

                <button
                  onClick={resetForm}
                  className="flex-1 py-2 text-gray-700 transition bg-gray-300 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- EMPLOYEE TABLE --- */}
        <div className="overflow-hidden bg-white rounded-lg shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-gray-500 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-gray-500 uppercase">Department</th>
                  <th className="px-6 py-3 text-left text-gray-500 uppercase">Position</th>
                  <th className="px-6 py-3 text-left text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {filteredEmployees.map((emp) => (
                  <tr key={emp._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">{emp.employeeId}</td>

                    <td className="px-6 py-4">
                      {emp.firstName} {emp.lastName}
                    </td>

                    <td className="px-6 py-4">{emp.email}</td>

                    <td className="px-6 py-4">{emp.department}</td>

                    <td className="px-6 py-4">{emp.position}</td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          emp.status === "Active"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 space-x-2">
                      <button
                        onClick={() => handleEdit(emp)}
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        <Edit className="inline w-5 h-5" />
                      </button>

                      <button
                        onClick={() => handleDelete(emp._id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="inline w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
