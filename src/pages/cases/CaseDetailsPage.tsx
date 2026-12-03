import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import DashboardLayout from "../../components/layout/DashboardLayout";
import RichTextEditor from "../../components/common/RichTextEditor";
import {
  getCaseById,
  getCaseHistory,
  startCaseReview,
  returnCaseForCorrection,
  forwardCaseToNextLevel,
} from "../../services/case.service";

import type {
  Case,
  CaseHistory,
  CaseUserAssignment,
} from "../../types/case.types";

import { useAuth } from "../../hooks/useAuth";

function getUserName(user: CaseUserAssignment): string {
  if (!user) return "Unknown";

  if (typeof user === "string") {
    return user;
  }

  return user.name;
}

function formatStatus(status: string): string {
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value?: string | null): string {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-GB");
}

function formatApprovalMethod(method?: "digital" | "manual"): string {
  if (method === "digital") return "Digital";
  if (method === "manual") return "Manual";
  return "—";
}

function getUserId(user: CaseUserAssignment): string | null {
  if (!user) return null;

  return typeof user === "string" ? user : user._id;
}

function CaseDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [caseRecord, setCaseRecord] = useState<Case | null>(null);
  const [history, setHistory] = useState<CaseHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewComments, setReviewComments] = useState("");
  const [isReviewActionLoading, setIsReviewActionLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadCase = async () => {
      if (!id) {
        setError("Invalid case ID.");
        setIsLoading(false);
        return;
      }

      try {
        const [caseData, historyData] = await Promise.all([
          getCaseById(id),
          getCaseHistory(id),
        ]);

        if (isMounted) {
          setCaseRecord(caseData);
          setHistory(historyData);
        }
      } catch (err) {
        console.error("Unable to load case details:", err);

        if (isMounted) {
          setError("Unable to load case details. Please try again.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadCase();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="p-10 text-center text-slate-500">
          Loading case details...
        </div>
      </DashboardLayout>
    );
  }

  if (error || !caseRecord) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error || "Case not found."}
          </p>

          <Link
            to="/cases"
            className="text-sm font-semibold text-green-800 hover:underline"
          >
            ← Back to Cases
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const office = caseRecord.formData.officeInformation;
  const offence = caseRecord.formData.offenceInformation;
  const accused = caseRecord.formData.accusedPersons ?? [];
  const witnesses = caseRecord.formData.witnesses ?? [];
  const forwarding = caseRecord.formData.forwardingInformation;
  const forestForwarding = forwarding?.toForestConservator;
  const magistrateForwarding = forwarding?.toMagistrate;

  const createdById =
    typeof caseRecord.createdBy === "string"
      ? caseRecord.createdBy
      : caseRecord.createdBy?._id;

  const isCaseOwner = createdById === user?.id;

  const canEditCase =
    user?.role === "data_entry" &&
    isCaseOwner &&
    (caseRecord.status === "draft" || caseRecord.status === "returned");

  const assignedToId = getUserId(caseRecord.assignedTo);

  const isAssignedModerator =
    user?.role === "moderator" &&
    assignedToId === user.id &&
    caseRecord.reviewLevel === "moderator";

  const canStartReview =
    isAssignedModerator && caseRecord.status === "submitted";

  const canTakeReviewAction =
    isAssignedModerator && caseRecord.status === "under_review";

  const handleStartReview = async () => {
    if (!id) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const updatedCase = await startCaseReview(id);
      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
    } catch (err) {
      console.error("Unable to start case review:", err);
      setError("Unable to start case review. Please try again.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  const handleReturnForCorrection = async () => {
    if (!id) return;

    const comments = reviewComments.trim();

    if (!comments) {
      setError("Please enter review comments before returning the case.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to return this case for correction?",
    );

    if (!confirmed) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const updatedCase = await returnCaseForCorrection(id, { comments });
      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
      setReviewComments("");
    } catch (err) {
      console.error("Unable to return case:", err);
      setError("Unable to return the case. Please try again.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  const handleForwardToAdmin = async () => {
    if (!id) return;

    const comments = reviewComments.trim();

    if (!comments) {
      setError("Please enter review comments before forwarding the case.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to forward this case to the Admin?",
    );

    if (!confirmed) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const updatedCase = await forwardCaseToNextLevel(id, { comments });
      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
      setReviewComments("");
    } catch (err) {
      console.error("Unable to forward case:", err);
      setError("Unable to forward the case. Please try again.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };
  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/cases"
              className="text-sm font-medium text-green-800 hover:underline"
            >
              ← Back to Cases
            </Link>

            <h1 className="mt-3 text-2xl font-bold text-slate-800">
              Case Details
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Case ID: {caseRecord._id}
            </p>
          </div>
          <div>
            {canEditCase && (
              <Link
                to={`/cases/${caseRecord._id}/edit`}
                className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white hover:bg-green-900"
              >
                Edit POR
              </Link>
            )}

            <span className="ml-2 rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800">
              {formatStatus(caseRecord.status)}
            </span>
          </div>
        </div>

        {/* Moderator review actions */}
        {(canStartReview || canTakeReviewAction) && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold text-slate-800">
              Moderator Review
            </h2>

            {canStartReview && (
              <div>
                <p className="mb-4 text-sm text-slate-600">
                  This case is assigned to you and is awaiting review. Start
                  reviewing it to enable the review actions.
                </p>

                <button
                  type="button"
                  onClick={() => void handleStartReview()}
                  disabled={isReviewActionLoading}
                  className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {isReviewActionLoading
                    ? "Starting review..."
                    : "Start Review"}
                </button>
              </div>
            )}

            {canTakeReviewAction && (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="reviewComments"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Review Comments
                    <span className="ml-1 text-red-600">*</span>
                  </label>

                  <textarea
                    id="reviewComments"
                    rows={6}
                    value={reviewComments}
                    onChange={(event) => setReviewComments(event.target.value)}
                    disabled={isReviewActionLoading}
                    placeholder="Enter your review observations or correction instructions..."
                    className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100 disabled:bg-slate-100"
                  />

                  <p className="mt-1 text-xs text-slate-500">
                    Comments are required for both returning and forwarding.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void handleReturnForCorrection()}
                    disabled={isReviewActionLoading || !reviewComments.trim()}
                    className="rounded-lg border border-red-600 px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {isReviewActionLoading
                      ? "Processing..."
                      : "Return for Correction"}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleForwardToAdmin()}
                    disabled={isReviewActionLoading || !reviewComments.trim()}
                    className="rounded-lg bg-[#173d30] px-5 py-3 text-sm font-semibold text-white hover:bg-[#245640] disabled:opacity-50"
                  >
                    {isReviewActionLoading
                      ? "Processing..."
                      : "Forward to Admin"}
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Workflow information */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-800">
            Workflow Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Review Level</p>
              <p className="mt-1 font-medium text-slate-800">
                {caseRecord.reviewLevel
                  ? formatStatus(caseRecord.reviewLevel)
                  : "None"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Administrative Review</p>
              <p className="mt-1 font-medium text-slate-800">
                {formatStatus(caseRecord.administrativeReviewStatus)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Official Approval</p>
              <p className="mt-1 font-medium text-slate-800">
                {formatStatus(caseRecord.officialApprovalStatus)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Created By</p>
              <p className="mt-1 font-medium text-slate-800">
                {getUserName(caseRecord.createdBy)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Assigned To</p>
              <p className="mt-1 font-medium text-slate-800">
                {getUserName(caseRecord.assignedTo)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Submitted At</p>
              <p className="mt-1 font-medium text-slate-800">
                {formatDate(caseRecord.submittedAt)}
              </p>
            </div>
          </div>
        </section>

        {/* Office information */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-800">
            1. Office Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Division</p>
              <p className="mt-1 font-medium">{office?.division || "—"}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500">POR Number</p>
              <p className="mt-1 font-medium">
                {office?.porNumber
                  ? Object.values(office.porNumber).join("/")
                  : "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">POR Date</p>
              <p className="mt-1 font-medium">{office?.porDate || "—"}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Revenue Station</p>
              <p className="mt-1 font-medium">
                {office?.revenueStation || "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Range</p>
              <p className="mt-1 font-medium">{office?.range || "—"}</p>
            </div>
          </div>
        </section>

        {/* Offence information */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-800">
            2. Offence Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-500">Offence Type</p>
              <p className="mt-1 font-medium">{offence?.offenceType || "—"}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Discovery Date and Time</p>
              <p className="mt-1 font-medium">
                {formatDate(offence?.discoveryDateTime)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Offence Location</p>
              <p className="mt-1 font-medium">
                {offence?.offenceLocation || "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Discovered By</p>
              <p className="mt-1 font-medium">{offence?.discoveredBy || "—"}</p>
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">
              Applicable Laws and Sections
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">
              {caseRecord.formData.applicableLawsAndSections || "—"}
            </p>
          </div>
        </section>

        {/* Accused persons */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-800">
            3. Accused Persons
          </h2>

          {accused.length === 0 ? (
            <p className="text-sm text-slate-500">
              No accused person information entered.
            </p>
          ) : (
            <div className="space-y-4">
              {accused.map((person, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <p className="mb-3 font-semibold text-slate-700">
                    Accused Person {index + 1}
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <p className="text-xs text-slate-500">Name</p>
                      <p className="mt-1">{person.name}</p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Father's Name</p>
                      <p className="mt-1">{person.fatherName}</p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Village</p>
                      <p className="mt-1">{person.village}</p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Police Station</p>
                      <p className="mt-1">{person.policeStation}</p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">District</p>
                      <p className="mt-1">{person.district}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Witnesses */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-800">4. Witnesses</h2>

          {witnesses.length === 0 ? (
            <p className="text-sm text-slate-500">No witnesses entered.</p>
          ) : (
            <ul className="list-inside list-disc space-y-2 text-sm text-slate-700">
              {witnesses.map((witness, index) => (
                <li key={index}>{witness}</li>
              ))}
            </ul>
          )}
        </section>

        {/* Detailed report */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-800">
            5. Detailed Report
          </h2>

          {caseRecord.formData.detailedReport?.content ? (
            <RichTextEditor
              content={caseRecord.formData.detailedReport.content}
              onChange={() => {}}
              readOnly={true}
            />
          ) : caseRecord.formData.detailedReport?.narrative?.trim() ? (
            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
              {caseRecord.formData.detailedReport.narrative}
            </p>
          ) : (
            <p className="text-sm text-slate-500">
              No detailed report available.
            </p>
          )}
        </section>

        {/* Accused statement */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-800">
            6. Statement of Accused
          </h2>

          <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
            {caseRecord.formData.accusedStatement || "—"}
          </p>
        </section>

        {/* Forwarding information */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 font-semibold text-slate-800">
            7. Forwarding Information
          </h2>

          {/* Forest Conservator */}
          <div>
            <h3 className="mb-4 font-medium text-slate-700">
              A. Forwarding to Forest Conservator
            </h3>

            {!forestForwarding ? (
              <p className="text-sm text-slate-500">
                No forwarding information available.
              </p>
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-500">Memo Number</p>
                    <p className="mt-1 font-medium">
                      {forestForwarding.memoNumber || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Memo Date</p>
                    <p className="mt-1 font-medium">
                      {forestForwarding.memoDate || "—"}
                    </p>
                  </div>
                </div>

                {forestForwarding.approval && (
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <h4 className="mb-3 text-sm font-semibold text-slate-700">
                      Approval Information
                    </h4>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <p className="text-xs text-slate-500">Approved By</p>
                        <p className="mt-1 font-medium">
                          {forestForwarding.approval.approvedBy || "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Designation</p>
                        <p className="mt-1 font-medium">
                          {forestForwarding.approval.designation || "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">
                          Approval Method
                        </p>
                        <p className="mt-1 font-medium">
                          {formatApprovalMethod(
                            forestForwarding.approval.approvalMethod,
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Approved At</p>
                        <p className="mt-1 font-medium">
                          {formatDate(forestForwarding.approval.approvedAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="my-6 border-t border-slate-200" />

          {/* Magistrate */}
          <div>
            <h3 className="mb-4 font-medium text-slate-700">
              B. Forwarding to Magistrate
            </h3>

            {!magistrateForwarding ? (
              <p className="text-sm text-slate-500">
                No forwarding information available.
              </p>
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-500">Memo Number</p>
                    <p className="mt-1 font-medium">
                      {magistrateForwarding.memoNumber || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Memo Date</p>
                    <p className="mt-1 font-medium">
                      {magistrateForwarding.memoDate || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Magistrate Office</p>
                    <p className="mt-1 font-medium">
                      {magistrateForwarding.magistrateOffice || "—"}
                    </p>
                  </div>
                </div>

                {magistrateForwarding.approval && (
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <h4 className="mb-3 text-sm font-semibold text-slate-700">
                      Approval Information
                    </h4>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <p className="text-xs text-slate-500">Approved By</p>
                        <p className="mt-1 font-medium">
                          {magistrateForwarding.approval.approvedBy || "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Designation</p>
                        <p className="mt-1 font-medium">
                          {magistrateForwarding.approval.designation || "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">
                          Approval Method
                        </p>
                        <p className="mt-1 font-medium">
                          {formatApprovalMethod(
                            magistrateForwarding.approval.approvalMethod,
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Approved At</p>
                        <p className="mt-1 font-medium">
                          {formatDate(magistrateForwarding.approval.approvedAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Activity history */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 font-semibold text-slate-800">
            Case Activity History
          </h2>

          {history.length === 0 ? (
            <p className="text-sm text-slate-500">
              No activity history available.
            </p>
          ) : (
            <div className="space-y-5">
              {history.map((item, index) => (
                <div
                  key={`${item.action}-${item.performedAt}-${index}`}
                  className="border-l-2 border-green-700 pl-4"
                >
                  <p className="font-semibold text-slate-800">
                    {formatStatus(item.action)}
                  </p>

                  <p className="mt-1 text-sm text-slate-600">
                    Performed by: {getUserName(item.performedBy)}
                  </p>

                  {item.comments && (
                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                      {item.comments}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-slate-400">
                    {formatDate(item.performedAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

export default CaseDetailsPage;
