// frontend/app/employee/previousTask/[id]/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import TaskDetailComponent from "../../../../components/taskDetailComponent";
import API_BASE_URL from "@/lib/api";
import { TaskStatus } from "@/lib/taskStatus";

import {
  Archive,
  ArrowLeft,
  Loader2,
  TriangleAlert,
} from "lucide-react";

import Link from "next/link";

type Task = {
  id: string;
  title: string;
  description: string;
  deadline: string;
  status: TaskStatus;
  logs: {
    id: string;
    description: string;
    createdAt: string;
  }[];
  priority?: {
    code: string;
    name: string;
    color: string;
  };
};

export default function PreviousTaskDetailPage() {
  const { id } = useParams();
  const taskId = id?.toString();

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null;

  useEffect(() => {
    if (!taskId || !token) {
      setLoading(false);

      if (!taskId) {
        setError("Task ID is missing.");
      }

      if (!token) {
        setError("Authentication token is missing.");
      }

      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const taskRes = await fetch(
          `${API_BASE_URL}/api/tasks/${taskId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (taskRes.ok) {
          const taskData = await taskRes.json();

          setTask(taskData.task || taskData);
        } else {
          const errorText = await taskRes.text();

          console.error(
            "API Fetch Error (Previous Task Detail):",
            taskRes.status,
            errorText
          );

          setError(
            `Failed to fetch task: ${taskRes.status} ${errorText}`
          );
        }
      } catch (err) {
        console.error(
          "Network Error (Previous Task Detail):",
          err
        );

        setError("Network error or server unavailable.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [taskId, token]);

  /* LOADING */
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f7fb] p-4 md:p-6 lg:p-8">

        <div className="mx-auto max-w-7xl">

          <div className="rounded-[32px] border border-gray-200 bg-white p-16 shadow-sm">

            <div className="flex flex-col items-center justify-center text-center">

              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-indigo-100">

                <Loader2 className="h-12 w-12 animate-spin text-indigo-600" />
              </div>

              <h2 className="mt-8 text-3xl font-black text-gray-900">
                Loading Previous Task
              </h2>

              <p className="mt-3 text-base text-gray-500">
                Fetching task history and activity logs...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ERROR */
  if (error) {
    return (
      <div className="min-h-screen bg-[#f5f7fb] p-4 md:p-6 lg:p-8">

        <div className="mx-auto max-w-5xl">

          <div className="rounded-[32px] border border-red-100 bg-white p-16 shadow-sm">

            <div className="flex flex-col items-center justify-center text-center">

              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-red-100">

                <TriangleAlert className="h-12 w-12 text-red-600" />
              </div>

              <h2 className="mt-8 text-3xl font-black text-gray-900">
                Failed To Load Task
              </h2>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-gray-500">
                {error}
              </p>

              <Link
                href="/employee/previousTask"
                className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition-all hover:-translate-y-1"
              >
                <ArrowLeft className="h-4 w-4" />
                Back To Previous Tasks
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* NOT FOUND */
  if (!task) {
    return (
      <div className="min-h-screen bg-[#f5f7fb] p-4 md:p-6 lg:p-8">

        <div className="mx-auto max-w-5xl">

          <div className="rounded-[32px] border border-gray-200 bg-white p-16 shadow-sm">

            <div className="flex flex-col items-center justify-center text-center">

              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100">

                <Archive className="h-12 w-12 text-gray-500" />
              </div>

              <h2 className="mt-8 text-3xl font-black text-gray-900">
                Task Not Found
              </h2>

              <p className="mt-4 text-base text-gray-500">
                The requested task history could not be found.
              </p>

              <Link
                href="/employee/previousTask"
                className="mt-8 inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-6 py-4 text-sm font-bold text-gray-700 transition-all hover:bg-gray-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back To Previous Tasks
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* PAGE */
  return (
    <div className="min-h-screen bg-[#f5f7fb] p-4 md:p-6 lg:p-8">

      <div className="mx-auto max-w-7xl space-y-8">

        {/* TOP BAR */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

          {/* LEFT */}
          <div>

            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">
              Employee Workspace
            </p>

            <h1 className="text-4xl font-black tracking-tight text-gray-900">
              Previous Task Details
            </h1>

            <p className="mt-3 max-w-2xl text-base leading-relaxed text-gray-500">
              Review completed task history, logs, deadlines and delivery records.
            </p>
          </div>

          {/* ACTION */}
          <Link
            href="/employee/previousTask"
            className="inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-6 py-4 text-sm font-bold text-gray-700 shadow-sm transition-all hover:-translate-y-1 hover:bg-gray-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back To Previous Tasks
          </Link>
        </div>

        {/* DETAIL */}
        <div className="overflow-hidden rounded-[32px] border border-gray-200 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)]">

          {/* KEEP TASK DETAIL COMPONENT EXACTLY AS IT IS */}
          <TaskDetailComponent
            initialTask={task}
            token={token}
          />
        </div>
      </div>
    </div>
  );
}