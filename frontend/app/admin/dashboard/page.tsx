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

import {
  ClipboardList,
  Activity,
  CheckCircle2,
  AlertTriangle,
  X, Plus
} from "lucide-react";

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
  ];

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
  <div className="min-h-screen bg-[#F4F7FE] p-1">

    {/* HERO HEADER */}
    <div className="relative overflow-visible rounded-b-2xl bg-gradient-to-r from-[#041541] via-[#0a2152] to-[#1a3280] px-8 pb-32 pt-10 shadow-[0_25px_60px_rgba(37,99,235,0.35)] ">

      {/* Background Effects */}
      <div className="absolute -left-16 top-0 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

      <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-black/10 blur-3xl" />

      <div className="absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-cyan-300/20 blur-3xl" />

      {/* HEADER CONTENT */}
      <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">

        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-100">
            Cynox Security LLP
          </p>

          <h1 className="mt-4 text-5xl font-black tracking-tight text-white">
            Master Admin Dashboard
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-8 text-blue-100">
            Monitor operational workflows, task performance and organizational productivity.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setIsAddDeptModalOpen(true)}
            className="rounded-2xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/20"
          >
            + Add Department
          </button>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="rounded-2xl bg-white px-6 py-3 text-sm font-bold text-blue-700 shadow-xl transition-all hover:-translate-y-0.5 hover:bg-blue-50"
          >
            + Create Task
          </button>
        </div>
      </div>

      {/* FLOATING STATS */}
<div className="relative z-20 mt-8 lg:absolute lg:-bottom-20 lg:left-8 lg:right-8">
  
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

    {/* TOTAL */}
    <div className="rounded-2xl bg-white p-5 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
      <div className="flex items-center justify-between gap-4">

        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">
            Total Tasks
          </p>

          <h2 className="mt-2 text-3xl font-black text-gray-800 sm:text-4xl">
            {totalTasks}
          </h2>
        </div>

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-100">
          <ClipboardList className="h-7 w-7 text-indigo-600" />
        </div>
      </div>
    </div>

    {/* ACTIVE */}
    <div className="rounded-2xl bg-white p-5 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
      <div className="flex items-center justify-between gap-4">

        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">
            Active Tasks
          </p>

          <h2 className="mt-2 text-3xl font-black text-blue-600 sm:text-4xl">
            {activeTasks}
          </h2>
        </div>

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-100">
          <Activity className="h-7 w-7 text-blue-600" />
        </div>
      </div>
    </div>

    {/* COMPLETED */}
    <div className="rounded-2xl bg-white p-5 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
      <div className="flex items-center justify-between gap-4">

        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">
            Completed
          </p>

          <h2 className="mt-2 text-3xl font-black text-emerald-600 sm:text-4xl">
            {completedTasks}
          </h2>
        </div>

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100">
          <CheckCircle2 className="h-7 w-7 text-emerald-600" />
        </div>
      </div>
    </div>

    {/* DELAYED */}
    <div className="rounded-2xl bg-white p-5 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
      <div className="flex items-center justify-between gap-4">

        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">
            Delayed
          </p>

          <h2 className="mt-2 text-3xl font-black text-rose-600 sm:text-4xl">
            {delayedTasks}
          </h2>
        </div>

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-100">
          <AlertTriangle className="h-7 w-7 text-rose-600" />
        </div>
      </div>
    </div>

  </div>
</div>
    </div>

    {/* CONTENT */}
    <div className="px-4 pb-5 pt-8 lg:mt-28 lg:p-5">

      {/* FILTERS */}
      <div className="rounded-3xl">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

          <SelectField value={filterDept} onValueChange={setFilterDept}>
            <SelectTrigger>
              <SelectValue placeholder="Department" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="All">
                All Departments
              </SelectItem>

              {departments.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </SelectField>

          <SelectField value={filterUser} onValueChange={setFilterUser}>
            <SelectTrigger>
              <SelectValue placeholder="User" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="All">
                All Users
              </SelectItem>

              {(filterDept === "All"
                ? allUsers
                : allUsers.filter(
                    (u) => u.departmentId === filterDept
                  )
              ).map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.name}
                </SelectItem>
              ))}
            </SelectContent>
          </SelectField>

        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">

        {/* RECENT TASKS */}
        <Card className="rounded-3xl border border-gray-100 bg-white shadow-[0_10px_30px_rgba(0,0,0,0.04)]">

          <CardHeader className="border-b border-gray-100 p-6">
            <div>
              <CardTitle className="text-2xl font-bold text-gray-800">
                Recent Tasks
              </CardTitle>

              <p className="mt-1 text-sm text-gray-500">
                Latest assigned operational tasks.
              </p>
            </div>
          </CardHeader>

          <CardContent className="p-6">

            <div className="space-y-4">

              {filteredRecentTasks.length > 0 ? (
                filteredRecentTasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTaskId(task.id)}
                    className="group cursor-pointer rounded-2xl border border-gray-100 bg-gray-50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:bg-white hover:shadow-xl"
                  >

                    <div className="flex items-start justify-between gap-4">

                      <div className="flex-1">

                        <span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-500 shadow-sm">
                          CYN-0{task.readableId}
                        </span>

                        <h3 className="mt-4 text-lg font-bold text-gray-800 transition-colors group-hover:text-indigo-600">
                          {task.title}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
                          {task.description}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-2">

                          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                            {task.assignees?.map((a) => a.name).join(", ") || "N/A"}
                          </span>

                          <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-600 shadow-sm">
                            {task.deadline
                              ? format(new Date(task.deadline), "PPP")
                              : "N/A"}
                          </span>
                        </div>
                      </div>

                      {task.priority && (
                        <div className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm">

                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor: task.priority.color,
                            }}
                          />

                          <span className="text-[11px] font-bold uppercase tracking-wide text-gray-600">
                            {task.priority.name}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-gray-200 py-14 text-center text-gray-400">
                  No recent tasks available.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* RIGHT SIDE */}
        <div className="space-y-6">

          {/* ANALYTICS */}
          <Card className="rounded-3xl border border-gray-100 bg-white shadow-[0_10px_30px_rgba(0,0,0,0.04)]">

            <CardHeader className="border-b border-gray-100 p-6">
              <CardTitle className="text-xl font-bold text-gray-800">
                Tasks Analytics
              </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col items-center p-6">

              {totalChartValue === 0 ? (
                <div className="flex h-52 w-52 items-center justify-center rounded-full border-8 border-gray-100 text-sm text-gray-400">
                  No Data
                </div>
              ) : (
                <div className="relative h-56 w-56">

                  <svg
                    viewBox="0 0 120 120"
                    className="h-full w-full -rotate-90"
                  >
                    {chartData.map((slice, i) => {
                      const percent =
                        slice.value / totalChartValue;

                      const radius = 50;

                      const circumference =
                        2 * Math.PI * radius;

                      const strokeDasharray = `${
                        percent * circumference
                      } ${circumference}`;

                      const strokeDashoffset =
                        -cumulativePercent *
                        circumference;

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
                        />
                      );
                    })}
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center">

                    <span className="text-4xl font-bold text-gray-800">
                      {totalChartValue}
                    </span>

                    <span className="mt-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Total Tasks
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-8 flex flex-wrap justify-center gap-3">

                {chartData.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 rounded-full bg-gray-50 px-3 py-2"
                  >

                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: item.color,
                      }}
                    />

                    <span className="text-xs font-medium text-gray-600">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* DELAYED TASKS */}
          <Card className="rounded-3xl border border-rose-100 bg-white shadow-[0_10px_30px_rgba(0,0,0,0.04)]">

            <CardHeader className="border-b border-rose-100 p-6">
              <CardTitle className="text-xl font-bold text-rose-600">
                Delayed Tasks
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 p-6">

              {filteredDelayedTasks.length > 0 ? (
                filteredDelayedTasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() =>
                      setSelectedTaskId(task.id)
                    }
                    className="cursor-pointer rounded-2xl border border-rose-100 bg-rose-50 p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >

                    <span className="text-xs font-semibold text-rose-500">
                      CYN-0{task.readableId}
                    </span>

                    <h3 className="mt-2 font-semibold text-gray-800">
                      {task.title}
                    </h3>

                    <p className="mt-2 text-sm text-rose-500">
                      Deadline:{" "}
                      {task.deadline
                        ? format(
                            new Date(task.deadline),
                            "PPPpp"
                          )
                        : "N/A"}
                    </p>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-rose-100 py-12 text-center text-sm text-gray-400">
                  No delayed tasks.
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>

                    {/* TASK DETAILS MODAL */}
      {selectedTaskId && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
    
    <div className="relative  w-full max-w-7xl overflow-hiddenshadow-2xl">

      {/* CLOSE BUTTON */}
      <button
        onClick={() => setSelectedTaskId(null)}
        className="absolute right-5 top-5 z-10 rounded-xl p-2 transition hover:bg-gray-100"
      >
        <X className="h-5 w-5 text-gray-500" />
      </button>

      {/* CONTENT */}
      <div className="h-full overflow-y-auto ">
        <ClientTaskDetail taskId={selectedTaskId} />
      </div>

    </div>
  </div>
)}

      {/* CREATE TASK MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6 backdrop-blur-sm">
  <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl">

    {/* HEADER */}
    <div className="flex items-center justify-between border-b border-gray-100 px-8 py-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">
          Create New Task
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Assign tasks to employees and departments.
        </p>
      </div>

      <button
        onClick={() => setIsModalOpen(false)}
        className="rounded-xl p-2 transition hover:bg-gray-100"
      >
        <X className="h-5 w-5 text-gray-500" />
      </button>
    </div>

    {/* BODY */}
    <form
      onSubmit={handleCreateTask}
      className="max-h-[85vh] overflow-y-auto p-8"
    >

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">

        {/* LEFT SIDE */}
        <div className="space-y-6">

          {/* TITLE */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Task Title
            </label>

            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              className="h-12 rounded-xl border-gray-200"
            />
          </div>

          {/* DESCRIPTION */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Description
            </label>

            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Task description..."
              className="min-h-[220px] rounded-xl border-gray-200"
            />
          </div>

        </div>

        {/* RIGHT SIDE */}
        <div className="space-y-6">

          {/* DEADLINE */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Deadline
            </label>

            <Input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="h-12 rounded-xl border-gray-200"
            />
          </div>

          {/* PRIORITY */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Priority
            </label>

            <SelectField
              value={selectedPriorityId?.toString()}
              onValueChange={(value) =>
                setSelectedPriorityId(Number(value))
              }
            >
              <SelectTrigger className="h-12 rounded-xl border-gray-200">
                <SelectValue placeholder="Select Priority" />
              </SelectTrigger>

              <SelectContent>
                {priorities.map((priority) => (
                  <SelectItem
                    key={priority.id}
                    value={priority.id.toString()}
                  >
                    {priority.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </SelectField>
          </div>

          {/* DEPARTMENT */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Department
            </label>

            <SelectField
              value={selectedDeptId}
              onValueChange={setSelectedDeptId}
            >
              <SelectTrigger className="h-12 rounded-xl border-gray-200">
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

          {/* USERS */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Assign Users
            </label>

            <MultiSelect
              options={allUsers.map((u) => ({
                id: u.id,
                name: u.name,
              }))}
              selectedIds={selectedUserIds}
              onChange={setSelectedUserIds}
              placeholder="Select employees"
            />
          </div>

        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* SUCCESS */}
      {success && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-600">
          {success}
        </div>
      )}

      {/* FOOTER */}
      <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-6">

        <button
          type="button"
          onClick={() => setIsModalOpen(false)}
          className="rounded-xl border border-gray-200 px-5 py-3 font-medium text-gray-600 transition hover:bg-gray-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          Create Task
        </button>
      </div>
    </form>
  </div>
</div>
      )}

      {/* ADD DEPARTMENT MODAL */}
      {isAddDeptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl">

            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-gray-100 px-8 py-6">

              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Add Department
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Create and manage departments.
                </p>
              </div>

              <button
                onClick={() =>
                  setIsAddDeptModalOpen(false)
                }
                className="rounded-xl p-2 transition hover:bg-gray-100"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            {/* BODY */}
            <form
              onSubmit={handleCreateDepartment}
              className="space-y-5 p-8"
            >

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Department Name
                </label>

                <Input
                  value={newDeptName}
                  onChange={(e) =>
                    setNewDeptName(e.target.value)
                  }
                  placeholder="Enter department name"
                  className="h-12 rounded-xl border-gray-200"
                />
              </div>

              {deptError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {deptError}
                </div>
              )}

              {deptSuccess && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-600">
                  {deptSuccess}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4">

                <button
                  type="button"
                  onClick={() =>
                    setIsAddDeptModalOpen(false)
                  }
                  className="rounded-xl border border-gray-200 px-5 py-3 font-medium text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                >
                  Create Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    
  </div>
);
};

export default DashboardPage;
