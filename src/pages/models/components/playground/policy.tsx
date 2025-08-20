import React, { useEffect, useState, useRef } from "react";
import { PROXY_URL } from "../../../../utils/constants";
import PolicyEditor from "./PolicyEditor";
import RegoOutput from "./Regooutput";

interface Condition {
  type: "field_match" | "time_window" | "rate_limit";
  path?: string[];
  matcher?: string;
  value?: string;
  startHour?: number;
  endHour?: number;
  limit?: number;
  per?: string;
}

interface Rule {
  id?: string;
  name?: string;
  effect: "allow" | "deny";
  conditions: Condition[];
}

interface PolicyObject {
  id?: string;
  name: string;
  description: string;
  policy_text: string;
  category_id: string;
  policy_scope: string;
}

interface PolicyProps {
  onClose?: () => void;
}

const Policy: React.FC<PolicyProps> = ({ onClose }) => {
  const [rules, setRules] = useState<Rule[]>([]);
  const [allpolicies, setAllPolicies] = useState<any[]>([]);
  const [lastSavedRego, setLastSavedRego] = useState<string>("");
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({});
  const modalRef = useRef<HTMLDivElement>(null);
  const dropdownRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [tenantPolicyIds, setTenantPolicyIds] = useState<string[]>([]);
  const [Loading, setLoading] = useState<boolean>(false);

  const tenant_id = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const clickedInDropdown = Object.values(dropdownRefs.current).some(
        (ref) => ref?.contains(e.target as Node)
      );
      const clickedInModal = modalRef.current?.contains(e.target as Node);
      if (!clickedInDropdown) setOpenDropdowns({});
      if (!clickedInModal) onClose?.();
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  useEffect(() => {
    const fetchAllPolicies = async () => {
      try {
        const res = await fetch(`${PROXY_URL}policies`);
        const policies = await res.json();
        setAllPolicies(policies);
      } catch (err) {
        console.error("Failed to fetch all policies:", err);
      }
    };
    fetchAllPolicies();
  }, []);

  useEffect(() => {
    const fetchTenantPolicy = async () => {
      try {
        const res = await fetch(`${PROXY_URL}tenants/${tenant_id}/policies`);
        const mappings = await res.json();
        const enabledPolicyIds = mappings.filter((m: any) => m.enabled).map((m: any) => m.policy_id);
        setTenantPolicyIds(enabledPolicyIds);

        const activePolicies = allpolicies.filter((p) => enabledPolicyIds.includes(p.id));
        const parsed = activePolicies
          .map((p) => {
            const rule = parseRegoToRules(p.policy_text)[0];
            if (!rule) return null;
            return {
              ...rule,
              name: p.name,
              id: p.id,
            };
          })
          .filter(Boolean) as Rule[];

        setRules(parsed);
        const combinedRego = parsed.map(convertRuleToRego).filter(Boolean).join("\n\n");
        setLastSavedRego(combinedRego);
      } catch (err) {
        console.error("Failed to fetch policy:", err);
      }
    };

    if (allpolicies.length > 0) {
      fetchTenantPolicy();
    }
  }, [tenant_id, allpolicies]);

  const setDropdownRef = (key: string, node: HTMLDivElement | null) => {
    dropdownRefs.current[key] = node;
  };

  const toggleDropdown = (key: string) =>
    setOpenDropdowns((prev) => (prev[key] ? {} : { [key]: true }));

  const isOpen = (key: string) => !!openDropdowns[key];

  const closeAllDropdowns = () => setOpenDropdowns({});

  const addRule = () =>
    setRules([
      ...rules,
      {
        effect: "allow",
        conditions: [
          {
            type: "field_match",
            path: [],
            matcher: "",
            value: "",
          },
        ],
      },
    ]);

  const deleteRule = (idx: number) => {
    const updated = [...rules];
    updated.splice(idx, 1);
    setRules(updated);
  };

  const addCondition = (ruleIdx: number) => {
    const updated = [...rules];
    updated[ruleIdx].conditions.push({
      type: "field_match",
      path: [],
      matcher: "",
      value: "",
    });
    setRules(updated);
  };

  const removeCondition = (ruleIdx: number, condIdx: number) => {
    const updated = [...rules];
    updated[ruleIdx].conditions.splice(condIdx, 1);
    setRules(updated);
  };

  const updateEffect = (ruleIdx: number, value: "allow" | "deny") => {
    const updated = [...rules];
    updated[ruleIdx].effect = value;
    setRules(updated);
  };

  const updateCondition = (
    ruleIdx: number,
    condIdx: number,
    field: keyof Condition,
    value: string | number | string[] | undefined
  ) => {
    const updated = [...rules];
    (updated[ruleIdx].conditions[condIdx] as any)[field] = value;
    setRules(updated);
  };

  const updatePath = (ruleIdx: number, condIdx: number, level: number, value: string) => {
    const updated = [...rules];
    const path = [...(updated[ruleIdx].conditions[condIdx].path || [])];
    if (level === 0) {
      path.length = 0;
      if (value) path[0] = value;
    } else {
      path[level] = value;
    }
    updated[ruleIdx].conditions[condIdx].path = path;
    setRules(updated);
  };

  const convertRuleToRego = (rule: Rule): string => {
    if (!rule || !Array.isArray(rule.conditions)) return "";
    const body = rule.conditions
      .map((cond) => {
        if (!cond || !cond.type) return null;

        if (cond.type === "time_window") {
          if (cond.startHour === undefined || cond.endHour === undefined) return null;
          return `time := time.now_ns() / 1000000000\n  hour := time.hours\n  hour >= ${cond.startHour}\n  hour < ${cond.endHour}`;
        }

        if (cond.type === "rate_limit") {
          const limit = cond.limit ?? 0;
          const window = cond.per || "hour";
          return `is_under_rate_limit(input.request.user.id, ${limit}, "${window}")`;
        }

        if (cond.type === "field_match") {
          if (!cond.matcher || !cond.path || cond.value === undefined) return null;
          const accessor =
            cond.path[0] === "request" && cond.path[1] === "headers"
              ? `input.request.headers["${cond.path[2]}"]`
              : `input.${cond.path.join(".")}`;
          const value = cond.value;
          switch (cond.matcher) {
            case "equal":
              return `${accessor} == "${value}"`;
            case "not_equal":
              return `${accessor} != "${value}"`;
            case "contains":
              return `contains(${accessor}, "${value}")`;
            case "less_than":
              return `${accessor} < ${isNaN(Number(value)) ? `"${value}"` : value}`;
            case "greater_than":
              return `${accessor} > ${isNaN(Number(value)) ? `"${value}"` : value}`;
            case "in":
              const list = value.split(",").map((v) => `"${v.trim()}"`).join(", ");
              return `${accessor} in [${list}]`;
            default:
              return `${accessor} == "${value}"`;
          }
        }

        return null;
      })
      .filter(Boolean)
      .join("\n  ");

    return body ? `${rule.effect} {\n  ${body}\n}` : "";
  };

  const convertToRego = () => {
    return rules.map(convertRuleToRego).filter(Boolean).join("\n\n");
  };

  const parseRegoToRules = (rego: string): Rule[] => {
    return rego
      .split(/\n{2,}/)
      .filter((b) => b.includes("{"))
      .map((block) => {
        const lines = block.trim().split("\n");
        const effect = lines[0].includes("deny") ? "deny" : "allow";
        const body = lines.slice(1, lines.length - 1).map((line) => line.trim());
        const conditions: Condition[] = [];
        let startHour: number | undefined;
        let endHour: number | undefined;

        for (const line of body) {
          if (line.includes("time.now_ns")) continue;
          if (line.startsWith("hour >=")) {
            startHour = parseInt(line.split(">=")[1].trim(), 10);
            continue;
          }
          if (line.startsWith("hour <")) {
            endHour = parseInt(line.split("<")[1].trim(), 10);
            continue;
          }

          if (line.startsWith("contains(")) {
            const [, accessor, val] = line.match(/contains\((.+?),\s*"(.*?)"\)/) || [];
            if (accessor && val !== undefined) {
              const path = accessor.includes('headers["')
                ? ["request", "headers", accessor.match(/headers\["(.+?)"\]/)?.[1] || ""]
                : accessor.replace("input.", "").split(".");
              conditions.push({ type: "field_match", path, matcher: "contains", value: val });
            }
            continue;
          }

          if (line.includes(" in [")) {
            const [left, right] = line.split(" in ");
            const path = left.replace("input.", "").split(".");
            const values = right.replace(/["[\]]/g, "").split(",").map((v) => v.trim()).join(", ");
            conditions.push({ type: "field_match", path, matcher: "in", value: values });
            continue;
          }

          const match = line.match(/input\.([^\s<>=!]+)\s*(==|!=|<|>)\s*("?[^"]+"?)/);
          if (match) {
            const [, pathStr, op, valRaw] = match;
            const matcherMap = {
              "==": "equal",
              "!=": "not_equal",
              "<": "less_than",
              ">": "greater_than",
            };
            const path = pathStr.includes('headers["')
              ? ["request", "headers", pathStr.match(/headers\["(.+?)"\]/)?.[1] || ""]
              : pathStr.split(".");
            conditions.push({
              type: "field_match",
              path,
              matcher: matcherMap[op as keyof typeof matcherMap],
              value: valRaw.replace(/^"|"$/g, ""),
            });
          }
        }

        if (startHour !== undefined && endHour !== undefined) {
          conditions.push({ type: "time_window", startHour, endHour });
        }

        return { effect, conditions };
      });
  };

  const uploadPolicyFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        setRules(parseRegoToRules(e.target?.result as string));
        alert("✅ Policy loaded! Click Update to save.");
      } catch (err: any) {
        alert("❌ Failed to load policy: " + err.message);
      }
    };
    reader.readAsText(file);
  };

  const convertRuleToPolicyObject = (rule: Rule, index: number): PolicyObject => {
    const policy_text = convertRuleToRego(rule);
    const name = rule.name || `rule-${Date.now()}-${index}`;
    const obj: PolicyObject = {
      name,
      description: "Auto-generated from visual rule editor",
      policy_text,
      category_id: "c1d1c1d1-0000-0000-0000-000000000001",
      policy_scope: "tenant",
    };
    if (rule.id) obj.id = rule.id;
    return obj;
  };

  const savePoliciesToServer = async () => {
    setLoading(true);
    try {
      const existingPolicies = allpolicies
        .filter((p) => p.policy_text?.trim())
        .filter((p) => tenantPolicyIds.includes(p.id));

      const existingMap = new Map<string, string>(
        existingPolicies.map((p) => [p.name, p.id])
      );
      const currentNames = new Set(rules.map((r) => r.name));

      for (let i = 0; i < rules.length; i++) {
        const rule = rules[i];
        if (!rule.name) rule.name = `rule-${Date.now()}-${i}`;
        const policy = convertRuleToPolicyObject(rule, i);
        if (!policy.policy_text.trim()) continue;

        const res = await fetch(`${PROXY_URL}policies`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(policy),
        });

        if (!res.ok) throw new Error(await res.text());
        const saved = await res.json();

        const mapRes = await fetch(`${PROXY_URL}tenants/${tenant_id}/policies`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ policy_id: saved.id, enabled: true }),
        });

        if (!mapRes.ok) throw new Error(await mapRes.text());
      }

      for (const [name, id] of existingMap.entries()) {
        if (!currentNames.has(name)) {
          const res = await fetch(`${PROXY_URL}policies`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name,
              policy_text: "",
              category_id: "c1d1c1d1-0000-0000-0000-000000000003",
              policy_scope: "tenant",
              description: "",
            }),
          });
          if (!res.ok) throw new Error(await res.text());
        }
      }

      alert("✅ All policies processed by backend");
      setLastSavedRego(convertToRego().trim());
    } catch (err: any) {
      alert("❌ Error saving policies: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const hasUnsavedChanges = convertToRego().trim() !== lastSavedRego;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center">
      <div ref={modalRef} className="bg-white w-11/12 h-[90vh] rounded shadow-lg flex flex-col">
        <div className="border-b p-4 bg-gray-50 relative">
          <h2 className="text-xl text-center font-semibold">Manage Policies</h2>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-2xl text-gray-500 hover:text-red-600"
          >
            ×
          </button>
        </div>
        <div className="flex flex-1 overflow-hidden">
          <PolicyEditor
            {...{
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
            }}
          />
          <RegoOutput
            convertToRego={convertToRego}
            savePoliciesToServer={savePoliciesToServer}
            hasUnsavedChanges={hasUnsavedChanges}
            Loading={Loading}
          />
        </div>
      </div>
    </div>
  );
};

export default Policy;
