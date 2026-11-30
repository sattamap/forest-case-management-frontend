
import api from "./services/api";

function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="rounded-xl bg-white p-8 text-center shadow-md">
        <h1 className="text-2xl font-bold text-green-700">
          FCMS Frontend
        </h1>

        <p className="mt-3 text-slate-600">
          Axios configuration is ready.
        </p>

        <p className="mt-2 text-sm text-slate-500">
          API: {api.defaults.baseURL}
        </p>
      </div>
    </main>
  );
}

export default App;
