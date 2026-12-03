import type { PORDraftData, PORAccused } from "../../types/por.types";
import type { PORValidationError } from "../../utils/porSubmission.utils";
import RichTextEditor from "../../components/common/RichTextEditor";
import type { PORRichTextDocument } from "../../types/por.types";

const NOT_APPLICABLE = "প্রযোজ্য নয়";

const RequiredMark = () => (
  <span className="ml-1 text-red-600" aria-label="আবশ্যক">
    *
  </span>
);

const FieldError = ({
  field,
  validationErrors,
}: {
  field: string;
  validationErrors: PORValidationError[];
}) => {
  const message = validationErrors.find(
    (error) => error.field === field,
  )?.message;

  if (!message) return null;

  return (
    <p className="mt-1 text-xs text-red-600" role="alert">
      {message}
    </p>
  );
};

interface PORFormProps {
  formData: PORDraftData;
  onChange: (data: PORDraftData) => void;
  readOnly?: boolean;
  validationErrors?: PORValidationError[];
}

function convertLegacyNarrative(narrative?: string): PORRichTextDocument {
  const paragraphs = (narrative ?? "")
    .split(/\n+/)
    .map((text) => text.trim())
    .filter(Boolean);

  return {
    type: "doc",
    content: paragraphs.length
      ? paragraphs.map((text) => ({
          type: "paragraph",
          content: [{ type: "text", text }],
        }))
      : [{ type: "paragraph" }],
  };
}

function PORForm({
  formData,
  onChange,
  readOnly = false,
  validationErrors = [],
}: PORFormProps) {
  const office = formData.officeInformation ?? {};
  const porNumber = office.porNumber ?? {
    part1: "",
    part2: "",
    part3: "",
  };

  const offence = formData.offenceInformation ?? {};

  const accusedPersons = formData.accusedPersons ?? [];
  const witnesses = formData.witnesses ?? [];

  const updateOffice = (field: keyof typeof office, value: string) => {
    onChange({
      ...formData,
      officeInformation: {
        ...office,
        [field]: value,
      },
    });
  };

  const updatePorNumber = (field: keyof typeof porNumber, value: string) => {
    onChange({
      ...formData,
      officeInformation: {
        ...office,
        porNumber: {
          ...porNumber,
          [field]: value,
        },
      },
    });
  };

  const updateOffence = (field: keyof typeof offence, value: string) => {
    onChange({
      ...formData,
      offenceInformation: {
        ...offence,
        [field]: value,
      },
    });
  };

  const updateAccused = (
    index: number,
    field: keyof PORAccused,
    value: string,
  ) => {
    const updated = [...accusedPersons];

    updated[index] = {
      ...(updated[index] ?? {
        name: "",
        fatherName: "",
        village: "",
        policeStation: "",
        district: "",
      }),
      [field]: value,
    };

    onChange({
      ...formData,
      accusedPersons: updated,
    });
  };

  const addAccused = () => {
    onChange({
      ...formData,
      accusedPersons: [
        ...accusedPersons,
        {
          name: "",
          fatherName: "",
          village: "",
          policeStation: "",
          district: "",
        },
      ],
    });
  };

  const removeAccused = (index: number) => {
    onChange({
      ...formData,
      accusedPersons: accusedPersons.filter(
        (_, currentIndex) => currentIndex !== index,
      ),
    });
  };

  const updateWitness = (index: number, value: string) => {
    const updated = [...witnesses];
    updated[index] = value;

    onChange({
      ...formData,
      witnesses: updated,
    });
  };

  const addWitness = () => {
    onChange({
      ...formData,
      witnesses: [...witnesses, ""],
    });
  };

  const removeWitness = (index: number) => {
    onChange({
      ...formData,
      witnesses: witnesses.filter((_, currentIndex) => currentIndex !== index),
    });
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100 disabled:bg-slate-100";

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

  const getFieldError = (field: string) =>
    validationErrors.find((error) => error.field === field)?.message;

  const getInputClass = (field: string) =>
    `${inputClass} ${getFieldError(field) ? "border-red-500 focus:border-red-500 focus:ring-red-100" : ""}`;

  return (
    <div className="space-y-6">
      {/* Form heading */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <p className="text-sm font-semibold text-slate-600">
          বাংলাদেশ ফরম নং ১৬৪৬
        </p>

        <h1 className="mt-2 text-2xl font-bold text-green-900">
          পি.ও.আর মোকদ্দমা
        </h1>

        <p className="mt-2 text-sm text-slate-500">বন বিভাগ, বাংলাদেশ</p>
        <p className="mt-3 text-xs text-slate-500">
          <span className="text-red-600">*</span> চিহ্নিত তথ্য আবশ্যক
        </p>
      </div>

      {/* 1. Office information */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 border-b border-slate-200 pb-3 text-lg font-bold text-slate-800">
          ১। অফিসের তথ্য
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>
              বিভাগ
              <RequiredMark />
            </label>
            <input
              className={getInputClass("officeInformation.division")}
              value={office.division ?? ""}
              onChange={(e) => updateOffice("division", e.target.value)}
              disabled={readOnly}
              placeholder="বিভাগের নাম"
            />
            <FieldError
              validationErrors={validationErrors}
              field="officeInformation.division"
            />
          </div>

          <div>
            <label className={labelClass}>
              পি.ও.আর মোকদ্দমা নম্বর
              <RequiredMark />
            </label>

            <div className="grid grid-cols-3 gap-2">
              <input
                className={getInputClass("officeInformation.porNumber.part1")}
                value={porNumber.part1}
                onChange={(e) => updatePorNumber("part1", e.target.value)}
                disabled={readOnly}
                placeholder="অংশ ১"
              />

              <input
                className={getInputClass("officeInformation.porNumber.part2")}
                value={porNumber.part2}
                onChange={(e) => updatePorNumber("part2", e.target.value)}
                disabled={readOnly}
                placeholder="অংশ ২"
              />

              <input
                className={getInputClass("officeInformation.porNumber.part3")}
                value={porNumber.part3}
                onChange={(e) => updatePorNumber("part3", e.target.value)}
                disabled={readOnly}
                placeholder="অংশ ৩"
              />
            </div>
            <div className="col-span-full grid grid-cols-3 gap-2">
              <FieldError
                validationErrors={validationErrors}
                field="officeInformation.porNumber.part1"
              />
              <FieldError
                validationErrors={validationErrors}
                field="officeInformation.porNumber.part2"
              />
              <FieldError
                validationErrors={validationErrors}
                field="officeInformation.porNumber.part3"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              তারিখ
              <RequiredMark />
            </label>
            <input
              type="date"
              className={getInputClass("officeInformation.porDate")}
              value={office.porDate ?? ""}
              onChange={(e) => updateOffice("porDate", e.target.value)}
              disabled={readOnly}
            />
            <FieldError
              validationErrors={validationErrors}
              field="officeInformation.porDate"
            />
          </div>

          <div>
            <label className={labelClass}>
              রাজস্ব মোকাম
              <RequiredMark />
            </label>
            <input
              className={getInputClass("officeInformation.revenueStation")}
              value={office.revenueStation ?? ""}
              onChange={(e) => updateOffice("revenueStation", e.target.value)}
              disabled={readOnly}
              placeholder="রাজস্ব মোকামের নাম"
            />
            <FieldError
              validationErrors={validationErrors}
              field="officeInformation.revenueStation"
            />
          </div>

          <div>
            <label className={labelClass}>
              রেঞ্জ
              <RequiredMark />
            </label>
            <input
              className={getInputClass("officeInformation.range")}
              value={office.range ?? ""}
              onChange={(e) => updateOffice("range", e.target.value)}
              disabled={readOnly}
              placeholder="রেঞ্জের নাম"
            />
            <FieldError
              validationErrors={validationErrors}
              field="officeInformation.range"
            />
          </div>
        </div>
      </section>

      {/* 2. Offence information */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 border-b border-slate-200 pb-3 text-lg font-bold text-slate-800">
          ২। অপরাধের বিবরণ
        </h2>

        <div className="space-y-5">
          <div>
            <label className={labelClass}>
              অপরাধের ধরন
              <RequiredMark />
            </label>
            <textarea
              className={getInputClass("offenceInformation.offenceType")}
              rows={3}
              value={offence.offenceType ?? ""}
              onChange={(e) => updateOffence("offenceType", e.target.value)}
              disabled={readOnly}
              placeholder="অপরাধের ধরন লিখুন"
            />
            <FieldError
              validationErrors={validationErrors}
              field="offenceInformation.offenceType"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                অপরাধ উদঘাটনের তারিখ ও সময়
                <RequiredMark />
              </label>

              <input
                type="datetime-local"
                className={getInputClass(
                  "offenceInformation.discoveryDateTime",
                )}
                value={
                  offence.discoveryDateTime
                    ? offence.discoveryDateTime.slice(0, 16)
                    : ""
                }
                onChange={(e) =>
                  updateOffence(
                    "discoveryDateTime",
                    e.target.value
                      ? new Date(e.target.value).toISOString()
                      : "",
                  )
                }
                disabled={readOnly}
              />
              <FieldError
                validationErrors={validationErrors}
                field="offenceInformation.discoveryDateTime"
              />
            </div>

            <div>
              <label className={labelClass}>
                অপরাধ সংঘটনের স্থান
                <RequiredMark />
              </label>

              <input
                className={getInputClass("offenceInformation.offenceLocation")}
                value={offence.offenceLocation ?? ""}
                onChange={(e) =>
                  updateOffence("offenceLocation", e.target.value)
                }
                disabled={readOnly}
                placeholder="অপরাধ সংঘটনের স্থান"
              />
              <FieldError
                validationErrors={validationErrors}
                field="offenceInformation.offenceLocation"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              উদঘাটনকারী
              <RequiredMark />
            </label>

            <input
              className={getInputClass("offenceInformation.discoveredBy")}
              value={offence.discoveredBy ?? ""}
              onChange={(e) => updateOffence("discoveredBy", e.target.value)}
              disabled={readOnly}
              placeholder="উদঘাটনকারী কর্মকর্তার নাম"
            />
            <FieldError
              validationErrors={validationErrors}
              field="offenceInformation.discoveredBy"
            />
          </div>
        </div>
      </section>

      {/* 3. Applicable laws */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-2 text-lg font-bold text-slate-800">
          ৩। বন আইন ও বাংলাদেশ দণ্ডবিধির ধারাসমূহের উল্লেখ
        </h2>

        <p className="mb-4 text-xs text-slate-500">
          বিভাগীয় বন কর্মকর্তার জন্য নির্ধারিত অংশ।
        </p>

        <textarea
          className={inputClass}
          rows={4}
          value={formData.applicableLawsAndSections ?? ""}
          onChange={(e) =>
            onChange({
              ...formData,
              applicableLawsAndSections: e.target.value,
            })
          }
          disabled={readOnly}
          placeholder="প্রযোজ্য আইন ও ধারাসমূহ লিখুন"
        />
      </section>

      {/* 4. Accused persons */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <h2 className="text-lg font-bold text-slate-800">
            ৪। আসামিদের নাম ও ঠিকানা
          </h2>

          {!readOnly && (
            <button
              type="button"
              onClick={addAccused}
              className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white hover:bg-green-900"
            >
              + আসামি যোগ করুন
            </button>
          )}
        </div>

        {accusedPersons.length === 0 ? (
          <div>
            <p className="text-sm text-slate-500">
              এখনো কোনো আসামির তথ্য যোগ করা হয়নি।
            </p>
            <FieldError
              validationErrors={validationErrors}
              field="accusedPersons"
            />
          </div>
        ) : (
          <div className="space-y-5">
            {accusedPersons.map((person, index) => (
              <div
                key={index}
                className="rounded-lg border border-slate-200 p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-700">
                    আসামি {index + 1}
                  </h3>

                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => removeAccused(index)}
                      className="text-sm font-medium text-red-600 hover:underline"
                    >
                      বাদ দিন
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {(
                    [
                      ["name", "নাম"],
                      ["fatherName", "পিতার নাম"],
                      ["village", "গ্রাম"],
                      ["policeStation", "থানা"],
                      ["district", "জেলা"],
                    ] as const
                  ).map(([field, label]) => (
                    <div key={field}>
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                        <label className={labelClass}>
                          {label}
                          <RequiredMark />
                        </label>

                        {field !== "name" && (
                          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600">
                            <input
                              type="checkbox"
                              className="h-4 w-4 rounded border-slate-300 text-green-700 focus:ring-green-600"
                              checked={person[field] === NOT_APPLICABLE}
                              onChange={(e) =>
                                updateAccused(
                                  index,
                                  field,
                                  e.target.checked ? NOT_APPLICABLE : "",
                                )
                              }
                              disabled={readOnly}
                            />
                            <span>প্রযোজ্য নয় (N/A)</span>
                          </label>
                        )}
                      </div>

                      <input
                        className={getInputClass(
                          `accusedPersons.${index}.${field}`,
                        )}
                        value={person[field] ?? ""}
                        onChange={(e) =>
                          updateAccused(index, field, e.target.value)
                        }
                        disabled={
                          readOnly ||
                          (field !== "name" && person[field] === NOT_APPLICABLE)
                        }
                        placeholder={
                          field !== "name" && person[field] === NOT_APPLICABLE
                            ? NOT_APPLICABLE
                            : `${label} লিখুন`
                        }
                      />
                      <FieldError
                        validationErrors={validationErrors}
                        field={`accusedPersons.${index}.${field}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Witnesses */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <h2 className="text-lg font-bold text-slate-800">
            ৫। সাক্ষীগণের নাম
          </h2>

          {!readOnly && (
            <button
              type="button"
              onClick={addWitness}
              className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white hover:bg-green-900"
            >
              + সাক্ষী যোগ করুন
            </button>
          )}
        </div>

        {witnesses.length === 0 ? (
          <p className="text-sm text-slate-500">
            এখনো কোনো সাক্ষীর নাম যোগ করা হয়নি।
          </p>
        ) : (
          <div className="space-y-3">
            {witnesses.map((witness, index) => (
              <div key={index} className="flex items-center gap-3">
                <input
                  className={inputClass}
                  value={witness}
                  onChange={(e) => updateWitness(index, e.target.value)}
                  disabled={readOnly}
                  placeholder={`সাক্ষী ${index + 1}-এর নাম`}
                />

                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => removeWitness(index)}
                    className="shrink-0 text-sm font-medium text-red-600 hover:underline"
                  >
                    বাদ দিন
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Page 2 - Detailed report */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 border-b border-slate-200 pb-3">
          <p className="text-xs font-semibold text-green-800">পৃষ্ঠা ২</p>

          <h2 className="mt-2 text-lg font-bold text-slate-800">
            সমস্ত ঘটনার বিস্তারিত বর্ণনা সম্বলিত পূর্ণ রিপোর্ট
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            অপরাধ সংঘটনের পর একদিনের মধ্যে প্রস্তুত করিতে হইবে।
          </p>
        </div>

        <label className={labelClass}>
          ঘটনার পূর্ণ বিবরণ
          <RequiredMark />
        </label>

        <p className="mb-3 text-xs text-slate-500">
          প্রয়োজন অনুযায়ী অনুচ্ছেদ, শিরোনাম, তালিকা এবং অন্যান্য ফরম্যাটিং
          ব্যবহার করে সম্পূর্ণ প্রতিবেদন লিখুন।
        </p>

        <RichTextEditor
          content={
            formData.detailedReport?.content ??
            convertLegacyNarrative(formData.detailedReport?.narrative)
          }
          onChange={(content) =>
            onChange({
              ...formData,
              detailedReport: {
                ...formData.detailedReport,
                content,
              },
            })
          }
          readOnly={readOnly}
        />

        <FieldError
          validationErrors={validationErrors}
          field="detailedReport.narrative"
        />
      </section>

      {/* Page 3 - Statement of accused */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 border-b border-slate-200 pb-3">
          <p className="text-xs font-semibold text-green-800">পৃষ্ঠা ৩</p>

          <h2 className="mt-2 text-lg font-bold text-slate-800">
            আসামীর জবানবন্দী
          </h2>
        </div>

        <label className={labelClass}>আসামীর জবানবন্দী</label>

        <textarea
          className={inputClass}
          rows={14}
          value={formData.accusedStatement ?? ""}
          onChange={(e) =>
            onChange({
              ...formData,
              accusedStatement: e.target.value,
            })
          }
          disabled={readOnly}
          placeholder="আসামীর জবানবন্দী লিখুন..."
        />
      </section>

      {/* Page 4 - Forwarding information */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 border-b border-slate-200 pb-3">
          <p className="text-xs font-semibold text-green-800">পৃষ্ঠা ৪</p>

          <h2 className="mt-2 text-lg font-bold text-slate-800">
            প্রেরণ সংক্রান্ত তথ্য
          </h2>
        </div>

        {/* Forest Conservator */}
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-800">
            ক। বন সংরক্ষকের নিকট প্রেরণ
          </h3>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>স্মারক নম্বর</label>

              <input
                className={inputClass}
                value={
                  formData.forwardingInformation?.toForestConservator
                    ?.memoNumber ?? ""
                }
                onChange={(e) =>
                  onChange({
                    ...formData,
                    forwardingInformation: {
                      ...formData.forwardingInformation,
                      toForestConservator: {
                        ...formData.forwardingInformation?.toForestConservator,
                        memoNumber: e.target.value,
                      },
                    },
                  })
                }
                disabled={readOnly}
              />
            </div>

            <div>
              <label className={labelClass}>তারিখ</label>

              <input
                type="date"
                className={inputClass}
                value={
                  formData.forwardingInformation?.toForestConservator
                    ?.memoDate ?? ""
                }
                onChange={(e) =>
                  onChange({
                    ...formData,
                    forwardingInformation: {
                      ...formData.forwardingInformation,
                      toForestConservator: {
                        ...formData.forwardingInformation?.toForestConservator,
                        memoDate: e.target.value,
                      },
                    },
                  })
                }
                disabled={readOnly}
              />
            </div>
          </div>

          <p className="rounded-lg bg-slate-50 p-4 text-sm leading-7 text-slate-600">
            জব্দ মালের রিপোর্টের কপি ও সময় জারীর জন্য আবেদন পত্রসহ সংশ্লিষ্ট
            বিভাগের বন সংরক্ষকের নিকট প্রেরণ।
          </p>
        </div>

        <div className="my-7 border-t border-slate-200" />

        {/* Magistrate */}
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-800">
            খ। ম্যাজিস্ট্রেটের নিকট প্রেরণ
          </h3>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>স্মারক নম্বর</label>

              <input
                className={inputClass}
                value={
                  formData.forwardingInformation?.toMagistrate?.memoNumber ?? ""
                }
                onChange={(e) =>
                  onChange({
                    ...formData,
                    forwardingInformation: {
                      ...formData.forwardingInformation,
                      toMagistrate: {
                        ...formData.forwardingInformation?.toMagistrate,
                        memoNumber: e.target.value,
                      },
                    },
                  })
                }
                disabled={readOnly}
              />
            </div>

            <div>
              <label className={labelClass}>তারিখ</label>

              <input
                type="date"
                className={inputClass}
                value={
                  formData.forwardingInformation?.toMagistrate?.memoDate ?? ""
                }
                onChange={(e) =>
                  onChange({
                    ...formData,
                    forwardingInformation: {
                      ...formData.forwardingInformation,
                      toMagistrate: {
                        ...formData.forwardingInformation?.toMagistrate,
                        memoDate: e.target.value,
                      },
                    },
                  })
                }
                disabled={readOnly}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>ম্যাজিস্ট্রেটের দপ্তর</label>

              <input
                className={inputClass}
                value={
                  formData.forwardingInformation?.toMagistrate
                    ?.magistrateOffice ?? ""
                }
                onChange={(e) =>
                  onChange({
                    ...formData,
                    forwardingInformation: {
                      ...formData.forwardingInformation,
                      toMagistrate: {
                        ...formData.forwardingInformation?.toMagistrate,
                        magistrateOffice: e.target.value,
                      },
                    },
                  })
                }
                disabled={readOnly}
              />
            </div>
          </div>

          <p className="rounded-lg bg-slate-50 p-4 text-sm leading-7 text-slate-600">
            সমন জারীর আবেদন পত্র এবং সংশ্লিষ্ট দলিলাদিসহ নির্ধারিত
            ম্যাজিস্ট্রেটের নিকট প্রেরণ।
          </p>
        </div>
      </section>
    </div>
  );
}

export default PORForm;
