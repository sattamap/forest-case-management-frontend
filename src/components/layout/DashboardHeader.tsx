
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

function DashboardHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      // AuthContext clears local user state even if logout fails.
      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="flex min-h-20 items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">

      <div>
        <h2 className="text-lg font-bold text-slate-800">
          Forest Case Management System
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Department of Forest, Bangladesh
        </p>
      </div>

      <div className="flex items-center gap-4">

        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-slate-800">
            {user?.name}
          </p>
          <p className="text-xs text-slate-500">
            {user?.email}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-bold text-green-900">
          {user?.name?.charAt(0).toUpperCase() ?? "U"}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 sm:px-4 sm:text-sm"
        >
          Logout
        </button>

      </div>
    </header>
  );
}

export default DashboardHeader;
