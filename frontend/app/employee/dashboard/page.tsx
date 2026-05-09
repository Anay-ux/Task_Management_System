"use client";

import { useEffect, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import API_BASE_URL from "@/lib/api";
import { Loader2, CheckCircle, Clock } from "lucide-react";
import { TaskStatus, TASK_STATUS_CONFIG } from "@/lib/taskStatus";
import ClientTaskDetail from "@/components/ClientTaskDetail";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { TriangleAlert, X } from "lucide-react";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Task {
  id: string;
  readableId?: number;
  title: string;
  description: string;
  deadline: string;
  status: TaskStatus;
  priority: { code: string; name: string; color: string };
  assignedBy?: { id: string; name: string };
  assignedTo?: { id: string; name: string };
  createdAt: string;
}

export default function EmployeeDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        setError("No authentication token found");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/tasks/my-tasks`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch tasks");
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      console.error("Error fetching tasks:", err);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleComplete = async (taskId: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found.");

      const task = tasks.find((t) => t.id === taskId);
      if (!task) throw new Error("Task not found.");

      const now = new Date();
      const deadline = new Date(task.deadline);
      const newStatus = now < deadline ? "COMPLETED" : "DELAYED";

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

      await fetchTasks();
    } catch (err: unknown) {
      console.error("Error updating task status:", err);
      // Ideally show a toast here
    }
  };

  // Calculate KPIs
  const totalTasks = tasks.length;
  // Active tasks for display
  const activeTasks = tasks
    .filter(
      (t) =>
        t.status === TASK_STATUS_CONFIG.PENDING.label ||
        t.status === TASK_STATUS_CONFIG.ACTIVE.label,
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const delayedTasks = tasks
    .filter((t) => t.status === TASK_STATUS_CONFIG.DELAYED.label)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const completedTasks = tasks.filter(
    (t) => t.status === TASK_STATUS_CONFIG.COMPLETED.label,
  );

  const completionRate =
    totalTasks > 0
      ? Math.round(
        ((completedTasks.length + delayedTasks.length) / totalTasks) * 100,
      )
      : 0;

  if (loading && tasks.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center text-red-500">
        {error}
      </div>
    );
  }

  return (
  <div className="min-h-screen bg-[#f5f7fb] p-5 text-gray-900">

    {/* HEADER */}
    <div className="rounded-[32px] border border-gray-200 bg-white p-8 shadow-sm">

      <div className="flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">

        {/* LEFT */}
        <div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">
            Employee Workspace
          </p>

          <h1 className="text-4xl font-black tracking-tight text-gray-900">
            My Dashboard
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-500">
            Track assigned tasks, monitor deadlines and manage your operational workflow efficiently.
          </p>
        </div>

        {/* RIGHT */}
        <div className="rounded-3xl bg-[#fafbff] px-6 py-5">

          <p className="text-sm font-semibold text-gray-500">
            Completion Rate
          </p>

          <h2 className="mt-2 text-4xl font-black text-indigo-600">
            {completionRate}%
          </h2>
        </div>
      </div>

      {/* KPI ROW */}
      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">

        {/* TOTAL */}
        <Card className="rounded-3xl border border-gray-100 bg-[#fafbff] shadow-none">

          <div className="flex items-center justify-between p-6">

            <div>

              <p className="text-sm font-semibold text-gray-500">
                Total Tasks
              </p>

              <h2 className="mt-3 text-4xl font-black text-gray-900">
                {totalTasks}
              </h2>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100">
              <Clock className="h-8 w-8 text-indigo-600" />
            </div>
          </div>
        </Card>

        {/* ACTIVE */}
        <Card className="rounded-3xl border border-gray-100 bg-[#fafbff] shadow-none">

          <div className="flex items-center justify-between p-6">

            <div>

              <p className="text-sm font-semibold text-gray-500">
                Active Tasks
              </p>

              <h2 className="mt-3 text-4xl font-black text-blue-600">
                {activeTasks.length}
              </h2>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100">
              <Loader2 className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </Card>

        {/* DELAYED */}
        <Card className="rounded-3xl border border-gray-100 bg-[#fafbff] shadow-none">

          <div className="flex items-center justify-between p-6">

            <div>

              <p className="text-sm font-semibold text-gray-500">
                Delayed Tasks
              </p>

              <h2 className="mt-3 text-4xl font-black text-rose-600">
                {delayedTasks.length}
              </h2>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100">
              <TriangleAlert className="h-8 w-8 text-rose-600" />
            </div>
          </div>
        </Card>
      </div>
    </div>

    {/* MAIN GRID */}
    <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-[1.5fr_0.8fr]">

      {/* LEFT SIDE */}
      <div className="space-y-8">

        {/* KEEP YOUR EXISTING TASKS CARD EXACTLY AS IT IS */}
        {/* START */}

        <Card className="overflow-hidden rounded-[32px] border-0 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)]">

          <CardHeader className="border-b border-gray-100 px-7 py-6">

            <div className="flex items-center justify-between">

              <div>

                <CardTitle className="text-2xl font-black text-gray-900">
                  My Tasks
                </CardTitle>

                <p className="mt-1 text-sm text-gray-500">
                  Tasks currently assigned to you
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5 p-7">

            {tasks.length > 0 ? (
              tasks.map((task) => (

                <div
                  key={task.id}
                  onClick={() => setSelectedTaskId(task.id)}
                  className="cursor-pointer rounded-[28px] border border-gray-100 bg-[#fafbff] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
                >

                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                    {/* LEFT */}
                    <div className="flex-1">

                      <div className="mb-3 flex flex-wrap items-center gap-3">

                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-blue-700">
                          CYN-0{task.readableId}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                            TASK_STATUS_CONFIG[task.status]
                              ?.text || ""
                          } bg-white border border-gray-200`}
                        >
                          {task.status}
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
                          Deadline
                        </p>

                        <p className="mt-2 text-sm font-semibold text-gray-800">
                          {task.deadline
                            ? format(new Date(task.deadline), "PPPpp")
                            : "N/A"}
                        </p>
                      </div>

                      {task.status !== "COMPLETED" && (
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleComplete(task.id);
                          }}
                          className="h-12 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 text-sm font-bold text-white shadow-lg shadow-indigo-200"
                        >
                          Mark Complete
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (

              <div className="rounded-3xl border border-dashed border-gray-200 bg-gray-50 p-16 text-center">

                <Clock className="mx-auto h-14 w-14 text-gray-300" />

                <h3 className="mt-5 text-xl font-bold text-gray-700">
                  No Tasks Available
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Assigned tasks will appear here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* END */}
      </div>

      {/* RIGHT SIDE */}
      <div className="space-y-8">

        {/* PERFORMANCE */}
        <Card className="overflow-hidden rounded-[32px] border-0 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)]">

          <div className="border-b border-gray-100 px-7 py-6">

            <h2 className="text-2xl font-black text-gray-900">
              Performance
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Overall task completion analytics
            </p>
          </div>

          <div className="p-8">

            <div className="flex justify-center">

              <div className="relative h-60 w-60">

                {/* KEEP YOUR EXISTING DONUT CHART AS IT IS */}
                <DonutChart percentage={completionRate} />

                <div className="absolute inset-0 flex flex-col items-center justify-center">

                  <span className="text-5xl font-black text-gray-900">
                    {completionRate}%
                  </span>

                  <span className="mt-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
                    Completion
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-3xl bg-[#fafbff] p-5">

              <div className="flex items-center justify-between">

                <span className="text-sm font-medium text-gray-600">
                  Completed Tasks
                </span>

                <span className="text-lg font-bold text-emerald-600">
                  {completedTasks.length}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between">

                <span className="text-sm font-medium text-gray-600">
                  Delayed Tasks
                </span>

                <span className="text-lg font-bold text-rose-600">
                  {delayedTasks.length}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>

    {/* TASK DETAIL MODAL */}
{selectedTaskId && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">

    <div className="relative max-h-[95vh] w-full max-w-6xl overflow-hidden rounded-[32px] bg-white shadow-[0_30px_80px_rgba(0,0,0,0.25)]">

      {/* CLOSE BUTTON */}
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

function KPICard({
  title,
  value,
  color,
}: {
  title: string;
  value: number | string;
  color: string;
}) {
  return (
    <Card
      className={`border shadow-sm transform transition-all hover:scale-[1.02] ${color}`}
    >
      <div className="p-4">
        <p className="text-sm font-medium opacity-80">{title}</p>
        <p className="text-3xl font-bold mt-1">{value}</p>
      </div>
    </Card>
  );
}

function DetailedTaskCard({
  task,
  isDelayed = false,
  onClick,
  onComplete,
}: {
  task: Task;
  isDelayed?: boolean;
  onClick: () => void;
  onComplete: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`relative bg-white shadow-sm rounded-lg border ${isDelayed
        ? "border-red-200 bg-red-50/30"
        : "border-indigo-100 hover:border-indigo-300"
        } hover:shadow-md transition-all duration-200 cursor-pointer p-4`}
    >
      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-start gap-2">
          <div className="flex-1">
            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded mb-1 inline-block">
              {task.readableId ? `CYN-0${task.readableId}` : "N/A"}
            </span>
            <h4
              className={`text-base font-semibold ${isDelayed ? "text-red-700" : "text-indigo-700"} line-clamp-1`}
            >
              {task.title}
            </h4>
          </div>
          {task.priority && (
            <div className="flex items-center gap-1.5 shrink-0 bg-gray-50 px-2 py-1 rounded-full border border-gray-100">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: task.priority.color }}
              />
              <span className="text-[10px] uppercase font-bold text-gray-600">
                {task.priority.name}
              </span>
            </div>
          )}
        </div>

        <p className="text-gray-600 text-sm line-clamp-2">{task.description}</p>

        <div className="flex items-center justify-between mt-1">
          <div className="flex flex-col gap-1">
            <div className="flex items-center text-xs text-gray-500">
              <Clock className="w-3.5 h-3.5 mr-1 text-indigo-500" />
              <span className={isDelayed ? "text-red-600 font-medium" : ""}>
                {format(new Date(task.deadline), "dd MMM, hh:mm a")}
              </span>
            </div>
            <div className="text-xs text-gray-500">
              By:{" "}
              <span className="font-medium text-indigo-600">
                {task.assignedBy?.name || "N/A"}
              </span>
            </div>
          </div>

          {!isDelayed && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onComplete();
              }}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors duration-200"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Complete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function DonutChart({ percentage }: { percentage: number }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex items-center justify-center transform -rotate-90">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 120 120"
        className="w-full h-full"
      >
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="transparent"
          stroke="#E5E7EB"
          strokeWidth="12"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="transparent"
          stroke="#4F46E5"
          strokeWidth="12"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
    </div>
  );
}
