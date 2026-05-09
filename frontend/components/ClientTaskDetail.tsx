"use client";

import { useEffect, useState } from "react";

import TaskDetailComponent from "@/components/taskDetailComponent";

import API_BASE_URL from "@/lib/api";

import { TaskStatus } from "@/lib/taskStatus";

interface Task {
  id: string;

  readableId?: number;

  title: string;

  description: string;

  deadline: string;

  status: TaskStatus;

  logs: {
    id: string;
    description: string;
    createdAt: string;
  }[];

  assignedBy?: {
    id: string;
    username: string;
    email: string;
  };

  assignedTo?: {
    id: string;
    username: string;
    email: string;

    department?: {
      id: string;
      name: string;
    };
  };

  assignees?: {
    id: string;
    name: string;
    username: string;
    email: string;

    department?: {
      id: string;
      name: string;
    };
  }[];

  priority: {
    id: string;
    code: string;
    name: string;
    color: string;
  };
}

export default function ClientTaskDetail({
  taskId,
}: {
  taskId: string;
}) {
  const [task, setTask] = useState<Task | null>(
    null
  );

  const [error, setError] = useState<string | null>(
    null
  );

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Authentication required.");
      setLoading(false);

      return;
    }

    fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.status)
          data.status = data.status.toUpperCase();

        setTask(data);
      })
      .catch(() =>
        setError("Failed to load task.")
      )
      .finally(() => setLoading(false));
  }, [taskId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-10 text-center">
        <p className="text-red-500 font-medium">
          {error}
        </p>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="p-10 text-center text-gray-500">
        Task not found.
      </div>
    );
  }

  return (
    <div className="min-h-fit w-full overflow-hidden">
      <div className="rounded-3xl bg-white border border-gray-100 shadow-[0_10px_30px_rgba(0,0,0,0.04)] overflow-hidden">
        <TaskDetailComponent
          initialTask={task}
          token={localStorage.getItem("token")}
        />
      </div>
    </div>
  );
}