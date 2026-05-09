"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import {
  SelectContent,
  SelectField,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import MultiSelect from "@/components/MultiSelect";
import ClientTaskDetail from "@/components/ClientTaskDetail";
import API_BASE_URL from "@/lib/api";

import { Plus, X, BriefcaseBusiness, Activity,  TriangleAlert, CheckCircle2} from "lucide-react";

interface UserResponse {
  id: string;
  name: string;
  email: string;
  departmentId: string | null;
  role?: string;
  approved?: boolean;
}

interface User {
  id: string;
  name: string;
  email: string;
  departmentId: string | null;
  departmentName?: string;
  approved?: boolean;
  role?: string;
}

interface Task {
  priority: { code: string; name: string; color: string };
  id: string;
  readableId?: number;
  title: string;
  description: string;
  assignees?: { name: string; id: string }[];
  assignedBy?: { name: string; id: string };
  deadline: string;
  status?: string; // Added status for filtering
  department?: string; // Added for filtering convenience
  departmentId?: string;
  createdAt?: string;
}

// interface PendingUser extends User {
//   role: string;
// }

interface Department {
  id: string;
  name: string;
}
type Priority = {
  id: number;
  code: string;
  name: string;
  color: string;
};
type DashboardAggregates = {
  total: number;
  active: number;
  delayed: number;
  completed: number;
};

const DashboardPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [selectedDeptId, setSelectedDeptId] = useState("");
  const [managerDeptName, setManagerDeptName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Add Department State
  const [isAddDeptModalOpen, setIsAddDeptModalOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState("");
  const [deptError, setDeptError] = useState("");
  const [deptSuccess, setDeptSuccess] = useState("");

  // Data State
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [backendDelayedTasks, setBackendDelayedTasks] = useState<Task[]>([]);

  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  // const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);

  // Loading & Error States
  const [isModalDataLoading, setIsModalDataLoading] = useState(true);
  const [modalFetchError, setModalFetchError] = useState<string | null>(null);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [priorities, setPriorities] = useState<Priority[]>([]);
  const [selectedPriorityId, setSelectedPriorityId] = useState<number | null>(
    null,
  );
  const [nextTaskId, setNextTaskId] = useState<number | null>(null);

  // Filters State
  const [filterDept, setFilterDept] = useState<string>("All");
  const [filterUser, setFilterUser] = useState<string>("All");
  const [aggregates, setAggregates] = useState<DashboardAggregates>({
    total: 0,
    active: 0,
    delayed: 0,
    completed: 0,
  });

  useEffect(() => {
    const fetchUsersAndDepartments = async () => {
      setIsModalDataLoading(true);
      setModalFetchError(null);
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Authentication token not found.");

        const userResponse = await fetch(`${API_BASE_URL}/api/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!userResponse.ok) throw new Error("Failed to fetch users");
        const usersData = await userResponse.json();
        const usersArray: UserResponse[] = usersData.users || [];

        const mappedUsers: User[] = usersArray.map((user: UserResponse) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          departmentId: user.departmentId,
          role: user.role,
          approved: user.approved,
        }));
        setAllUsers(mappedUsers);

        const deptResponse = await fetch(`${API_BASE_URL}/api/departments`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!deptResponse.ok) throw new Error("Failed to fetch departments");
        const departmentsData = await deptResponse.json();
        setDepartments(departmentsData.departments || []);

        const priorityResponse = await fetch(`${API_BASE_URL}/api/priorities`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!priorityResponse.ok) throw new Error("Failed to fetch priorities");
        const priorityData = await priorityResponse.json();
        setPriorities(priorityData.priorities || []);

        const meResponse = await fetch(`${API_BASE_URL}/api/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!meResponse.ok) throw new Error("Failed to fetch current user");
        const meData = await meResponse.json();

        if (meData?.departmentId) {
          setSelectedDeptId(meData.departmentId);
          const dept = departmentsData.departments?.find((d: Department) => d.id === meData.departmentId);
          if (dept) setManagerDeptName(dept.name);
        }
      } catch (error: unknown) {
        console.error("Failed to fetch users/departments/priorities", error);
        setModalFetchError("Failed to load data.");
      } finally {
        setIsModalDataLoading(false);
      }
    };
    fetchUsersAndDepartments();
  }, []);

  const fetchTasks = async (filterUser: string, filterDept: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found.");
      const query = new URLSearchParams();
      query.set("limit", "3");
      if (filterUser !== "All") {
        query.set("userId", filterUser);
      } else if (filterDept !== "All") {
        query.set("departmentId", filterDept);
      }
      const res = await fetch(
        `${API_BASE_URL}/api/tasks/recentlimit?${query.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) throw new Error("Failed to fetch recent tasks");
      const data = await res.json();
      setRecentTasks(Array.isArray(data) ? data : (data.tasks ?? []));
    } catch (error: unknown) {
      console.error("Failed to fetch recent tasks", error);
    }
  };

  const fetchBackendDelayedTasks = async (
    filterUser: string,
    filterDept: string,
  ) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found.");
      const query = new URLSearchParams();
      query.set("limit", "3");
      if (filterUser !== "All") {
        query.set("userId", filterUser);
      } else if (filterDept !== "All") {
        query.set("departmentId", filterDept);
      }
      const res = await fetch(
        `${API_BASE_URL}/api/tasks/delayed?${query.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) throw new Error("Failed to fetch delayed tasks");
      const backendData = await res.json();
      setBackendDelayedTasks(
        Array.isArray(backendData) ? backendData : (backendData.tasks ?? []),
      );
    } catch (err: unknown) {
      console.error("Failed to fetch delayed tasks", err);
    }
  };

  const fetchDashboardAggregates = async (
    filterUser: string,
    filterDept: string,
  ) => {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("No Token");

    const query = new URLSearchParams();

    if (filterUser !== "All") {
      query.set("userId", filterUser);
    } else if (filterDept !== "All") {
      query.set("departmentId", filterDept);
    }

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/tasks/dashboard-aggregate?${query.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) throw new Error("Failed to fetch aggregates");
      return res.json();
    } catch (error) {
      console.error("Failed to fetch dashboard aggregates", error);
      return { total: 0, active: 0, delayed: 0, completed: 0 };
    }
  };

  useEffect(() => {
    fetchTasks(filterUser, filterDept);
    fetchBackendDelayedTasks(filterUser, filterDept);
    fetchDashboardAggregates(filterUser, selectedDeptId).then(setAggregates);
  }, [filterUser, filterDept, selectedDeptId]);

  useEffect(() => {
    setSelectedUserIds([]);
  }, [selectedDeptId]);

  useEffect(() => {
    document.body.style.overflow = selectedTaskId ? "hidden" : "";
  }, [selectedTaskId]);

  useEffect(() => {
    if (isModalOpen) {
      const fetchNextId = async () => {
        try {
          const token = localStorage.getItem("token");
          if (!token) return;
          const res = await fetch(`${API_BASE_URL}/api/tasks/next-id`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            setNextTaskId(data.nextId);
          }
        } catch (error) {
          console.error("Failed to fetch next task ID", error);
        }
      };
      fetchNextId();
    }
  }, [isModalOpen]);

  // --- FILTERING LOGIC ---
  const applyFilters = (tasks: Task[]) => {
    return tasks.filter((task) => {
      // Resolve Task Department ID
      let taskDeptId = task.departmentId;

      if (!taskDeptId && task.assignees && task.assignees.length > 0) {
        // Try to find department from the first assignee's ID in allUsers
        const firstAssigneeId = task.assignees[0].id;
        const assignedUser = allUsers.find((u) => u.id === firstAssigneeId);
        if (assignedUser?.departmentId) {
          taskDeptId = assignedUser.departmentId;
        }

        // Fallback: Check for nested department object from API in the assignee object
        if (!taskDeptId) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const rawTask = task as any;
          if (rawTask.assignees?.[0]?.department?.id) {
            taskDeptId = rawTask.assignees[0].department.id;
          }
        }
      }

      const matchesDept = filterDept === "All" || taskDeptId === filterDept;

      const matchesUser =
        filterUser === "All" ||
        task.assignees?.some((a) => a.id === filterUser);

      return matchesDept && matchesUser;
    });
  };

  const filteredRecentTasks = applyFilters(recentTasks);
  const filteredDelayedTasks = applyFilters(backendDelayedTasks);
  const totalTasks = aggregates.total;
  const activeTasks = aggregates.active;
  const delayedTasks = aggregates.delayed;
  const completedTasks = aggregates.completed;

  // Pie Chart Data
  const chartData = [
    { label: "Active", value: activeTasks, color: "#6366f1" }, // indigo-500
    { label: "Completed", value: completedTasks, color: "#10b981" }, // emerald-500
    { label: "Delayed", value: delayedTasks, color: "#f59e0b" }, // amber-500
  ].filter((d) => d.value > 0);

  const totalChartValue = chartData.reduce((acc, curr) => acc + curr.value, 0);
  let cumulativePercent = 0;

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const missingFields = [];
    if (!title) missingFields.push("Title");
    if (!description) missingFields.push("Description");
    if (!deadline) missingFields.push("Deadline");
    if (selectedUserIds.length === 0) missingFields.push("Assign To");
    if (!selectedDeptId) missingFields.push("Department");
    if (selectedPriorityId === null) missingFields.push("Priority");

    if (missingFields.length > 0) {
      setError(`Please fill in all fields: ${missingFields.join(", ")}`);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found.");
      const response = await fetch(`${API_BASE_URL}/api/tasks/assign`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          deadline,
          assignees: selectedUserIds,
          departmentId: selectedDeptId || null,
          priorityId: selectedPriorityId,
        }),
      });

      if (response.ok) {
        setSuccess("Task created successfully!");
        setTitle("");
        setDescription("");
        setDeadline("");
        setSelectedUserIds([]);
        setSelectedDeptId("");
        setSelectedPriorityId(null);
        setTimeout(() => setIsModalOpen(false), 1500);
        fetchTasks(filterUser, filterDept);
      } else {
        const data = await response.json();
        setError(data.message || "Failed to create task");
      }
    } catch (error: unknown) {
      console.error("Error creating task", error);
      setError("Error creating task");
    }
  };

  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeptError("");
    setDeptSuccess("");

    if (!newDeptName.trim()) {
      setDeptError("Department name is required.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found.");

      const response = await fetch(`${API_BASE_URL}/api/departments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newDeptName.trim() }),
      });

      if (response.ok) {
        const newDept = await response.json();
        setDeptSuccess("Department created successfully!");
        setDepartments((prev) => [...prev, newDept]);
        setTimeout(() => {
          setIsAddDeptModalOpen(false);
          setNewDeptName("");
          setDeptSuccess("");
        }, 1500);
      } else {
        const data = await response.json();
        setDeptError(data.message || "Failed to create department");
      }
    } catch (error: unknown) {
      console.error("Error creating department:", error);
      setDeptError("Network error. Could not create department.");
    }
  };

  return (
  <div className="min-h-screen bg-[#f5f7fb] p-3 md:p-5 text-gray-900">

    {/* HERO SECTION */}
    <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-[#1d4ed8] via-[#2563eb] to-[#1e40af] px-8 py-10 shadow-xl">

      {/* BACKGROUND SHAPES */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-10 left-1/4 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-cyan-300/10 blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col gap-8 xl:flex-row xl:items-start xl:justify-between">

        {/* LEFT */}
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-blue-100">
            Manager Panel
          </p>

          <h1 className="text-4xl font-black text-white md:text-5xl">
            Team Dashboard
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-blue-100 md:text-lg">
            Monitor employee productivity, assign tasks, track deadlines and
            manage operational workflow efficiently.
          </p>
        </div>

        {/* ACTION BUTTON */}
        <div className="flex items-center">
          <Button
            onClick={() => setIsModalOpen(true)}
            className="h-14 rounded-2xl bg-white px-8 text-base font-bold text-blue-700 shadow-[0_10px_30px_rgba(255,255,255,0.15)] transition-all hover:-translate-y-1 hover:bg-blue-50"
          >
            <Plus className="mr-2 h-5 w-5" />
            Create Task
          </Button>
        </div>
      </div>

      {/* STATS */}
      <div className="relative z-20 mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">

        {/* TOTAL */}
        <div className="rounded-3xl bg-white p-6 shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm font-semibold text-gray-500">
                Total Tasks
              </p>

              <h2 className="mt-3 text-4xl font-black text-gray-900">
                {totalTasks}
              </h2>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100">
              <BriefcaseBusiness className="h-8 w-8 text-indigo-600" />
            </div>
          </div>
        </div>

        {/* ACTIVE */}
        <div className="rounded-3xl bg-white p-6 shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm font-semibold text-gray-500">
                Active Tasks
              </p>

              <h2 className="mt-3 text-4xl font-black text-blue-600">
                {activeTasks}
              </h2>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100">
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </div>

        {/* COMPLETED */}
        <div className="rounded-3xl bg-white p-6 shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm font-semibold text-gray-500">
                Completed
              </p>

              <h2 className="mt-3 text-4xl font-black text-emerald-600">
                {completedTasks}
              </h2>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
          </div>
        </div>

        {/* DELAYED */}
        <div className="rounded-3xl bg-white p-6 shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm font-semibold text-gray-500">
                Delayed
              </p>

              <h2 className="mt-3 text-4xl font-black text-rose-600">
                {delayedTasks}
              </h2>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100">
              <TriangleAlert className="h-8 w-8 text-rose-600" />
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* FILTER BAR */}
    <div className="mt-8 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

        {/* DEPARTMENT */}
        <div>
          <p className="mb-2 text-sm font-semibold text-gray-500">
            Department
          </p>

          <Input
            value={managerDeptName || "Loading..."}
            disabled
            className="h-12 rounded-2xl border-gray-200 bg-gray-100 text-gray-700"
          />
        </div>

        {/* USERS */}
        <div>
          <p className="mb-2 text-sm font-semibold text-gray-500">
            Filter By User
          </p>

          <SelectField value={filterUser} onValueChange={setFilterUser}>
            <SelectTrigger className="h-12 rounded-2xl border-gray-200 bg-white">
              <SelectValue placeholder="All Users" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="All">All Users</SelectItem>

              {allUsers.map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.name}
                </SelectItem>
              ))}
            </SelectContent>
          </SelectField>
        </div>

        {/* INFO */}
        <div className="flex items-end">
          <div className="flex h-12 w-full items-center rounded-2xl bg-blue-50 px-4 text-sm font-medium text-blue-700">
            Monitoring manager level operational analytics
          </div>
        </div>
      </div>
    </div>

    {/* MAIN GRID */}
    <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-3">

      {/* LEFT */}
      <div className="xl:col-span-2 space-y-8">

        {/* RECENT TASKS */}
        <Card className="overflow-hidden rounded-[28px] border-0 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)]">

          <CardHeader className="border-b border-gray-100 px-7 py-6">
            <div className="flex items-center justify-between">

              <div>
                <CardTitle className="text-2xl font-black text-gray-900">
                  Recent Tasks
                </CardTitle>

                <p className="mt-1 text-sm text-gray-500">
                  Latest assigned tasks in your department
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5 p-7">

            {filteredRecentTasks.length > 0 ? (
              filteredRecentTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => setSelectedTaskId(task.id)}
                  className="cursor-pointer rounded-3xl border border-gray-100 bg-[#fafbff] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
                >

                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                    {/* LEFT */}
                    <div className="flex-1">

                      <div className="mb-3 flex items-center gap-3">

                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-blue-700">
                          CYN-0{task.readableId}
                        </span>

                        {task.priority && (
                          <div className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1">

                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{
                                backgroundColor: task.priority.color,
                              }}
                            />

                            <span className="text-xs font-bold uppercase tracking-wide text-gray-600">
                              {task.priority.name}
                            </span>
                          </div>
                        )}
                      </div>

                      <h3 className="text-xl font-bold text-gray-900">
                        {task.title}
                      </h3>

                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-gray-600">
                        {task.description}
                      </p>
                    </div>

                    {/* RIGHT */}
                    <div className="flex flex-col gap-3 lg:min-w-[220px]">

                      <div className="rounded-2xl bg-white p-4 shadow-sm">
                        <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                          Assigned To
                        </p>

                        <p className="mt-2 text-sm font-semibold text-gray-800">
                          {task.assignees && task.assignees.length > 0
                            ? task.assignees.map((a) => a.name).join(", ")
                            : "N/A"}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-white p-4 shadow-sm">
                        <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                          Deadline
                        </p>

                        <p className="mt-2 text-sm font-semibold text-gray-800">
                          {task.deadline
                            ? format(new Date(task.deadline), "PPPpp")
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-3xl border border-dashed border-gray-200 bg-gray-50 p-12 text-center text-gray-500">
                No recent tasks found.
              </div>
            )}
          </CardContent>
        </Card>

        {/* DELAYED TASKS */}
        <Card className="overflow-hidden rounded-[28px] border-0 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)]">

          <CardHeader className="border-b border-gray-100 px-7 py-6">
            <CardTitle className="text-2xl font-black text-gray-900">
              Delayed Tasks
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4 p-7">

            {filteredDelayedTasks.length > 0 ? (
              filteredDelayedTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => setSelectedTaskId(task.id)}
                  className="cursor-pointer rounded-3xl border border-rose-100 bg-rose-50/60 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >

                  <div className="flex items-start justify-between gap-5">

                    <div>

                      <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-rose-600 shadow-sm">
                        CYN-0{task.readableId}
                      </span>

                      <h3 className="mt-4 text-lg font-bold text-gray-900">
                        {task.title}
                      </h3>

                      <p className="mt-2 text-sm text-rose-600">
                        Overdue since{" "}
                        {task.deadline
                          ? format(new Date(task.deadline), "PPPpp")
                          : "N/A"}
                      </p>
                    </div>

                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
                      <TriangleAlert className="h-7 w-7 text-rose-500" />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-3xl border border-dashed border-gray-200 bg-gray-50 p-12 text-center text-gray-500">
                No delayed tasks.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* RIGHT */}
      <div className="space-y-8">

        {/* ANALYTICS */}
        <Card className="overflow-hidden rounded-[28px] border-0 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)]">

          <CardHeader className="border-b border-gray-100 px-7 py-6">
            <CardTitle className="text-2xl font-black text-gray-900">
              Task Analytics
            </CardTitle>
          </CardHeader>

          <CardContent className="p-8">

            <div className="flex justify-center">

              {totalChartValue === 0 ? (
                <div className="flex h-52 w-52 items-center justify-center rounded-full border-[12px] border-gray-100 text-sm text-gray-400">
                  No Data
                </div>
              ) : (
                <div className="relative h-60 w-60">

                  <svg
                    viewBox="0 0 120 120"
                    className="h-full w-full -rotate-90"
                  >
                    {chartData.map((slice, i) => {
                      const percent = slice.value / totalChartValue;
                      const radius = 50;
                      const circumference = 2 * Math.PI * radius;
                      const strokeDasharray = `${percent * circumference} ${circumference}`;
                      const strokeDashoffset =
                        -cumulativePercent * circumference;

                      cumulativePercent += percent;

                      return (
                        <circle
                          key={i}
                          cx="60"
                          cy="60"
                          r={radius}
                          fill="transparent"
                          stroke={slice.color}
                          strokeWidth="12"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                        />
                      );
                    })}
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <h2 className="text-5xl font-black text-gray-900">
                      {totalChartValue}
                    </h2>

                    <p className="mt-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
                      Total Tasks
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 space-y-4">

              {chartData.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-2xl bg-gray-50 px-4 py-3"
                >

                  <div className="flex items-center gap-3">

                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />

                    <span className="font-medium text-gray-700">
                      {item.label}
                    </span>
                  </div>

                  <span className="text-sm font-bold text-gray-900">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    {/* Create Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6 backdrop-blur-sm">

  <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl">

    {/* HEADER */}
    <div className="flex items-center justify-between border-b border-gray-100 px-8 py-6">

      <div>
        <h2 className="text-3xl font-bold text-gray-900">
          Create New Task{" "}
          {nextTaskId && (
            <span className="text-indigo-600">
              CYN-0{nextTaskId}
            </span>
          )}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Create and assign tasks to your department employees.
        </p>
      </div>

      <button
        onClick={() => setIsModalOpen(false)}
        className="rounded-xl p-2 transition hover:bg-gray-100"
      >
        <X className="h-5 w-5 text-gray-500" />
      </button>
    </div>

    {/* CONTENT */}
    <div className="max-h-[85vh] overflow-y-auto p-8">

      {isModalDataLoading ? (
        <div className="flex items-center justify-center py-20">
          <p className="text-gray-600">Loading data...</p>
        </div>
      ) : modalFetchError ? (
        <div className="flex flex-col items-center justify-center gap-5 py-20">
          <p className="text-red-600">{modalFetchError}</p>

          <Button onClick={() => setIsModalOpen(false)}>
            Close
          </Button>
        </div>
      ) : (

        <form
          onSubmit={handleCreateTask}
          className="space-y-8"
        >

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">

            {/* LEFT SIDE */}
            <div className="space-y-6">

              {/* TITLE */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Title
                </label>

                <Input
                  className="h-12 rounded-xl border-gray-200 bg-white"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              {/* DESCRIPTION */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Description
                </label>

                <Textarea
                  className="min-h-[240px] rounded-xl border-gray-200 bg-white"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

            </div>

            {/* RIGHT SIDE */}
            <div className="space-y-6">

              {/* PRIORITY */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-700">
                  Priority
                </label>

                <div className="flex flex-wrap gap-3">
                  {priorities.map((p) => (
                    <label
                      key={p.id}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition ${
                        selectedPriorityId === p.id
                          ? "border-indigo-500 bg-indigo-50"
                          : "border-gray-200 bg-white hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="priority"
                        value={p.id}
                        checked={selectedPriorityId === p.id}
                        onChange={() => setSelectedPriorityId(p.id)}
                        className="accent-indigo-600"
                      />

                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: p.color }}
                      />

                      <span className="text-sm font-medium text-gray-700">
                        {p.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* DEADLINE */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Deadline
                </label>

                <Input
                  type="datetime-local"
                  className="h-12 rounded-xl border-gray-200 bg-white"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                />
              </div>

              {/* DEPARTMENT */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Department
                </label>

                <Input
                  value={managerDeptName}
                  disabled
                  className="h-12 rounded-xl border-gray-200 bg-gray-100 text-gray-600 font-medium cursor-not-allowed"
                />
              </div>

              {/* USERS */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Assign To
                </label>

                <MultiSelect
                  options={allUsers
                    .filter(
                      (u) =>
                        u.departmentId === selectedDeptId &&
                        u.approved &&
                        u.role !== "MANAGER"
                    )
                    .map((user) => ({
                      id: user.id,
                      name: `${user.name} (${user.role || "EMPLOYEE"})`,
                    }))}
                  selectedIds={selectedUserIds}
                  onChange={setSelectedUserIds}
                  placeholder={
                    selectedDeptId
                      ? "Select Users..."
                      : "Loading Department..."
                  }
                  className={
                    !selectedDeptId
                      ? "pointer-events-none opacity-50"
                      : ""
                  }
                />
              </div>

            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* SUCCESS */}
          {success && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-600">
              {success}
            </div>
          )}

          {/* FOOTER */}
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-6">

            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Create Task
            </Button>
          </div>

        </form>
      )}
    </div>
  </div>
</div>
      )}

      {/* Add Department Modal */}
      {isAddDeptModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white text-gray-800 rounded-xl p-6 w-full max-w-sm relative shadow-xl border border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Add Department</h2>
              <button
                onClick={() => setIsAddDeptModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDepartment} className="space-y-5">
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Department Name
                </label>
                <Input
                  className="bg-gray-50 border-gray-200"
                  value={newDeptName}
                  onChange={(e) => setNewDeptName(e.target.value)}
                  placeholder="e.g. Engineering"
                  autoFocus
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddDeptModalOpen(false)}
                  className="w-full sm:w-auto"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white w-full sm:w-auto"
                >
                  Create
                </Button>
              </div>

              {deptError && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center justify-center mt-2">
                  <span className="font-medium mr-1">Error:</span> {deptError}
                </div>
              )}
              {deptSuccess && (
                <div className="p-3 bg-green-50 text-green-700 text-sm rounded-lg flex items-center justify-center mt-2 font-medium">
                  {deptSuccess}
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Task Detail Modal */}
      {selectedTaskId && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 bg-black/20 backdrop-blur-sm"
          onClick={() => setSelectedTaskId(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-[95%] max-w-2xl max-h-[90vh] overflow-hidden flex flex-col relative animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedTaskId(null)}
              className="absolute top-4 right-4 z-50 bg-white/80 backdrop-blur-sm  text-gray-500 hover:text-red-600 text-lg font-semibold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition"
            >
              ✕
            </button>
            <ClientTaskDetail taskId={selectedTaskId} />
          </div>
        </div>
      )}
  </div>
)
};

export default DashboardPage;
