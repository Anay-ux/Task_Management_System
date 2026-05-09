import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SidebarLink({
  href,
  icon,
  label,
  sidebarOpen,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  sidebarOpen: boolean;
}) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link href={href}>
      <div
        className={clsx(
          "group relative mx-3 my-1.5 flex items-center rounded-xl transition-all duration-200",
          sidebarOpen
            ? "px-4 py-3"
            : "justify-center px-0 py-3",
          isActive
            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
            : "text-slate-400 hover:bg-slate-800 hover:text-white"
        )}
      >

        {/* ACTIVE BAR */}
        {isActive && (
          <div className="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white" />
        )}

        {/* ICON */}
        <div
          className={clsx(
            "flex items-center justify-center transition-all duration-200",
            sidebarOpen ? "h-5 w-5" : "h-6 w-6"
          )}
        >
          {icon}
        </div>

        {/* LABEL */}
        {sidebarOpen && (
          <span className="ml-3 text-sm font-semibold tracking-wide">
            {label}
          </span>
        )}
      </div>
    </Link>
  );
}