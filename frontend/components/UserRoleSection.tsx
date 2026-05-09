"use client";

import { useMemo, useState } from "react";

import {
  ChevronDown,
  ChevronRight,
  User,
  Shield,
  BriefcaseBusiness,
  Mail,
  Pencil,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  SelectField,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

interface UserRoleSectionProps {
  title: string;

  role: "ADMIN" | "MANAGER" | "EMPLOYEE";

  users: UserType[];

  departments: Department[];

  hardcodedRoles: Role[];

  editingUserId: string | null;

  editedUser: Partial<UserType>;

  setEditedUser: React.Dispatch<
    React.SetStateAction<Partial<UserType>>
  >;

  setEditingUserId: React.Dispatch<
    React.SetStateAction<string | null>
  >;

  handleSave: (userId: string) => void;

  handleDelete: (userId: string) => void;
}

const roleConfig = {
  ADMIN: {
    icon: Shield,
    badge: "bg-rose-100 text-rose-700",
    iconBg: "bg-rose-100",
    iconColor: "text-rose-600",
    border: "border-rose-100",
  },

  MANAGER: {
    icon: BriefcaseBusiness,
    badge: "bg-cyan-100 text-cyan-700",
    iconBg: "bg-cyan-100",
    iconColor: "text-cyan-600",
    border: "border-cyan-100",
  },

  EMPLOYEE: {
    icon: User,
    badge: "bg-indigo-100 text-indigo-700",
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-600",
    border: "border-indigo-100",
  },
};

export default function UserRoleSection({
  title,
  role,
  users,
  departments,
  hardcodedRoles,
  editingUserId,
  editedUser,
  setEditedUser,
  setEditingUserId,
  handleSave,
  handleDelete,
}: UserRoleSectionProps) {
  const [open, setOpen] = useState(false);

  const [departmentFilter, setDepartmentFilter] =
    useState("ALL");

  const config = roleConfig[role];

  const Icon = config.icon;

  const filteredUsers = useMemo(() => {
    if (departmentFilter === "ALL") return users;

    return users.filter((user) => {
      const dept =
        typeof user.department === "object"
          ? user.department?.name
          : user.department;

      return dept === departmentFilter;
    });
  }, [users, departmentFilter]);

  return (
    <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
      {/* HEADER */}

      <div
        onClick={() => setOpen(!open)}
        className="flex cursor-pointer flex-col gap-4 border-b border-gray-100 px-6 py-5 transition hover:bg-gray-50 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex items-center gap-4">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl ${config.iconBg}`}
          >
            <Icon
              className={`h-7 w-7 ${config.iconColor}`}
            />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {title}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {users.length} users
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* FILTER */}

          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full lg:w-[220px]"
          >
            <SelectField
              value={departmentFilter}
              onValueChange={setDepartmentFilter}
            >
              <SelectTrigger className="h-11 rounded-xl border-gray-200 bg-white">
                <SelectValue placeholder="Filter Department" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="ALL">
                  All Departments
                </SelectItem>

                {departments.map((dept) => (
                  <SelectItem
                    key={dept.id}
                    value={dept.name}
                  >
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </SelectField>
          </div>

          {/* COLLAPSE */}

          <button className="flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white transition hover:bg-gray-100">
            {open ? (
              <ChevronDown className="h-5 w-5 text-gray-600" />
            ) : (
              <ChevronRight className="h-5 w-5 text-gray-600" />
            )}
          </button>
        </div>
      </div>

      {/* CONTENT */}

      {open && (
        <div className="divide-y divide-gray-100">
          {filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl ${config.iconBg}`}
              >
                <Icon
                  className={`h-8 w-8 ${config.iconColor}`}
                />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-gray-800">
                No Users Found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                No users available in this department.
              </p>
            </div>
          ) : (
            filteredUsers.map((user) => (
              <div
                key={user.id}
                className="flex flex-col gap-5 px-6 py-5 transition hover:bg-gray-50 xl:flex-row xl:items-center xl:justify-between"
              >
                {/* LEFT */}

                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${config.iconBg}`}
                  >
                    <Icon
                      className={`h-6 w-6 ${config.iconColor}`}
                    />
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      {user.name}
                    </h3>

                    <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                      <Mail className="h-4 w-4" />

                      <span>{user.email}</span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${config.badge}`}
                      >
                        {user.role}
                      </span>

                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                        {typeof user.department ===
                        "object"
                          ? user.department?.name
                          : user.department ||
                            "No Department"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* RIGHT */}

                {editingUserId === user.id ? (
                  <div className="flex w-full flex-col gap-3 xl:w-[360px]">
                    {/* DEPARTMENT */}

                    <SelectField
                      value={
                        editedUser.departmentId || ""
                      }
                      onValueChange={(val) =>
                        setEditedUser({
                          ...editedUser,
                          departmentId: val,
                        })
                      }
                    >
                      <SelectTrigger className="h-11 rounded-xl border-gray-200">
                        <SelectValue placeholder="Department" />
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

                    {/* ROLE */}

                    <SelectField
                      value={editedUser.role || ""}
                      onValueChange={(val) =>
                        setEditedUser({
                          ...editedUser,
                          role: val,
                        })
                      }
                    >
                      <SelectTrigger className="h-11 rounded-xl border-gray-200">
                        <SelectValue placeholder="Role" />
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

                    {/* ACTIONS */}

                    <div className="flex gap-2">
                      <Button
                        onClick={() =>
                          handleSave(user.id)
                        }
                      >
                        Save
                      </Button>

                      <Button
                        variant="outline"
                        onClick={() =>
                          setEditingUserId(null)
                        }
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setEditingUserId(user.id);

                        setEditedUser({
                          departmentId:
                            user.departmentId || "",

                          role: user.role || "",
                        });
                      }}
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </Button>

                    <Button
                      variant="danger"
                      onClick={() =>
                        handleDelete(user.id)
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}