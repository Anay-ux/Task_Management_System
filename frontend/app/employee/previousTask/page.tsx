"use client";

import React, { useEffect, useState } from "react";
import API_BASE_URL from "@/lib/api";
import ClientTaskDetail from "@/components/ClientTaskDetail";
import { TaskStatus, TASK_STATUS_CONFIG } from "@/lib/taskStatus";
import {
  SelectField,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Archive,
  Clock,
  Loader2,
  TriangleAlert,
  X,
} from "lucide-react";

interface Task {
  id: string;
  readableId?: number;
  title: string;
  description: string;
  deadline: string;
  status: TaskStatus;
  assignedBy: { id: string; name: string };
  priority: { id: string; name: string; color: string; code: string };
  createdAt: string;
}

export default function PreviousTasksSection() {
  const [previousTasks, setPreviousTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [priorities, setPriorities] = useState<{ id: number; name: string }[]>(
    [],
  );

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

  useEffect(() => {
    const fetchPreviousTasks = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("No token found");

        const res = await fetch(`${API_BASE_URL}/api/tasks/previous`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error("Failed to fetch previous tasks");

        const data = await res.json();
        const tasksArray = Array.isArray(data)
          ? data
          : Array.isArray(data?.tasks)
            ? data.tasks
            : [];


        setPreviousTasks(tasksArray);
      } catch (err) {
        console.error("Error fetching previous tasks:", err);
        setError("Unable to load previous tasks. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchPreviousTasks();
  }, []);

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TASK_STATUS_CONFIG.COMPLETED.label:
        return TASK_STATUS_CONFIG.COMPLETED.text;
      case TASK_STATUS_CONFIG.DELAYED.label:
        return TASK_STATUS_CONFIG.DELAYED.text;
      default:
        return TASK_STATUS_CONFIG.ACTIVE.text;
    }
  };

  const filteredTasks = previousTasks.filter((task) => {
    // STRICTLY EXCLUDE ACTIVE TASKS
    if (task.status === "ACTIVE") return false;

    // Filter by Priority
    const priorityMatch =
      selectedPriority === "All" || task.priority?.name === selectedPriority;

    // Filter by Status
    const statusMatch =
      selectedStatus === "All" || task.status === selectedStatus;

    return priorityMatch && statusMatch;
  });

  // Group by date
  const groupedTasks = filteredTasks.reduce(
    (acc, task) => {
      const dateKey = task.createdAt
        ? new Date(task.createdAt).toISOString().split("T")[0]
        : "Unknown Date";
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
            Previous Tasks
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-500">
            Review completed and delayed assignments, track past work history and monitor delivery performance.
          </p>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 gap-4">

          {/* COMPLETED */}
          <div className="rounded-2xl bg-[#fafbff] px-6 py-5">

            <p className="text-sm font-semibold text-gray-500">
              Completed
            </p>

            <h2 className="mt-2 text-3xl font-black text-emerald-600">
              {
                previousTasks.filter(
                  (t) => t.status === "COMPLETED"
                ).length
              }
            </h2>
          </div>

          {/* DELAYED */}
          <div className="rounded-2xl bg-[#fafbff] px-6 py-5">

            <p className="text-sm font-semibold text-gray-500">
              Delayed
            </p>

            <h2 className="mt-2 text-3xl font-black text-rose-600">
              {
                previousTasks.filter(
                  (t) => t.status === "DELAYED"
                ).length
              }
            </h2>
          </div>
        </div>
      </div>
    </div>

    {/* FILTER BAR */}
    <div className="p-6">

      <div className="flex flex-wrap items-end gap-5">

        {/* PRIORITY */}
        <div className="space-y-2">

          <label className="text-sm font-semibold text-gray-600">
            Filter by Priority
          </label>

          <SelectField
            value={selectedPriority}
            onValueChange={setSelectedPriority}
          >

            <SelectTrigger className="h-12 w-[220px] rounded-2xl border-gray-200 bg-white">
              <SelectValue placeholder="All Priorities" />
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
                      className={`h-2.5 w-2.5 rounded-full ${
                        priority.name === "High"
                          ? "bg-red-500"
                          : priority.name === "Medium"
                            ? "bg-amber-500"
                            : priority.name === "Low"
                              ? "bg-emerald-500"
                              : "bg-gray-400"
                      }`}
                    />

                    {priority.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </SelectField>
        </div>

        {/* STATUS */}
        <div className="space-y-2">

          <label className="text-sm font-semibold text-gray-600">
            Filter by Status
          </label>

          <SelectField
            value={selectedStatus}
            onValueChange={setSelectedStatus}
          >

            <SelectTrigger className="h-12 w-[220px] rounded-2xl border-gray-200 bg-white">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>

            <SelectContent>

              <SelectItem value="All">
                All Statuses
              </SelectItem>

              <SelectItem value="COMPLETED">

                <span className="font-semibold text-emerald-600">
                  Completed
                </span>
              </SelectItem>

              <SelectItem value="DELAYED">

                <span className="font-semibold text-rose-600">
                  Delayed
                </span>
              </SelectItem>
            </SelectContent>
          </SelectField>
        </div>

        {/* INFO */}
        <div className="flex h-12 items-center rounded-2xl bg-indigo-50 px-5 text-sm font-medium text-indigo-700">
          Historical task records and completion analytics
        </div>
      </div>
    </div>

    {/* LOADING */}
    {loading && (

      <div className="mt-8 rounded-[32px] border border-gray-200 bg-white p-16 shadow-sm">

        <div className="flex flex-col items-center justify-center text-center">

          <Loader2 className="h-12 w-12 animate-spin text-indigo-600" />

          <h3 className="mt-6 text-2xl font-black text-gray-900">
            Loading Previous Tasks
          </h3>

          <p className="mt-2 text-gray-500">
            Fetching completed and delayed assignments...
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

            <Archive className="mx-auto h-16 w-16 text-gray-300" />

            <h3 className="mt-6 text-2xl font-black text-gray-900">
              No Previous Tasks
            </h3>

            <p className="mt-3 text-gray-500">
              Completed or delayed tasks will appear here.
            </p>
          </div>

        ) : (

          <div className="space-y-10">

            {sortedDates.map((dateKey) => (

              <div key={dateKey}>

                {/* DATE */}
                <div className="mb-5 flex items-center gap-4">

                  <div className="h-px flex-1 bg-gray-200" />

                  <div className="rounded-full border border-gray-200 bg-white px-5 py-2 text-sm font-bold text-gray-700 shadow-sm">

                    {dateKey === "Unknown Date"
                      ? "Unknown Deadline"
                      : new Date(dateKey).toLocaleDateString(
                          undefined,
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )}
                  </div>

                  <div className="h-px flex-1 bg-gray-200" />
                </div>

                {/* TASK GRID */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">

                  {groupedTasks[dateKey].map((task) => (

                    <div
                      key={task.id}
                      onClick={() => setSelectedTaskId(task.id)}
                      className="group cursor-pointer rounded-[28px] border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)]"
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

                            {task.title || "UNTITLED TASK"}
                          </h3>

                          {/* DESC */}
                          <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-gray-600">

                            {task.description ||
                              "No description provided."}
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

                                  {task.deadline
                                    ? new Date(
                                        task.deadline
                                      ).toLocaleString()
                                    : "N/A"}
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

                                  {task.assignedBy?.name ||
                                    "Unknown"}
                                </p>
                              </div>

                              <span
                                className={`rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide ${getStatusColor(
                                  task.status
                                )}`}
                              >
                                {task.status}
                              </span>
                            </div>
                          </div>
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
