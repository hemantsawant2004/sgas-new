import React, { useMemo, useState } from "react";
import { navItemAdmin } from "../config/sidebarMenus";
import { navIteGuide } from "../config/sidebarMenus";
import { navStudent } from "../config/sidebarMenus";
import { NavLink, useLocation } from "react-router-dom";

interface SidebarProps {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  userDept?: string;
  userSubDept?: string;
  userRole?: string;
  sidebarOpen?: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

function Sidebar({
  userRole,
  sidebarOpen,
}: SidebarProps) {
  const location = useLocation();
  const navItems = useMemo(
    () =>
      userRole === "admin"
        ? navItemAdmin
        : userRole === "guide"
          ? navIteGuide
          : userRole === "student"
            ? navStudent
            : [],
    [userRole]
  );
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    Reports: true,
  });

  return (
    <>
      <aside
        className={`
          hidden md:flex flex-col bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900
          border-r border-slate-700/50 py-6 transition-all duration-300 ease-in-out
          ${sidebarOpen ? "w-64" : "w-20"}
        `}
      >
        <nav className="flex-1 space-y-2 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const children = (item as any).children as
              | Array<{ label: string; to: string; icon: React.ComponentType<{ className?: string }> }>
              | undefined;
            const hasChildren = Boolean(children?.length);
            const isParentActive = location.pathname.startsWith(item.to);
            const isExpanded = sidebarOpen && (openGroups[item.label] ?? isParentActive);

            if (hasChildren && children) {
              return (
                <div key={item.label} className="space-y-2">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenGroups((current) => ({
                        ...current,
                        [item.label]: !(current[item.label] ?? isParentActive),
                      }))
                    }
                    className={`
                      group relative flex w-full items-center gap-4 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200
                      ${isParentActive
                        ? "bg-gray-400 text-white shadow-lg shadow-indigo-500/20"
                        : "text-slate-300 hover:bg-slate-700/60 hover:text-white"}
                    `}
                  >
                    <div
                      className={`
                        flex h-9 w-9 items-center justify-center rounded-lg transition-all
                        ${sidebarOpen ? "bg-slate-700/50" : "bg-transparent"}
                        group-hover:bg-indigo-500/20
                      `}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <span
                      className={`
                        whitespace-nowrap transition-all duration-300
                        ${sidebarOpen ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0"}
                      `}
                    >
                      {item.label}
                    </span>

                    {sidebarOpen ? (
                      <span
                        className={`ml-auto text-xs transition-transform duration-300 ${isExpanded ? "rotate-90" : ""}`}
                      >
                        ›
                      </span>
                    ) : null}
                  </button>

                  {isExpanded ? (
                    <div className="space-y-1 pl-4">
                      {children.map((child, index) => {
                        const ChildIcon = child.icon;

                        return (
                          <NavLink
                            key={child.to}
                            to={child.to}
                            className={({ isActive }) =>
                              `
                                flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all duration-300
                                ${isActive
                                  ? "bg-slate-700 text-white shadow-md"
                                  : "text-slate-400 hover:bg-slate-700/40 hover:text-white"}
                              `
                            }
                            style={{
                              animationDelay: `${index * 60}ms`,
                            }}
                          >
                            <ChildIcon className="h-4 w-4 shrink-0" />
                            <span className="truncate">{child.label}</span>
                          </NavLink>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/app"}
                className={({ isActive }) =>
                  `
                    group relative flex items-center gap-4 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200
                    ${isActive
                      ? "bg-gray-400 text-white shadow-lg shadow-indigo-500/20"
                      : "text-slate-300 hover:bg-slate-700/60 hover:text-white"}
                  `
                }
              >
                <div
                  className={`
                    flex h-9 w-9 items-center justify-center rounded-lg transition-all
                    ${sidebarOpen ? "bg-slate-700/50" : "bg-transparent"}
                    group-hover:bg-indigo-500/20
                  `}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <span
                  className={`
                    whitespace-nowrap transition-all duration-300
                    ${sidebarOpen ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0"}
                  `}
                >
                  {item.label}
                </span>

                <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-indigo-500 opacity-0 group-[.active]:opacity-100" />
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
