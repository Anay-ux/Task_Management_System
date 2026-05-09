/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import API_BASE_URL from "@/lib/api";
import ClientTaskDetail from "@/components/ClientTaskDetail";
import React, { useEffect, useState } from "react";
import { TaskStatus, TASK_STATUS_CONFIG } from "@/lib/taskStatus";
import {
  SelectField,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Task {
  priority: { code: string; name: string; color: string };
  id: string;
  title: string;
  description: string;
  deadline: string;
  readableId?: number;
  assignedTo: { id: string; name: string };
  assignees?: { id: string; name: string; department?: { name?: string } }[];
  department: string;
  status: string;
  assignedBy: { id: string; name: string };
  createdAt: string;
}

interface FetchedTask {
  id: string;
  readableId?: number;
  title: string;
  description: string;
  deadline: string;
  assignedTo?: { id: string; name: string; department?: { name?: string } };
  assignees?: { id: string; name: string; department?: { name?: string } }[];
  status: string;
  assignedBy?: { id: string; name: string };
  priority: { code: string; name: string; color: string };
  createdAt: string;
}

interface User {
  id: string;
  name: string;
  departmentId: string | null;
  departmentName?: string;
}

interface Department {
  id: string;
  name: string;
}

interface DecodedToken {
  id: string;
  email: string;
  role: string;
  iat: number;
  exp?: number;
}

type Priority = {
  id: string;
  code: string;
  name: string;
  color: string;
};

const decodeJwtToken = (token: string): DecodedToken | null => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload) as DecodedToken;
  } catch (error) {
    console.error("Failed to decode JWT token:", error);
    return null;
  }
};

function useLoggedInAdmin() {
  const [adminInfo, setAdminInfo] = useState<{
    id: string;
    name: string;
  } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = decodeJwtToken(token);
      if (decoded && decoded.id) {
        setAdminInfo({
          id: decoded.id,
          name: decoded.email || "Logged-in Admin",
        });
      } else {
        console.warn("Token found but could not decode or extract ID.");
        setAdminInfo(null);
      }
    } else {
      console.warn("No authentication token found in localStorage.");
      setAdminInfo(null);
    }
  }, []);

  return adminInfo;
}

export default function AdminTasksPage() {
  const loggedInAdmin = useLoggedInAdmin();
  const loggedInAdminId = loggedInAdmin?.id;

  const [departments, setDepartments] = useState<Department[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");
  const [selectedUser, setSelectedUser] = useState<string>("All");
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [priorities, setPriorities] = useState<{ id: number; name: string }[]>(
    [],
  );
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");

  useEffect(() => {
    async function fetchDepartments() {
      setLoadingDepartments(true);
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Authentication token not found.");
        const res = await fetch(`${API_BASE_URL}/api/departments`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch departments");
        const data = await res.json();
        setDepartments(data.departments);
      } catch (error: unknown) {
        console.error("Error fetching departments:", error);
        if (error instanceof Error) {
          setError(error.message || "Failed to load departments.");
        } else {
          setError(String(error) || "Failed to load departments.");
        }
      } finally {
        setLoadingDepartments(false);
      }
    }
    fetchDepartments();
  }, []);

  useEffect(() => {
    async function fetchUsers() {
      setLoadingUsers(true);
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Authentication token not found.");

        const url =
          selectedDepartment === "All"
            ? `${API_BASE_URL}/api/users`
            : `${API_BASE_URL}/api/users?department=${encodeURIComponent(
              selectedDepartment,
            )}`;

        const res = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch users");
        const data = await res.json();
        const mappedUsers: User[] = data.users.map(
          (user: User & { department?: { name?: string } }) => ({
            id: user.id,
            name: user.name,
            departmentId: user.departmentId || null,
            departmentName: user.department?.name || null,
          }),
        );
        setUsers(mappedUsers);
        setSelectedUser("All");
      } catch (error: unknown) {
        console.error("Error fetching users:", error);
        setError(
          error instanceof Error ? error.message : "Failed to load users.",
        );
      } finally {
        setLoadingUsers(false);
      }
    }
    fetchUsers();
  }, [selectedDepartment]);

  useEffect(() => {
    const fetchPriorities = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Authentication token not found.");

        const res = await fetch(`${API_BASE_URL}/api/priorities`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch priorities");

        const data = await res.json();

        // backend returns { priorities: [...] }
        setPriorities(data.priorities || []);
      } catch (err) {
        console.error("Error fetching priorities:", err);
      }
    };

    fetchPriorities();
  }, []);

  useEffect(() => {
    async function fetchTasks() {
      setLoadingTasks(true);
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Authentication token not found.");

        const res = await fetch(`${API_BASE_URL}/api/tasks/recent`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch tasks");
        const data = await res.json();

        const mappedTasks: Task[] = data.tasks.map((task: FetchedTask) => ({
          id: task.id,
          readableId: task.readableId,
          title: task.title,
          description: task.description,
          deadline: task.deadline,
          assignedTo: task.assignedTo || { id: "", name: "N/A" },
          assignees: task.assignees || [],
          department: task.assignedTo?.department?.name || "N/A",
          status: task.status,
          assignedBy: task.assignedBy || { id: "", name: "N/A" },
          priority: task.priority,
          createdAt: task.createdAt,
        }));
        setTasks(mappedTasks);
      } catch (error: unknown) {
        console.error("Error fetching tasks:", error);
        setError(
          error instanceof Error ? error.message : "Failed to load tasks.",
        );
      } finally {
        setLoadingTasks(false);
      }
    }

    if (loggedInAdminId) fetchTasks();
  }, [loggedInAdminId]);

  // Prevent scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = selectedTaskId ? "hidden" : "";
  }, [selectedTaskId]);

  const filteredTasks = tasks.filter((task) => {
    const departmentMatch =
      selectedDepartment === "All" || task.department === selectedDepartment;

    const userMatch =
      selectedUser === "All" ||
      task.assignedTo?.name === selectedUser ||
      (task.assignees && task.assignees.some(u => u.name === selectedUser));

    const priorityMatch =
      selectedPriority === "All" || task.priority?.name === selectedPriority;

    const statusMatch =
      selectedStatus === "All" || task.status === selectedStatus;

    return departmentMatch && userMatch && priorityMatch && statusMatch;
  });

  return (
  <div className="min-h-screen bg-[#F4F7FE] p-6">
    {/* HEADER */}

    <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="text-sm font-medium text-indigo-500">
          Task Administration
        </p>

        <h1 className="mt-2 text-4xl font-bold text-gray-800">
          Tasks Overview
        </h1>

        <p className="mt-2 text-gray-500">
          Monitor, filter and manage all
          operational tasks assigned by your
          organization.
        </p>
      </div>
    </div>

    {/* FILTERS */}

    <div className="mb-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.04)]">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {/* Department */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-600">
            Department
          </label>

          <SelectField
            value={selectedDepartment}
            onValueChange={
              setSelectedDepartment
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="All">
                All Departments
              </SelectItem>

              {departments.map((dep) => (
                <SelectItem
                  key={dep.id}
                  value={dep.name}
                >
                  {dep.name}
                </SelectItem>
              ))}
            </SelectContent>
          </SelectField>
        </div>

        {/* Users */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-600">
            Users
          </label>

          <SelectField
            value={selectedUser}
            onValueChange={setSelectedUser}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Users" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="All">
                All Users
              </SelectItem>

              {users.map((user) => (
                <SelectItem
                  key={user.id}
                  value={user.name}
                >
                  {user.name}
                </SelectItem>
              ))}
            </SelectContent>
          </SelectField>
        </div>

        {/* Status */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-600">
            Status
          </label>

          <SelectField
            value={selectedStatus}
            onValueChange={
              setSelectedStatus
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All Status" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="All">
                All Status
              </SelectItem>

              <SelectItem value="ACTIVE">
                Active
              </SelectItem>

              <SelectItem value="COMPLETED">
                Completed
              </SelectItem>

              <SelectItem value="DELAYED">
                Delayed
              </SelectItem>

              <SelectItem value="PENDING">
                Pending
              </SelectItem>
            </SelectContent>
          </SelectField>
        </div>

        {/* Priority */}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-600">
            Priority
          </label>

          <SelectField
            value={selectedPriority}
            onValueChange={
              setSelectedPriority
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All Priorities" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="All">
                All Priorities
              </SelectItem>

              {priorities.map(
                (priority) => (
                  <SelectItem
                    key={priority.id}
                    value={priority.name}
                  >
                    {priority.name}
                  </SelectItem>
                )
              )}
            </SelectContent>
          </SelectField>
        </div>
      </div>
    </div>

    {/* TASKS */}

    <div className="space-y-10">
      {loadingTasks ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-500" />
        </div>
      ) : filteredTasks.length > 0 ? (
        Object.entries(
          [...filteredTasks]
            .sort(
              (a, b) =>
                new Date(
                  b.createdAt
                ).getTime() -
                new Date(
                  a.createdAt
                ).getTime()
            )
            .reduce(
              (
                groups: Record<
                  string,
                  typeof filteredTasks
                >,
                task
              ) => {
                const date =
                  new Date(
                    task.createdAt
                  ).toLocaleDateString(
                    undefined,
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }
                  );

                if (!groups[date])
                  groups[date] = [];

                groups[date].push(task);

                return groups;
              },
              {}
            )
        ).map(([date, tasks]) => (
          <div key={date}>
            {/* DATE */}

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">
                {date}
              </h2>

              <div className="h-[1px] flex-1 bg-gray-200 ml-5" />
            </div>

            {/* TASK GRID */}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {tasks.map((task) => {
                const statusConfig =
                  TASK_STATUS_CONFIG[
                    task.status as TaskStatus
                  ];

                return (
                  <div
                    key={task.id}
                    onClick={() =>
                      setSelectedTaskId(
                        task.id
                      )
                    }
                    className="group cursor-pointer rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    {/* TOP */}

                    <div className="mb-5 flex items-start justify-between gap-4">
                      <div>
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500">
                          CYN-0
                          {task.readableId}
                        </span>

                        <h3 className="mt-4 text-xl font-bold text-gray-800 transition-colors group-hover:text-indigo-600">
                          {task.title}
                        </h3>
                      </div>

                      {/* PRIORITY */}

                      <div className="flex items-center gap-2 rounded-full border border-gray-100 bg-gray-50 px-3 py-1.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              task.priority
                                ?.color,
                          }}
                        />

                        <span className="text-xs font-semibold uppercase text-gray-600">
                          {
                            task.priority
                              ?.name
                          }
                        </span>
                      </div>
                    </div>

                    {/* DESCRIPTION */}

                    <p className="line-clamp-2 text-sm leading-6 text-gray-500">
                      {
                        task.description
                      }
                    </p>

                    {/* META */}

                    <div className="mt-6 space-y-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">
                          Deadline
                        </span>

                        <span className="font-medium text-gray-700">
                          {new Date(
                            task.deadline
                          ).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">
                          Assigned To
                        </span>

                        <span className="font-medium text-gray-700">
                          {task
                            .assignees &&
                          task.assignees
                            .length > 0
                            ? `${task.assignees.length} Users`
                            : task
                              .assignedTo
                              ?.name ||
                              "N/A"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">
                          Department
                        </span>

                        <span className="font-medium text-gray-700">
                          {
                            task.department
                          }
                        </span>
                      </div>
                    </div>

                    {/* FOOTER */}

                    <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">
                      <div
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusConfig?.bg} ${statusConfig?.border} ${statusConfig?.text}`}
                      >
                        {
                          statusConfig?.label
                        }
                      </div>

                      <span className="text-sm font-medium text-indigo-600">
                        View Details
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      ) : (
        <div className="rounded-3xl border border-gray-100 bg-white p-16 text-center shadow-[0_10px_30px_rgba(0,0,0,0.04)]">
          <p className="text-lg text-gray-500">
            No tasks found.
          </p>
        </div>
      )}
    </div>

    {/* MODAL */}

    {selectedTaskId && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4"
        onClick={() =>
          setSelectedTaskId(null)
        }
      >
        <div
          className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[32px] bg-white shadow-2xl"
          onClick={(e) =>
            e.stopPropagation()
          }
        >
          <button
            onClick={() =>
              setSelectedTaskId(null)
            }
            className="absolute right-5 top-5 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-red-100 hover:text-red-600"
          >
            ✕
          </button>

          <ClientTaskDetail
            taskId={selectedTaskId}
          />
        </div>
      </div>
    )}
  </div>
);
}
