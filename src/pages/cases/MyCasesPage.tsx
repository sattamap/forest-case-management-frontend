import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import DashboardLayout from "../../components/layout/DashboardLayout";
import { getMyCases } from "../../services/case.service";
import { useAuth } from "../../hooks/useAuth";
import type { Case } from "../../types/case.types";

function MyCasesPage() {
  const { user } = useAuth();

  const [cases, setCases] = useState<Case[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadCases = async () => {
      try {
        const result = await getMyCases();

        if (isMounted) {
          setCases(result);
          setError("");
        }
      } catch (err) {
        console.error("Unable to load cases:", err);

        if (isMounted) {
          setError("Unable to load cases. Please try again.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadCases();

    return () => {
      isMounted = false;
    };
  }, []);

  const getStatusClass = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-slate-100 text-slate-700";
      case "submitted":
        return "bg-blue-100 text-blue-700";
      case "under_review":
        return "bg-amber-100 text-amber-700";
      case "returned":
        return "bg-red-100 text-red-700";
      case "closed":
        return "bg-green-100 text-green-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const formatStatus = (status: string) =>
    status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {user?.role === "data_entry" ? "My Cases" : "Case Management"}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              View and manage the cases available to your account.
            </p>
          </div>

          {user?.role === "data_entry" && (
            <Link
              to="/cases/new"
              className="rounded-lg bg-[#173d30] px-5 py-3 text-sm font-semibold text-white hover:bg-[#245640]"
            >
              + Create New Case
            </Link>
          )}
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-800">Case Records</h2>
            <p className="mt-1 text-xs text-slate-500">
              {cases.length} case(s) found
            </p>
          </div>

          {isLoading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading cases...
            </div>
          ) : cases.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-medium text-slate-700">No cases found</p>
              <p className="mt-1 text-sm text-slate-500">
                Cases available to your account will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Case ID</th>
                    <th className="px-5 py-4">POR Number</th>
                    <th className="px-5 py-4">Division</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Created</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {cases.map((caseItem) => (
                    <tr key={caseItem._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-medium">
                        <Link
                          to={`/cases/${caseItem._id}`}
                          className="text-green-800 hover:underline"
                        >
                          {caseItem._id.slice(-8).toUpperCase()}
                        </Link>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {caseItem.formData.officeInformation?.porNumber
                          ? Object.values(
                              caseItem.formData.officeInformation.porNumber,
                            ).join("/")
                          : "—"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {caseItem.formData.officeInformation?.division || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                            caseItem.status,
                          )}`}
                        >
                          {formatStatus(caseItem.status)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {new Date(caseItem.createdAt).toLocaleDateString(
                          "en-GB",
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default MyCasesPage;
