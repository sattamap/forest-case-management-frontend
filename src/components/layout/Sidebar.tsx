
import { NavLink } from "react-router-dom";
import type { UserRole } from "../../types/auth.types";

interface SidebarProps {
  role: UserRole;
}

interface MenuItem {
  label: string;
  path?: string;
  icon: string;
}

const roleMenus: Record<UserRole, MenuItem[]> = {
  super_admin: [
    { label: "Dashboard", path: "/dashboard", icon: "⌂" },
    { label: "User Management", icon: "♙" },
    { label: "Case Management", icon: "▤" },
    { label: "All Cases", icon: "▣" },
    { label: "Audit Logs", icon: "◷" },
    { label: "System Settings", icon: "⚙" },
  ],
  admin: [
    { label: "Dashboard", path: "/dashboard", icon: "⌂" },
    { label: "Case Management", icon: "▤" },
    { label: "All Cases", icon: "▣" },
    { label: "Reports", icon: "▥" },
  ],
  moderator: [
    { label: "Dashboard", path: "/dashboard", icon: "⌂" },
    { label: "Assigned Cases", icon: "▤" },
    { label: "Data Entry Officers", icon: "♙" },
  ],
  data_entry: [
    { label: "Dashboard", path: "/dashboard", icon: "⌂" },
    { label: "My Cases", icon: "▤" },
    { label: "Create New Case", icon: "+" },
  ],
};

const roleLabels: Record<UserRole, string> = {
  super_admin: "Super Administrator",
  admin: "Administrator",
  moderator: "Moderator",
  data_entry: "Data Entry Officer",
};

function Sidebar({ role }: SidebarProps) {
  const menuItems = roleMenus[role];

  return (
    <aside className="flex min-h-full w-64 shrink-0 flex-col bg-[#173d30] text-white">

      {/* Brand */}
      <div className="border-b border-white/10 px-6 py-6">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🌳</span>

          <div>
            <h1 className="text-xl font-bold tracking-wide">FCMS</h1>
            <p className="mt-1 text-[10px] tracking-wider text-green-200">
              FOREST CASE MANAGEMENT
            </p>
          </div>
        </div>
      </div>

      {/* Role */}
      <div className="border-b border-white/10 px-6 py-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-green-300">
          Logged in as
        </p>
        <p className="mt-1 text-sm font-semibold">
          {roleLabels[role]}
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-5">
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-wider text-green-300">
          Main Menu
        </p>

        {menuItems.map((item) =>
          item.path ? (
            <NavLink
              key={item.label}
              to={item.path}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                  isActive
                    ? "bg-white/15 font-semibold text-white"
                    : "text-green-100 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <span className="w-5 text-center text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ) : (
            <div
              key={item.label}
              title="This module will be implemented in a future lesson."
              className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-3 text-sm text-green-100/60"
            >
              <span className="w-5 text-center text-lg">{item.icon}</span>
              <span>{item.label}</span>
              <span className="ml-auto text-[9px] text-green-300/70">
                SOON
              </span>
            </div>
          )
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 px-6 py-4">
        <p className="text-[10px] leading-5 text-green-200/70">
          Department of Forest
          <br />
          Government of Bangladesh
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
