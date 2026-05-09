"use client";

import React, { useState, useEffect, useCallback } from "react";
import API_BASE_URL from "@/lib/api";
import { format } from "date-fns";
import {
  CheckCircle,
  Clock,
  Loader2,
  TriangleAlert,
  X,
} from "lucide-react";
import ClientTaskDetail from "@/components/ClientTaskDetail";
import { TASK_STATUS_CONFIG } from "@/lib/taskStatus";
import {
  SelectField,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DecodedToken {
  id: string;
  email: string;
  name?: string;
  role: string;
  iat: number;
  exp?: number;
}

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
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

interface Task {
  id: string;
  readableId?: number;
  title: string;
  description: string;
  deadline: string;
  status: string;
  assignedTo: {
    id: string;
    name: string;
  };
  assignedBy: { id: string; name: string };
  priority: { code: string; name: string; color: string };
  createdAt: string;
}

export default function CurrentTasksSection() {
  const [currentTasks, setCurrentTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loggedInUserId, setLoggedInUserId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<string>("All");
  const [priorities, setPriorities] = useState<{ id: number; name: string }[]>(
    [],
  );

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = decodeJwtToken(token);
      if (decoded?.id) setLoggedInUserId(decoded.id);
      else setError("Failed to decode user ID from token.");
    } else {
      setError("No authentication token found.");
    }
  }, []);

  const fetchMyTasks = useCallback(async () => {
    if (!loggedInUserId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");
      if (!token) throw new Error("No authentication token found.");

      const res = await fetch(`${API_BASE_URL}/api/tasks/my-tasks`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to fetch tasks");
      }

      const data = await res.json();
      const activeTasks = data.filter((t: Task) => t.status === "ACTIVE");
      setCurrentTasks(activeTasks);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || "Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  }, [loggedInUserId]);

  useEffect(() => {
    fetchMyTasks();
  }, [fetchMyTasks]);

  const handleComplete = async (taskId: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found.");

      const task = currentTasks.find((t) => t.id === taskId);
      if (!task) throw new Error("Task not found.");

      const now = new Date();
      const deadline = new Date(task.deadline);
      const newStatus =
        now < deadline
          ? TASK_STATUS_CONFIG.COMPLETED.label
          : TASK_STATUS_CONFIG.DELAYED.label;

      const res = await fetch(`${API_BASE_URL}/api/tasks/${taskId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to update task status.");
      }

      await fetchMyTasks();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message || "Failed to mark task as complete.");
    }
  };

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
        setPriorities(data.priorities || []);
      } catch (err) {
        console.error("Error fetching priorities:", err);
      }
    };

    fetchPriorities();
  }, []);

  // 1. Filter tasks
  const filteredTasks = currentTasks.filter((task) => {
    const priorityMatch =
      selectedPriority === "All" || task.priority?.name === selectedPriority;

    return priorityMatch;
  });

  // 2. Group filtered tasks
  const groupedTasks = filteredTasks.reduce(
    (acc, task) => {
      const dateKey = format(new Date(task.createdAt), "yyyy-MM-dd");
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(task);
      return acc;
    },
    {} as Record<string, Task[]>,
  );

  const sortedDates = Object.keys(groupedTasks).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime(),
  );

  return (
  <div className="min-h-screen p-5 bg-[#f5f7fb] text-gray-900">

    {/* PAGE HEADER */}
    <div className="rounded-[32px] border border-gray-200 bg-white p-8 shadow-sm">

      <div className="flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">

        {/* LEFT */}
        <div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">
            Employee Workspace
          </p>

          <h1 className="text-4xl font-black tracking-tight text-gray-900">
            Current Tasks
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-500">
            View active assignments, monitor deadlines and complete operational tasks.
          </p>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 gap-4">

          {/* TOTAL */}
          <div className="rounded-2xl bg-[#fafbff] px-6 py-5">

            <p className="text-sm font-semibold text-gray-500">
              Active Tasks
            </p>

            <h2 className="mt-2 text-3xl font-black text-blue-600">
              {currentTasks.length}
            </h2>
          </div>

          {/* FILTERED */}
          <div className="rounded-2xl bg-[#fafbff] px-6 py-5">

            <p className="text-sm font-semibold text-gray-500">
              Showing
            </p>

            <h2 className="mt-2 text-3xl font-black text-indigo-600">
              {filteredTasks.length}
            </h2>
          </div>
        </div>
      </div>
    </div>

    {/* FILTER BAR */}
    <div className="p-6">

      <div className="flex flex-wrap items-end gap-5">

        {/* PRIORITY FILTER */}
        <div className="space-y-2">

          <label className="text-sm font-semibold text-gray-600">
            Filter by Priority
          </label>

          <SelectField
            value={selectedPriority}
            onValueChange={setSelectedPriority}
          >

            <SelectTrigger className="h-12 w-[220px] rounded-2xl border-gray-200 bg-white">
              <SelectValue placeholder="Filter by Priority" />
            </SelectTrigger>

            <SelectContent>

              <SelectItem value="All">
                All Priorities
              </SelectItem>

              {priorities.map((priority) => (

                <SelectItem
                  key={priority.id}
                  value={priority.name}
                >

                  <div className="flex items-center gap-2">

                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          priority.name === "High"
                            ? "#ef4444"
                            : priority.name === "Medium"
                              ? "#f59e0b"
                              : priority.name === "Low"
                                ? "#10b981"
                                : "#6b7280",
                      }}
                    />

                    {priority.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </SelectField>
        </div>

        {/* INFO */}
        <div className="flex h-12 items-center rounded-2xl bg-blue-50 px-5 text-sm font-medium text-blue-700">
          Active tasks assigned to your workspace
        </div>
      </div>
    </div>

    {/* LOADING */}
    {loading && (
      <div className="mt-8 rounded-[32px] border border-gray-200 bg-white p-16 shadow-sm">

        <div className="flex flex-col items-center justify-center text-center">

          <Loader2 className="h-12 w-12 animate-spin text-indigo-600" />

          <h3 className="mt-6 text-2xl font-black text-gray-900">
            Loading Tasks
          </h3>

          <p className="mt-2 text-gray-500">
            Fetching your active assignments...
          </p>
        </div>
      </div>
    )}

    {/* ERROR */}
    {error && (
      <div className="mt-8 rounded-[32px] border border-red-100 bg-white p-10 shadow-sm">

        <div className="flex items-center gap-4">

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100">

            <TriangleAlert className="h-7 w-7 text-red-600" />
          </div>

          <div>

            <h3 className="text-xl font-black text-gray-900">
              Failed To Load Tasks
            </h3>

            <p className="mt-1 text-gray-500">
              {error}
            </p>
          </div>
        </div>
      </div>
    )}

    {/* TASKS */}
    {!loading && !error && (
      <div className="mt-8">

        {sortedDates.length === 0 ? (

          <div className="rounded-[32px] border border-dashed border-gray-200 bg-white p-20 text-center shadow-sm">

            <Clock className="mx-auto h-16 w-16 text-gray-300" />

            <h3 className="mt-6 text-2xl font-black text-gray-900">
              No Tasks Found
            </h3>

            <p className="mt-3 text-gray-500">
              No active tasks match the selected filters.
            </p>
          </div>

        ) : (

          <div className="space-y-10">

            {sortedDates.map((date: string) => (

              <div key={date}>

                {/* DATE HEADER */}
                <div className="mb-5 flex items-center gap-4">

                  <div className="h-px flex-1 bg-gray-200" />

                  <div className="rounded-full bg-white px-5 py-2 text-sm font-bold text-gray-700 shadow-sm border border-gray-200">

                    {format(
                      new Date(date),
                      "EEEE, dd MMM yyyy"
                    )}
                  </div>

                  <div className="h-px flex-1 bg-gray-200" />
                </div>

                {/* TASK GRID */}
                <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">

                  {groupedTasks[date].map((task: Task) => (

                    <div
                      key={task.id}
                      onClick={() => setSelectedTaskId(task.id)}
                      className="group cursor-pointer rounded-[28px] border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)]"
                    >

                      <div className="flex h-full flex-col justify-between">

                        {/* TOP */}
                        <div>

                          {/* TOP BAR */}
                          <div className="mb-4 flex items-center justify-between gap-3">

                            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-blue-700">

                              {task.readableId
                                ? `CYN-0${task.readableId}`
                                : "N/A"}
                            </span>

                            {task.priority && (

                              <div className="flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5">

                                <span
                                  className="h-2.5 w-2.5 rounded-full"
                                  style={{
                                    backgroundColor:
                                      task.priority.color,
                                  }}
                                />

                                <span className="text-[11px] font-bold uppercase tracking-wide text-gray-600">
                                  {task.priority.name}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* TITLE */}
                          <h3 className="text-xl font-black text-gray-900 transition-colors group-hover:text-indigo-600">

                            {task.title}
                          </h3>

                          {/* DESCRIPTION */}
                          <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-gray-600">

                            {task.description}
                          </p>

                          {/* META */}
                          <div className="mt-6 space-y-3">

                            {/* DEADLINE */}
                            <div className="flex items-center gap-3 rounded-2xl bg-[#fafbff] px-4 py-3">

                              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">

                                <Clock className="h-5 w-5 text-indigo-600" />
                              </div>

                              <div>

                                <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                                  Deadline
                                </p>

                                <p className="mt-1 text-sm font-semibold text-gray-800">

                                  {format(
                                    new Date(task.deadline),
                                    "dd MMM yyyy, hh:mm a"
                                  )}
                                </p>
                              </div>
                            </div>

                            {/* ASSIGNED */}
                            <div className="flex items-center justify-between rounded-2xl bg-[#fafbff] px-4 py-3">

                              <div>

                                <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                                  Assigned By
                                </p>

                                <p className="mt-1 text-sm font-semibold text-indigo-600">

                                  {task.assignedBy?.name || "N/A"}
                                </p>
                              </div>

                              <span
                                className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                                  TASK_STATUS_CONFIG[
                                    task.status as keyof typeof TASK_STATUS_CONFIG
                                  ]?.text || "text-gray-600"
                                } bg-white border border-gray-200`}
                              >
                                {task.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* ACTION */}
                        <div className="mt-6 flex justify-end">

                          {task.status !== "COMPLETED" && (

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleComplete(task.id);
                              }}
                              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5"
                            >

                              <CheckCircle className="h-4 w-4" />
                              Mark Complete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )}

    {/* TASK DETAIL MODAL */}
    {selectedTaskId && (

      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        onClick={() => setSelectedTaskId(null)}
      >

        <div
          className="relative max-h-[95vh] w-full max-w-6xl overflow-hidden rounded-[32px] bg-white shadow-[0_30px_80px_rgba(0,0,0,0.25)]"
          onClick={(e) => e.stopPropagation()}
        >

          {/* CLOSE */}
          <button
            onClick={() => setSelectedTaskId(null)}
            className="absolute right-5 top-5 z-50 flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-lg transition-all hover:scale-105 hover:bg-gray-100"
          >

            <X className="h-5 w-5 text-gray-700" />
          </button>

          {/* CONTENT */}
          <div className="max-h-[95vh] overflow-y-auto">

            <ClientTaskDetail taskId={selectedTaskId} />
          </div>
        </div>
      </div>
    )}
  </div>
);
}
