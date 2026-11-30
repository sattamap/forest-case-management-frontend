
import { useAuth } from "../../hooks/useAuth";

function DashboardPage() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-5xl">

        <header className="flex flex-col justify-between gap-4 rounded-xl bg-white p-6 shadow-sm sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-green-900">
              FCMS Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Forest Case Management System
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Logout
          </button>
        </header>

        <section className="mt-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            Welcome to FCMS
          </h2>

          <p className="mt-3 text-sm text-slate-600">
            You are successfully authenticated.
          </p>

          {user && (
            <div className="mt-5 space-y-2 border-t border-slate-100 pt-5 text-sm">
              <p>
                <span className="font-semibold">Name:</span>{" "}
                {user.name}
              </p>

              <p>
                <span className="font-semibold">Email:</span>{" "}
                {user.email}
              </p>

              <p>
                <span className="font-semibold">Role:</span>{" "}
                {user.role}
              </p>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}

export default DashboardPage;
