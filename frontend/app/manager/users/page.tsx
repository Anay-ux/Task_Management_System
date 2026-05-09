/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import API_BASE_URL from "@/lib/api";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  SelectField,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  User as UserIcon,
  Shield,
  Mail,
  Building,
  Plus,
  Trash2,
  CheckCircle2,
  Users,
} from "lucide-react";

interface User {
  department: string | { name: string };
  approved: boolean;
  id: string;
  name: string;
  email: string;
  departmentId: string | null;
  role: string;
}

interface Department {
  id: string;
  name: string;
}

interface Role {
  id: string;
  name: string;
}

export default function UsersTab() {
  const [employeesList, setEmployeesList] = useState<User[]>([]);
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editedUser, setEditedUser] = useState<Partial<User>>({});
  const [departments, setDepartments] = useState<Department[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [error, setError] = useState<string>("");

  // Add User State
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [managerDeptId, setManagerDeptId] = useState<string>("");
  const [managerDeptName, setManagerDeptName] = useState<string>("");
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    departmentId: "",
    role: "EMPLOYEE",
  });

  const hardcodedRoles: Role[] = [
    { id: "admin_role_id", name: "ADMIN" },
    { id: "employee_role_id", name: "EMPLOYEE" },
    { id: "manager_role_id", name: "MANAGER" },
  ];

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deptRes, usersRes, meRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/departments`, {
            headers: getAuthHeaders(),
          }),
          fetch(`${API_BASE_URL}/api/users`, { headers: getAuthHeaders() }),
          fetch(`${API_BASE_URL}/api/users/me`, {
            headers: getAuthHeaders(),
          }),
        ]);

        if (!deptRes.ok || !usersRes.ok || !meRes.ok)
          throw new Error("One or more fetches failed");

        const deptData = await deptRes.json();
        const usersData = await usersRes.json();
        const meData = await meRes.json();

        setDepartments(deptData.departments || []);
        if (meData?.departmentId) {
          setManagerDeptId(meData.departmentId);
          setNewUser((prev) => ({
            ...prev,
            departmentId: meData.departmentId,
          }));
          const dept = deptData.departments?.find(
            (d: Department) => d.id === meData.departmentId,
          );
          if (dept) setManagerDeptName(dept.name);
        }

        setEmployeesList(usersData.users.filter((u: User) => u.approved));
        setError("");
      } catch (err) {
        console.error(err);
        setError("Failed to load data.");
      }
    };

    fetchData();
  }, []);

  const handleSave = async (userId: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/update/${userId}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          departmentId: editedUser.departmentId,
          role: editedUser.role,
        }),
      });

      if (!res.ok) throw new Error("Failed to save user.");

      const updatedUser = await res.json();
      setEmployeesList((prev) =>
        prev.map((u) => (u.id === userId ? updatedUser.user : u)),
      );

      setEditingUserId(null);
      setEditedUser({});
    } catch (err) {
      setError("Error saving user.");
    }
  };

  const handleDelete = async (userId: string) => {
    try {
      await fetch(`${API_BASE_URL}/api/users/delete/${userId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      setEmployeesList((prev) => prev.filter((u) => u.id !== userId));
    } catch {
      setError("Error deleting user.");
    }
  };

  const handleAddUser = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/create`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(newUser),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to create user");
      }

      const createdUser = await res.json();
      setEmployeesList((prev) => [...prev, createdUser]);
      setIsAddUserOpen(false);
      setNewUser({
        name: "",
        email: "",
        password: "",
        departmentId: managerDeptId, // Reset to manager's dept
        role: "EMPLOYEE",
      });
      setError("");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Error creating user.");
      }
    }
  };

  return (
    <div className="min-h-screen p-5 bg-[#f5f7fb] text-gray-900">
      {/* PAGE HEADER */}
      <div className="rounded-[32px] border border-gray-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-8 xl:flex-row xl:items-start xl:justify-between">
          {/* LEFT */}
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">
              Manager Panel
            </p>

            <h1 className="text-4xl font-black tracking-tight text-gray-900">
              Team Members
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-500">
              Manage employees, monitor access roles, and organize department
              level operations efficiently.
            </p>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-wrap gap-4">
            <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
              <DialogTrigger asChild>
                <Button className="h-14 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-8 text-base font-bold text-white shadow-lg shadow-indigo-200 transition-all hover:-translate-y-1">
                  <Plus className="mr-2 h-5 w-5" />
                  Add User
                </Button>
              </DialogTrigger>

              {/* MODAL */}
              <DialogContent className="max-w-5xl overflow-hidden rounded-[32px] border-0 bg-white p-0 shadow-[0_30px_80px_rgba(0,0,0,0.25)]">
                {/* HEADER */}
                <DialogHeader className="border-b border-gray-100 px-8 py-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <DialogTitle className="text-3xl font-black text-gray-900">
                        Create New User
                      </DialogTitle>

                      <p className="mt-1 text-sm text-gray-500">
                        Add employees to your department and assign operational
                        access.
                      </p>
                    </div>
                  </div>
                </DialogHeader>

                {/* BODY */}
                <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.55fr] ">
                  {/* LEFT */}
                  <div className="space-y-5 p-8">
                    {/* NAME */}
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">
                        Full Name
                      </Label>

                      <Input
                        value={newUser.name}
                        onChange={(e) =>
                          setNewUser({
                            ...newUser,
                            name: e.target.value,
                          })
                        }
                        placeholder="Enter employee name"
                        className="h-12 rounded-2xl border-gray-200 bg-gray-50 px-4"
                      />
                    </div>

                    {/* EMAIL */}
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">
                        Email Address
                      </Label>

                      <Input
                        type="email"
                        value={newUser.email}
                        onChange={(e) =>
                          setNewUser({
                            ...newUser,
                            email: e.target.value,
                          })
                        }
                        placeholder="employee@company.com"
                        className="h-12 rounded-2xl border-gray-200 bg-gray-50 px-4"
                      />
                    </div>

                    {/* PASSWORD */}
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">
                        Password
                      </Label>

                      <Input
                        type="password"
                        value={newUser.password}
                        onChange={(e) =>
                          setNewUser({
                            ...newUser,
                            password: e.target.value,
                          })
                        }
                        placeholder="Create secure password"
                        className="h-12 rounded-2xl border-gray-200 bg-gray-50 px-4"
                      />
                    </div>
                  </div>

                  {/* RIGHT */}
                  <div className="flex flex-col border-l border-gray-100 bg-gradient-to-b from-[#F8FAFF] to-[#EEF4FF] p-6">
                    {/* TOP */}
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Access Settings
                      </h3>

                      <p className="mt-1 text-sm leading-6 text-gray-500">
                        Access is restricted to your department.
                      </p>
                    </div>

                    {/* SETTINGS */}
                    <div className="mt-6 space-y-4">
                      {/* DEPARTMENT */}
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">
                          Department
                        </Label>

                        <Input
                          value={managerDeptName}
                          disabled
                          className="h-12 rounded-2xl border-gray-200 bg-white px-4 font-semibold text-gray-700"
                        />
                      </div>

                      {/* ROLE */}
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">
                          Role
                        </Label>

                        <Input
                          value="EMPLOYEE"
                          disabled
                          className="h-12 rounded-2xl border-gray-200 bg-white px-4 font-semibold text-gray-700"
                        />
                      </div>
                    </div>

                    {/* INFO */}
                    <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                          <Shield className="h-5 w-5 text-blue-600" />
                        </div>

                        <div>
                          <h4 className="text-sm font-bold text-blue-900">
                            Restricted Access
                          </h4>

                          <p className="mt-1 text-sm leading-5 text-blue-700">
                            Managers can only create employees inside their own
                            department.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* BUTTONS */}
                    <div className="mt-6 flex items-center justify-end gap-3 border-t border-blue-100 pt-5">
                      <Button
                        variant="outline"
                        className="h-11 rounded-xl px-5"
                        onClick={() => setIsAddUserOpen(false)}
                      >
                        Cancel
                      </Button>

                      <Button
                        onClick={handleAddUser}
                        className="h-11 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 font-semibold text-white shadow-lg shadow-indigo-200"
                      >
                        Create User
                      </Button>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* STATS */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* TOTAL */}
          <div className="rounded-3xl border border-gray-100 bg-[#fafbff] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Total Employees
                </p>

                <h2 className="mt-3 text-4xl font-black text-gray-900">
                  {employeesList.length}
                </h2>
              </div>

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100">
                <Users className="h-8 w-8 text-indigo-600" />
              </div>
            </div>
          </div>

          {/* APPROVED */}
          <div className="rounded-3xl border border-gray-100 bg-[#fafbff] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Approved Users
                </p>

                <h2 className="mt-3 text-4xl font-black text-emerald-600">
                  {employeesList.filter((u) => u.approved).length}
                </h2>
              </div>

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100">
                <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              </div>
            </div>
          </div>

          {/* DEPARTMENT */}
          <div className="rounded-3xl border border-gray-100 bg-[#fafbff] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Department
                </p>

                <h2 className="mt-3 text-2xl font-black text-blue-700">
                  {managerDeptName || "Loading"}
                </h2>
              </div>

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100">
                <Building className="h-8 w-8 text-blue-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* EMPLOYEES SECTION */}
      <div className="mt-8">
        <Card className="overflow-hidden rounded-[32px] border-0 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)]">
          {/* HEADER */}
          <CardHeader className="border-b border-gray-100 px-8 py-7">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <CardTitle className="text-3xl font-black text-gray-900">
                  Employees Directory
                </CardTitle>

                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  View and manage all approved department employees.
                </p>
              </div>

              <div className="rounded-2xl bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-700">
                {employeesList.length} Active Members
              </div>
            </div>
          </CardHeader>

          {/* BODY */}
          <CardContent className="p-8">
            {employeesList.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {employeesList.map((user) => (
                  <motion.div
                    layout
                    key={user.id}
                    className="group rounded-[28px] border border-gray-100 bg-[#fafbff] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
                  >
                    {editingUserId === user.id ? (
                      <div className="space-y-5">
                        {/* TOP */}
                        <div className="flex items-center gap-4">
                          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100">
                            <UserIcon className="h-8 w-8 text-indigo-600" />
                          </div>

                          <div>
                            <h3 className="text-xl font-bold text-gray-900">
                              {user.name}
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                              {user.email}
                            </p>
                          </div>
                        </div>

                        {/* EDIT FORM */}
                        <div className="grid grid-cols-1 gap-4">
                          <Input
                            value={managerDeptName}
                            disabled
                            className="h-12 rounded-2xl border-gray-200 bg-white"
                          />

                          <SelectField
                            value={editedUser.role || ""}
                            onValueChange={(val) =>
                              setEditedUser({
                                ...editedUser,
                                role: val,
                              })
                            }
                          >
                            <SelectTrigger className="h-12 rounded-2xl border-gray-200 bg-white">
                              <SelectValue placeholder="Select Role" />
                            </SelectTrigger>

                            <SelectContent>
                              {hardcodedRoles
                                .filter((r) => r.name !== "ADMIN")
                                .map((role) => (
                                  <SelectItem key={role.id} value={role.name}>
                                    {role.name}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </SelectField>
                        </div>

                        {/* ACTIONS */}
                        <div className="flex gap-3 pt-2">
                          <Button
                            onClick={() => setEditingUserId(null)}
                            className="flex-1 rounded-2xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                          >
                            Cancel
                          </Button>

                          <Button
                            onClick={() => handleDelete(user.id)}
                            className="rounded-2xl bg-red-50 px-5 text-red-600 hover:bg-red-100"
                          >
                            <Trash2 className="h-5 w-5" />
                          </Button>

                          <Button
                            onClick={() => handleSave(user.id)}
                            className="flex-1 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white"
                          >
                            Save Changes
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-6">
                        {/* TOP */}
                        <div className="flex items-start justify-between gap-5">
                          <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-100">
                              <UserIcon className="h-8 w-8 text-indigo-600" />
                            </div>

                            <div>
                              <h3 className="text-xl font-bold text-gray-900">
                                {user.name}
                              </h3>

                              <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                                <Mail className="h-4 w-4" />
                                {user.email}
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              setEditingUserId(user.id);
                              setEditedUser({
                                departmentId: user.departmentId || "",
                                role: user.role || "",
                              });
                            }}
                            className="rounded-2xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-600 transition-all hover:border-indigo-200 hover:bg-indigo-50"
                          >
                            Edit
                          </button>
                        </div>

                        {/* META */}
                        <div className="flex flex-wrap gap-3">
                          <div className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700">
                            <Building className="h-4 w-4 text-gray-400" />

                            {user.department &&
                            typeof user.department === "object"
                              ? user.department.name
                              : user.department || "No Department"}
                          </div>

                          <div className="flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
                            <Shield className="h-4 w-4" />
                            {user.role}
                          </div>

                          <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" />
                            Approved
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-gray-200 bg-gray-50 p-16 text-center">
                <Users className="mx-auto h-14 w-14 text-gray-300" />

                <h3 className="mt-5 text-xl font-bold text-gray-700">
                  No Employees Found
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Employees will appear here once added.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ERROR TOAST */}
      {error && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl bg-red-600 px-5 py-4 text-sm font-semibold text-white shadow-2xl">
          {error}
        </div>
      )}
    </div>
  );
}
