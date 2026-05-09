"use client";

import API_BASE_URL from "@/lib/api";

import { useEffect, useState } from "react";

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

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import {
  SelectField,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  User,
  Users,
  Clock3,
  Shield,
  Plus,
  Mail,
  Building2,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import UserRoleSection from "@/components/UserRoleSection";

interface UserType {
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

export default function UsersPage() {
  const [pending, setPending] = useState<UserType[]>(
    []
  );

  const [employeesList, setEmployeesList] =
    useState<UserType[]>([]);

  const [editingUserId, setEditingUserId] =
    useState<string | null>(null);

  const [editedUser, setEditedUser] = useState<
    Partial<UserType>
  >({});

  const [departments, setDepartments] = useState<
    Department[]
  >([]);

  const [error, setError] = useState("");

  const [isAddUserOpen, setIsAddUserOpen] =
    useState(false);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    departmentId: "",
    role: "",
  });

  const hardcodedRoles: Role[] = [
    {
      id: "admin",
      name: "ADMIN",
    },

    {
      id: "manager",
      name: "MANAGER",
    },

    {
      id: "employee",
      name: "EMPLOYEE",
    },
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
        const [deptRes, usersRes, pendingRes] =
          await Promise.all([
            fetch(
              `${API_BASE_URL}/api/departments`,
              {
                headers: getAuthHeaders(),
              }
            ),

            fetch(`${API_BASE_URL}/api/users`, {
              headers: getAuthHeaders(),
            }),

            fetch(
              `${API_BASE_URL}/api/users/pending`,
              {
                headers: getAuthHeaders(),
              }
            ),
          ]);

        const deptData = await deptRes.json();

        const usersData = await usersRes.json();

        const pendingData = await pendingRes.json();

        setDepartments(deptData.departments || []);

        setPending(pendingData.users || []);

        setEmployeesList(
          usersData.users.filter(
            (u: UserType) => u.approved
          )
        );
      } catch {
        setError("Failed to load users.");
      }
    };

    fetchData();
  }, []);

  const admins = employeesList.filter(
  (u) => u.role === "ADMIN"
);

const managers = employeesList.filter(
  (u) => u.role === "MANAGER"
);

const employees = employeesList.filter(
  (u) => u.role === "EMPLOYEE"
);

  const handleAccept = async (userId: string) => {
    try {
      await fetch(
        `${API_BASE_URL}/api/users/approve/${userId}`,
        {
          method: "PATCH",
          headers: getAuthHeaders(),
        }
      );

      setPending((prev) =>
        prev.filter((u) => u.id !== userId)
      );
    } catch {
      setError("Failed to approve user.");
    }
  };

  const handleDecline = async (userId: string) => {
    try {
      await fetch(
        `${API_BASE_URL}/api/users/decline/${userId}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      setPending((prev) =>
        prev.filter((u) => u.id !== userId)
      );
    } catch {
      setError("Failed to decline user.");
    }
  };

  const handleSave = async (userId: string) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/users/update/${userId}`,
        {
          method: "PATCH",

          headers: getAuthHeaders(),

          body: JSON.stringify({
            departmentId:
              editedUser.departmentId,

            role: editedUser.role,
          }),
        }
      );

      const updatedUser = await res.json();

      setEmployeesList((prev) =>
        prev.map((u) =>
          u.id === userId
            ? updatedUser.user
            : u
        )
      );

      setEditingUserId(null);

      setEditedUser({});
    } catch {
      setError("Failed to save user.");
    }
  };

  const handleDelete = async (userId: string) => {
    try {
      await fetch(
        `${API_BASE_URL}/api/users/delete/${userId}`,
        {
          method: "DELETE",

          headers: getAuthHeaders(),
        }
      );

      setEmployeesList((prev) =>
        prev.filter((u) => u.id !== userId)
      );
    } catch {
      setError("Failed to delete user.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FE] p-6">
      {/* HEADER */}

      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-500">
            User Administration
          </p>

          <h1 className="mt-2 text-4xl font-bold text-gray-800">
            Manage Users
          </h1>

          <p className="mt-2 text-gray-500">
            Manage employees, managers and
            pending user approvals.
          </p>
        </div>

        <Dialog
          open={isAddUserOpen}
          onOpenChange={setIsAddUserOpen}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add User
            </Button>
          </DialogTrigger>

          <DialogContent className="rounded-3xl border-none bg-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-gray-800">
                Create User
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-5 py-4">
              <div>
                <Label>Name</Label>

                <Input
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      name: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <Label>Email</Label>

                <Input
                  type="email"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      email: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <Label>Password</Label>

                <Input
                  type="password"
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      password: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <Label>Department</Label>

                <SelectField
                  value={newUser.departmentId}
                  onValueChange={(val) =>
                    setNewUser({
                      ...newUser,
                      departmentId: val,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>

                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem
                        key={dept.id}
                        value={dept.id}
                      >
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </SelectField>
              </div>

              <div>
                <Label>Role</Label>

                <SelectField
                  value={newUser.role}
                  onValueChange={(val) =>
                    setNewUser({
                      ...newUser,
                      role: val,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Role" />
                  </SelectTrigger>

                  <SelectContent>
                    {hardcodedRoles.map((role) => (
                      <SelectItem
                        key={role.id}
                        value={role.name}
                      >
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </SelectField>
              </div>
            </div>

            <DialogFooter>
              <Button>Create User</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* STATS */}

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">
                Total Users
              </p>

              <h2 className="mt-2 text-4xl font-bold text-gray-800">
                {employeesList.length}
              </h2>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100">
              <Users className="h-8 w-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">
                Pending Requests
              </p>

              <h2 className="mt-2 text-4xl font-bold text-gray-800">
                {pending.length}
              </h2>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100">
              <Clock3 className="h-8 w-8 text-amber-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">
                Departments
              </p>

              <h2 className="mt-2 text-4xl font-bold text-gray-800">
                {departments.length}
              </h2>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-100">
              <Building2 className="h-8 w-8 text-cyan-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* CONTENT */}

      <div className=" flex flex-col md:flex-row  gap-6">
        {/* USERS */}

  <div className="flex flex-col flex-2 gap-6">
    <UserRoleSection
    title="Administrators"
    role="ADMIN"
    users={admins}
    departments={departments}
    hardcodedRoles={hardcodedRoles}
    editingUserId={editingUserId}
    editedUser={editedUser}
    setEditedUser={setEditedUser}
    setEditingUserId={setEditingUserId}
    handleSave={handleSave}
    handleDelete={handleDelete}
  />

  <UserRoleSection
    title="Managers"
    role="MANAGER"
    users={managers}
    departments={departments}
    hardcodedRoles={hardcodedRoles}
    editingUserId={editingUserId}
    editedUser={editedUser}
    setEditedUser={setEditedUser}
    setEditingUserId={setEditingUserId}
    handleSave={handleSave}
    handleDelete={handleDelete}
  />

  <UserRoleSection
    title="Employees"
    role="EMPLOYEE"
    users={employees}
    departments={departments}
    hardcodedRoles={hardcodedRoles}
    editingUserId={editingUserId}
    editedUser={editedUser}
    setEditedUser={setEditedUser}
    setEditingUserId={setEditingUserId}
    handleSave={handleSave}
    handleDelete={handleDelete}
  />
  </div>
  


        {/* PENDING */}

        <div className="flex-1">
          <Card>
            <CardContent className="p-0">
              <div className="border-b border-gray-100 px-6 py-5">
                <h2 className="text-2xl font-bold text-gray-800">
                  Pending Requests
                </h2>
              </div>

              <div className="space-y-4 p-6">
                {pending.length === 0 ? (
                  <div className="rounded-2xl bg-gray-50 p-8 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />

                    <p className="mt-4 text-sm text-gray-500">
                      No pending approvals.
                    </p>
                  </div>
                ) : (
                  pending.map((user) => (
                    <div
                      key={user.id}
                      className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100">
                          <User className="h-5 w-5 text-amber-600" />
                        </div>

                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-800">
                            {user.name}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            {user.email}
                          </p>

                          <div className="mt-4 flex gap-2">
                            <Button
                              size="sm"
                              onClick={() =>
                                handleAccept(
                                  user.id
                                )
                              }
                            >
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Approve
                            </Button>

                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() =>
                                handleDecline(
                                  user.id
                                )
                              }
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {error && (
        <div className="fixed bottom-5 right-5 rounded-2xl bg-red-500 px-5 py-3 text-sm font-medium text-white shadow-xl">
          {error}
        </div>
      )}
    </div>
  );
}