"use client";

import Image from "next/image";
import { ReactNode, useEffect, useRef, useState } from "react";

import {
  Menu,
  User,
  CircleCheck,
  ListCheck,
  LogOut,
  X,
  Home,
} from "lucide-react";

import { SidebarLink } from "@/components/sidebarLinkComponent";
import API_BASE_URL from "@/lib/api";

export default function EmployeeLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] =
    useState(true);

  const [mobileSidebarOpen, setMobileSidebarOpen] =
    useState(false);

  const [dropdownOpen, setDropdownOpen] =
    useState(false);

  const [employeeName, setEmployeeName] =
    useState("Employee");

  const [isMobile, setIsMobile] =
    useState(false);

  const dropdownRef =
    useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkMobile();

    window.addEventListener(
      "resize",
      checkMobile
    );

    return () =>
      window.removeEventListener(
        "resize",
        checkMobile
      );
  }, []);

  useEffect(() => {
    const handleClickOutside = (
      event: MouseEvent
    ) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target as Node
        )
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () =>
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      const token =
        localStorage.getItem("token");

      const res = await fetch(
        `${API_BASE_URL}/api/users/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.ok) {
        const data = await res.json();
        setEmployeeName(data.name);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      localStorage.removeItem("token");
      window.location.href = "/";
    } catch (err) {
      console.error(
        "Logout failed",
        err
      );
    }
  };

  const toggleSidebar = () => {
    if (isMobile) {
      setMobileSidebarOpen(
        !mobileSidebarOpen
      );
    } else {
      setSidebarOpen(!sidebarOpen);
    }
  };

  const closeMobileSidebar = () => {
    if (isMobile) {
      setMobileSidebarOpen(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#f5f7fb]">

      {/* MOBILE OVERLAY */}
      {isMobile &&
        mobileSidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={() =>
              setMobileSidebarOpen(false)
            }
          />
        )}

      {/* DESKTOP SIDEBAR */}
      <aside
        className={`${
          sidebarOpen
            ? "w-64"
            : "w-20"
        } hidden lg:flex flex-col border-r border-slate-800 bg-[#111827] transition-all duration-300`}
      >

        {/* TOP */}
        <div className="flex h-24 items-center justify-between border-b border-slate-800 px-5">

          {/* OPEN */}
          {sidebarOpen ? (
            <div className="flex w-full items-center justify-between gap-3">

              {/* LOGO */}
              <div className="flex items-center gap-3 overflow-hidden">

                <Image
                  src="/cynox-logo.png"
                  alt="Cynox Security"
                  width={140}
                  height={40}
                  className="h-9 w-auto object-contain"
                  priority
                />
              </div>

              {/* TOGGLE */}
              <button
                onClick={toggleSidebar}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-all hover:bg-slate-800 hover:text-white"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          ) : (

            /* COLLAPSED */
            <div className="flex w-full flex-col items-center gap-4">

              <button
                onClick={toggleSidebar}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-all hover:bg-slate-800 hover:text-white"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>

        {/* NAVIGATION */}
        <div className="flex-1 overflow-y-auto py-6">

          <div className="mb-6 px-5">

            {sidebarOpen && (
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Navigation
              </p>
            )}
          </div>

          <SidebarLink
            href="/employee/dashboard"
            icon={<Home className="h-5 w-5" />}
            label="Dashboard"
            sidebarOpen={sidebarOpen}
          />

          <SidebarLink
            href="/employee/currentTask"
            icon={
              <CircleCheck className="h-5 w-5" />
            }
            label="Current Tasks"
            sidebarOpen={sidebarOpen}
          />

          <SidebarLink
            href="/employee/previousTask"
            icon={
              <ListCheck className="h-5 w-5" />
            }
            label="Previous Tasks"
            sidebarOpen={sidebarOpen}
          />
        </div>

        {/* FOOTER */}
        <div className="border-t border-slate-800 p-5">

          <div
            className={`flex items-center ${
              sidebarOpen
                ? "gap-3"
                : "justify-center"
            }`}
          >

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-800">
              <User className="h-5 w-5 text-slate-300" />
            </div>

            {sidebarOpen && (
              <div className="overflow-hidden">

                <p className="truncate text-sm font-semibold text-white">
                  {employeeName}
                </p>

                <p className="text-xs text-slate-400">
                  Employee
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* MOBILE SIDEBAR */}
      <aside
        className={`fixed left-0 top-0 z-50 h-full w-[280px] border-r border-slate-800 bg-[#111827] transition-transform duration-300 lg:hidden ${
          mobileSidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >

        {/* TOP */}
        <div className="flex h-24 items-center justify-between border-b border-slate-800 px-5">

          {/* LOGO */}
          <div className="flex items-center gap-3">

            <Image
              src="/cynox-logo.png"
              alt="Cynox Security"
              width={140}
              height={40}
              className="h-9 w-auto object-contain"
              priority
            />
          </div>

          {/* CLOSE */}
          <button
            onClick={() =>
              setMobileSidebarOpen(false)
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-all hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* NAV */}
        <div
          className="py-6"
          onClick={closeMobileSidebar}
        >

          <SidebarLink
            href="/employee/dashboard"
            icon={<Home className="h-5 w-5" />}
            label="Dashboard"
            sidebarOpen={true}
          />

          <SidebarLink
            href="/employee/currentTask"
            icon={
              <CircleCheck className="h-5 w-5" />
            }
            label="Current Tasks"
            sidebarOpen={true}
          />

          <SidebarLink
            href="/employee/previousTask"
            icon={
              <ListCheck className="h-5 w-5" />
            }
            label="Previous Tasks"
            sidebarOpen={true}
          />
        </div>

        {/* MOBILE FOOTER */}
        <div className="mt-auto border-t border-slate-800 p-5">

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-800">
              <User className="h-5 w-5 text-slate-300" />
            </div>

            <div className="overflow-hidden">

              <p className="truncate text-sm font-semibold text-white">
                {employeeName}
              </p>

              <p className="text-xs text-slate-400">
                Employee
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className="relative flex flex-1 flex-col overflow-hidden">

        {/* TOPBAR */}
        <header className="sticky top-0 z-30 border-b border-gray-200 bg-[#111827] backdrop-blur-xl">

          <div className="flex h-20 items-center justify-between px-4 lg:px-8">

            {/* LEFT */}
            <div className="flex items-center gap-4">

              {/* MOBILE TOGGLE */}
              <button
                onClick={toggleSidebar}
                className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gray-200 bg-white text-gray-700 shadow-sm lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div>

                <h2 className="text-2xl font-black tracking-tight text-white">
                  Welcome back,
                </h2>

                <p className="text-sm text-gray-500">
                  Manage your assigned workflow efficiently
                </p>
              </div>
            </div>

            {/* RIGHT */}
            <div
              className="relative"
              ref={dropdownRef}
            >

              <button
                onClick={() =>
                  setDropdownOpen(
                    !dropdownOpen
                  )
                }
                className="flex items-center gap-3 rounded-2xl px-3 py-2 shadow-sm transition-all hover:bg-gray-800"
              >

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600">
                  <User className="h-5 w-5 text-white" />
                </div>

                <div className="hidden text-left md:block">

                  <p className="text-sm font-bold text-white">
                    {employeeName}
                  </p>

                  <p className="text-xs text-gray-500">
                    Employee
                  </p>
                </div>
              </button>

              {/* DROPDOWN */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-3 w-56 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-5 py-4 text-sm font-semibold text-red-600 transition-all hover:bg-red-50"
                  >

                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}