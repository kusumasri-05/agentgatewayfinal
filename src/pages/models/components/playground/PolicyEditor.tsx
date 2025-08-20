import React from "react";

const matchers = ["equal", "not_equal", "in", "contains", "less_than", "greater_than"];
const effects = ["allow", "deny"] as const;

type Effect = typeof effects[number];
type Matcher = typeof matchers[number];
type ConditionType = "field_match" | "time_window" | "rate_limit";

interface Condition {
  type: ConditionType;
  path?: string[];
  matcher?: Matcher;
  value?: string;
  startHour?: number;
  endHour?: number;
  limit?: number;
  per?: string;
}

interface Rule {
  id?: string;
  name?: string;
  effect: Effect;
  conditions: Condition[];
}

interface PolicyEditorProps {
  rules: Rule[];
  addRule: () => void;
  deleteRule: (ruleIdx: number) => void;
  addCondition: (ruleIdx: number) => void;
  removeCondition: (ruleIdx: number, condIdx: number) => void;
  updateEffect: (ruleIdx: number, effect: Effect) => void;
  updateCondition: (
    ruleIdx: number,
    condIdx: number,
    field: keyof Condition,
    value: any
  ) => void;
  updatePath: (ruleIdx: number, condIdx: number, level: number, value: string) => void;
  uploadPolicyFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  setDropdownRef: (key: string, node: HTMLDivElement | null) => void;
  toggleDropdown: (key: string) => void;
  closeAllDropdowns: () => void;
  isOpen: (key: string) => boolean;
}

const PolicyEditor: React.FC<PolicyEditorProps> = ({
  rules,
  addRule,
  deleteRule,
  addCondition,
  removeCondition,
  updateEffect,
  updateCondition,
  updatePath,
  uploadPolicyFile,
  setDropdownRef,
  toggleDropdown,
  closeAllDropdowns,
  isOpen,
}) => {
  return (
    <div className="w-3/5 p-4 overflow-y-auto border-r no-scrollbar">
      <label className="block font-medium mb-2">Upload policy file:</label>
      <input type="file" accept=".rego,.txt" onChange={uploadPolicyFile} className="mb-4" />

      {rules.map((rule, ruleIdx) => (
        <div
          key={ruleIdx}
          className="mb-6 p-4 border border-gray-300 rounded-md shadow-sm bg-white"
        >
          {/* EFFECT */}
          <div className="mb-4 flex items-center gap-2">
            <label className="font-semibold">Effect:</label>
            <div
              className="relative border rounded px-3 py-1 bg-white cursor-pointer"
              ref={(node) => setDropdownRef(`effect-${ruleIdx}`, node)}
              onClick={() => toggleDropdown(`effect-${ruleIdx}`)}
            >
              {rule.effect}
              {isOpen(`effect-${ruleIdx}`) && (
                <div className="absolute z-10 bg-white border mt-1 rounded shadow w-28">
                  {effects.map((opt) => (
                    <div
                      key={opt}
                      className="px-3 py-1 hover:bg-blue-200 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateEffect(ruleIdx, opt);
                        closeAllDropdowns();
                      }}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* CONDITIONS */}
          <div className="space-y-4">
            <label className="font-semibold">Conditions:</label>
            {rule.conditions.map((cond, condIdx) => {
              const keyType = `type-${ruleIdx}-${condIdx}`;
              const matchKey = `matcher-${ruleIdx}-${condIdx}`;
              const key0 = `path-${ruleIdx}-${condIdx}-0`;
              const key1 = `path-${ruleIdx}-${condIdx}-1`;
              const key2 = `path-${ruleIdx}-${condIdx}-2`;

              return (
                <div
                  key={condIdx}
                  className="p-4 border border-gray-200 rounded bg-gray-50 relative"
                >
                  {/* CONDITION TYPE SELECTOR */}
                  <div className="mb-3 relative inline-block">
                    <label className="text-sm font-medium mr-2">Type:</label>
                    <div
                      className="inline-block border px-3 py-1 rounded bg-white cursor-pointer"
                      ref={(node) => setDropdownRef(keyType, node)}
                      onClick={() => toggleDropdown(keyType)}
                    >
                      {cond.type || "Select Type"}
                      {isOpen(keyType) && (
                        <div className="absolute z-50 bg-white border mt-1 rounded shadow w-36">
                          {["field_match", "time_window", "rate_limit"].map((opt) => (
                            <div
                              key={opt}
                              className="px-3 py-1 hover:bg-blue-200 cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateCondition(ruleIdx, condIdx, "type", opt);
                                closeAllDropdowns();
                              }}
                            >
                              {opt}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* === FIELD_MATCH === */}
                  {cond.type === "field_match" && (
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Path[0] */}
                      <div
                        className="relative w-[100px] border p-2 rounded bg-white cursor-pointer"
                        ref={(node) => setDropdownRef(key0, node)}
                        onClick={() => toggleDropdown(key0)}
                      >
                        {cond.path?.[0] || "select"}
                        {isOpen(key0) && (
                          <div className="absolute z-50 bg-white border mt-1 rounded shadow w-full">
                            {["target", "request"].map((opt) => (
                              <div
                                key={opt}
                                className="px-2 py-1 hover:bg-blue-200 cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updatePath(ruleIdx, condIdx, 0, opt);
                                  closeAllDropdowns();
                                }}
                              >
                                {opt}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Path[1] */}
                      {cond.path?.[0] === "target" && (
                        <div
                          className="relative w-[100px] border p-2 rounded bg-white cursor-pointer"
                          ref={(node) => setDropdownRef(key1, node)}
                          onClick={() => toggleDropdown(key1)}
                        >
                          {cond.path?.[1] || "select"}
                          {isOpen(key1) && (
                            <div className="absolute z-50 bg-white border mt-1 rounded shadow w-full">
                              <div
                                className="px-2 py-1 hover:bg-blue-200 cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updatePath(ruleIdx, condIdx, 1, "id");
                                  closeAllDropdowns();
                                }}
                              >
                                id
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      {cond.path?.[0] === "tenant" && (
                        <div
                          className="relative w-[100px] border p-2 rounded bg-white cursor-pointer"
                          ref={(node) => setDropdownRef(key1, node)}
                          onClick={() => toggleDropdown(key1)}
                        >
                          {cond.path?.[1] || "select"}
                          {isOpen(key1) && (
                            <div className="absolute z-50 bg-white border mt-1 rounded shadow w-full">
                              <div
                                className="px-2 py-1 hover:bg-blue-200 cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updatePath(ruleIdx, condIdx, 1, "id");
                                  closeAllDropdowns();
                                }}
                              >
                                id
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {cond.path?.[0] === "request" && (
                        <div
                          className="relative w-[100px] border p-2 rounded bg-white cursor-pointer"
                          ref={(node) => setDropdownRef(key1, node)}
                          onClick={() => toggleDropdown(key1)}
                        >
                          {cond.path?.[1] || "select"}
                          {isOpen(key1) && (
                            <div className="absolute z-50 bg-white border mt-1 rounded shadow w-full">
                              {["user", "headers"].map((opt) => (
                                <div
                                  key={opt}
                                  className="px-2 py-1 hover:bg-blue-200 cursor-pointer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    updatePath(ruleIdx, condIdx, 1, opt);
                                    closeAllDropdowns();
                                  }}
                                >
                                  {opt}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Path[2] */}
                      {cond.path?.[1] === "headers" ? (
                        <input
                          className="w-[100px] border p-2 rounded"
                          placeholder="Header Key"
                          value={cond.path?.[2] || ""}
                          onChange={(e) => updatePath(ruleIdx, condIdx, 2, e.target.value)}
                        />
                      ) : cond.path?.[1] === "user" ? (
                        <div
                          className="relative w-[100px] border p-2 rounded bg-white cursor-pointer"
                          ref={(node) => setDropdownRef(key2, node)}
                          onClick={() => toggleDropdown(key2)}
                        >
                          {cond.path?.[2] || "select"}
                          {isOpen(key2) && (
                            <div className="absolute z-50 bg-white border mt-1 rounded shadow w-full">
                              {["id", "name", "role"].map((opt) => (
                                <div
                                  key={opt}
                                  className="px-2 py-1 hover:bg-blue-200 cursor-pointer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    updatePath(ruleIdx, condIdx, 2, opt);
                                    closeAllDropdowns();
                                  }}
                                >
                                  {opt}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : null}

                      {/* Matcher */}
                      <div
                        className="relative w-[120px] border p-2 rounded bg-white cursor-pointer"
                        ref={(node) => setDropdownRef(matchKey, node)}
                        onClick={() => toggleDropdown(matchKey)}
                      >
                        {cond.matcher || "operator"}
                        {isOpen(matchKey) && (
                          <div className="absolute z-50 bg-white border mt-1 rounded shadow w-full">
                            {matchers.map((opt) => (
                              <div
                                key={opt}
                                className="px-2 py-1 hover:bg-blue-200 cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateCondition(ruleIdx, condIdx, "matcher", opt);
                                  closeAllDropdowns();
                                }}
                              >
                                {opt}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Value */}
                      <input
                        className="w-[140px] border p-2 rounded"
                        placeholder="Value"
                        value={cond.value || ""}
                        onChange={(e) =>
                          updateCondition(ruleIdx, condIdx, "value", e.target.value)
                        }
                      />
                    </div>
                  )}

                  {/* === TIME WINDOW === */}
                  {cond.type === "time_window" && (
                    <div className="flex gap-2">
                      <input
                        type="number"
                        className="border p-2 rounded w-full"
                        placeholder="Start Hour (e.g. 9)"
                        value={cond.startHour ?? ""}
                        onChange={(e) =>
                          updateCondition(ruleIdx, condIdx, "startHour", Number(e.target.value))
                        }
                      />
                      <input
                        type="number"
                        className="border p-2 rounded w-full"
                        placeholder="End Hour (e.g. 18)"
                        value={cond.endHour ?? ""}
                        onChange={(e) =>
                          updateCondition(ruleIdx, condIdx, "endHour", Number(e.target.value))
                        }
                      />
                    </div>
                  )}

                  {/* === RATE LIMIT === */}
                  {cond.type === "rate_limit" && (
                    <div className="flex gap-2">
                      <input
                        type="number"
                        className="border p-2 rounded w-full"
                        placeholder="Limit (e.g. 10)"
                        value={cond.limit ?? ""}
                        onChange={(e) =>
                          updateCondition(ruleIdx, condIdx, "limit", Number(e.target.value))
                        }
                      />
                      <select
                        className="border p-2 rounded w-full"
                        value={cond.per || "hour"}
                        onChange={(e) => updateCondition(ruleIdx, condIdx, "per", e.target.value)}
                      >
                        {["second", "minute", "hour"].map((unit) => (
                          <option key={unit} value={unit}>
                            per {unit}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Remove Condition */}
                  <button
                    onClick={() => deleteRule(ruleIdx)}
                    className="absolute top-2 right-2 text-sm bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                  >
                     Delete Rule
                  </button>
                </div>
              );
            })}
          </div>

          {/* RULE ACTIONS */}
          {/* <div className="mt-4 flex justify-between">
            <button
              onClick={() => addCondition(ruleIdx)}
              className="text-sm bg-gray-300 hover:bg-gray-400 px-3 py-1 rounded"
            >
              + Add Condition
            </button>
            <button
              onClick={() => deleteRule(ruleIdx)}
              className="text-sm bg-red-600 text-white hover:bg-red-700 px-3 py-1 rounded"
            >
              Delete Rule
            </button>
          </div> */}
        </div>
      ))}

      <div className="text-center mt-4">
        <button onClick={addRule} className="bg-blue-600 text-white px-4 py-2 rounded">
          + Add New Rule
        </button>
      </div>
    </div>
  );
};

export default PolicyEditor;
