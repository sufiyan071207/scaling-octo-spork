import { Link, useLocation } from "react-router-dom";
import { Home, MonitorPlay, Upload, FileVideo, LogOut } from "lucide-react";
import clsx from "clsx";
import { useAuth } from "../contexts/AuthContext";

const navItems = [
  { icon: Home, label: "Dashboard", path: "/" },
  { icon: MonitorPlay, label: "Channels", path: "/channels" },
  { icon: Upload, label: "Upload", path: "/upload" },
  { icon: FileVideo, label: "Processing & Publish", path: "/publish" },
];

export default function Sidebar() {
  const location = useLocation();
  const { logout } = useAuth();

  return (
    <aside className="w-64 bg-white shadow-md flex flex-col h-full fixed left-0 top-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-blue-600">ShortsAuto</h1>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-600 hover:bg-gray-50"
              )}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t">
        <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 w-full rounded-lg transition-colors"
        >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
