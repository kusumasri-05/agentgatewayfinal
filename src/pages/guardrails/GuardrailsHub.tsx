import { Drawer, Button, message, Select, Input, Space } from "antd";
import { Check } from "lucide-react";
import { useState, useMemo } from "react";
import classNames from "classnames";
import { Card, Subtitle, Title } from "@tremor/react";
import { formatLabel } from "../../utils/formatters";

// Types
export interface Validator {
  id: string;
  name: string;
  description: string;
  config: {
    validator_type: string[];
    applies_to: string[];
    config_schema: {
      model?: string;
      type: string;
      properties: any;
      additionalProperties: boolean;
      is_active: boolean;
      custom_input?: string;
      patterns?: any;
    };
  };
  created_at: string;
}

interface GuardrailsHubProps {
  allValidators: Validator[];
  onAddValidators: (selectedValidators: Validator[]) => void;
}

const GuardrailsHub = ({
  allValidators,
  onAddValidators,
}: GuardrailsHubProps) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedValidator, setSelectedValidator] = useState<Validator | null>(
    null
  );
  const [selectedValidatorId, setSelectedValidatorId] = useState<string | null>(
    null
  );
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [editedAppliesTo, setEditedAppliesTo] = useState<string[]>([]);
  const [editedSupportedEntities, setEditedSupportedEntities] = useState<
    string[]
  >([]);
  const [customInputPairs, setCustomInputPairs] = useState<
    { key: string; value: string }[]
  >([]);
  const [customValueInput, setCustomValueInput] = useState<string>("");

  const handleCardClick = (validator: Validator) => {
    setSelectedValidator(validator);
    setEditedAppliesTo(validator.config.applies_to || []);
    const defaults =
      validator.config.config_schema?.properties?.categories?.default || [];
    setEditedSupportedEntities(defaults);

    const customType = validator.config.config_schema?.custom_input;
    if (customType === "key-value pairs") {
      setCustomInputPairs([{ key: "", value: "" }]);
      setCustomValueInput("");
    } else if (customType === "value") {
      setCustomInputPairs([]);
      setCustomValueInput("");
    }

    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedValidator(null);
    setEditedAppliesTo([]);
    setEditedSupportedEntities([]);
    setSelectedValidatorId(null);
    setCustomInputPairs([]);
    setCustomValueInput("");
  };

  const toggleValidatorSelection = (
    validatorId: string,
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation();

    const isCurrentlySelected = selectedValidatorId === validatorId;
    const nextValidatorId = isCurrentlySelected ? null : validatorId;

    setSelectedValidatorId(nextValidatorId);

    if (!isCurrentlySelected) {
      const validator = allValidators.find((v) => v.id === validatorId);
      if (validator) handleCardClick(validator);
    } else {
      closeDrawer();
    }
  };

  const handleAddPolicy = async () => {
    if (!selectedValidator) return;

    let defaultValues = [...editedSupportedEntities];
    let newPatterns: Record<string, string> = {};

    if (
      selectedValidator.config.config_schema.custom_input === "key-value pairs"
    ) {
      customInputPairs.forEach(({ key, value }) => {
        if (key) defaultValues.push(key);
        if (key && value) newPatterns[key] = value;
      });
    } else if (customValueInput) {
      defaultValues.push(customValueInput);
    }

    const updatedValidator: Validator = {
      ...selectedValidator,
      config: {
        ...selectedValidator.config,
        applies_to: editedAppliesTo,
        config_schema: {
          ...selectedValidator.config.config_schema,
          properties: {
            ...selectedValidator.config.config_schema.properties,
            categories: {
              ...selectedValidator.config.config_schema.properties.categories,
              default: defaultValues,
            },
          },
          // Merge new patterns with existing ones if present
          ...(Object.keys(newPatterns).length > 0 && {
            patterns: {
              ...selectedValidator.config.config_schema?.patterns,
              ...newPatterns,
            },
          }),
        },
      },
    };

    await onAddValidators([updatedValidator]);
    message.success("Policy added successfully!");
    closeDrawer();
  };

  const allTypes = useMemo(() => {
    const types = new Set<string>();
    allValidators.forEach((val) =>
      val?.config?.validator_type.forEach((type) => types.add(type))
    );
    return Array.from(types);
  }, [allValidators]);

  const filteredValidators = useMemo(() => {
    if (selectedTypes.length === 0) return allValidators;
    return allValidators.filter((val) =>
      val.config.validator_type.some((type) => selectedTypes.includes(type))
    );
  }, [allValidators, selectedTypes]);

  return (
    <Card className="min-h-[50vh] rounded-xl shadow-md border-t-4 border-cyan-500 p-6 bg-white dark:bg-gray-800 mt-2">
      <div className="flex justify-between items-center mb-6">
        <div>
          <Title className="font-medium text-black">
            Configure New Policies
          </Title>
          <Subtitle className="text-gray-500 text-xs mt-1">
            Add and manage your guardrail policies
          </Subtitle>
        </div>
        <div className="flex gap-5 justify-center items-center">
          <div className="flex-1 flex justify-start items-center mb-4">
            <Select
              mode="multiple"
              allowClear
              placeholder="Filter by Policy Type"
              value={selectedTypes}
              onChange={(values) => setSelectedTypes(values)}
              style={{ minWidth: 200 }}
            >
              {allTypes.map((type) => (
                <Select.Option key={type} value={type}>
                  {formatLabel(type)}
                </Select.Option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredValidators.map((validator) => {
          const isSelected = selectedValidatorId === validator.id;
          return (
            <div
              key={validator.id}
              className={classNames(
                "bg-white dark:bg-zinc-900 rounded-2xl p-5 shadow-md transition-transform duration-300 ease-in-out hover:scale-[1.02] hover:shadow-lg cursor-pointer border",
                isSelected
                  ? "ring-2 ring-indigo-500 border-indigo-200 dark:border-indigo-500/30"
                  : "border-zinc-200 dark:border-zinc-800"
              )}
              onClick={() => handleCardClick(validator)}
            >
              <div className="flex justify-between items-start mb-3">
                <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                  {formatLabel(validator.name)}
                </h2>
                <div
                  className="flex items-center space-x-2 px-2 py-1 border rounded-md bg-white dark:bg-zinc-800 shadow-sm hover:shadow-indigo-500/40 transition-all"
                  onClick={(e) => toggleValidatorSelection(validator.id, e)}
                >
                  <span className="text-xs text-zinc-600 dark:text-zinc-300">
                    Select
                  </span>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isSelected}
                    className={classNames(
                      "h-4 w-4 flex items-center justify-center border rounded-sm",
                      "focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition",
                      {
                        "bg-indigo-600 text-white border-indigo-600":
                          isSelected,
                        "border-zinc-400 dark:border-zinc-600": !isSelected,
                      }
                    )}
                  >
                    {isSelected && <Check className="h-3 w-3" />}
                  </button>
                </div>
              </div>

              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                {validator.description.slice(0, 80)}...
              </p>
              <div className="flex flex-wrap gap-2">
                {validator.config.validator_type.map((type) => (
                  <span
                    key={type}
                    className="bg-indigo-100 dark:bg-indigo-700 text-indigo-800 dark:text-indigo-100 px-3 py-1 rounded-full text-xs font-medium"
                  >
                    {formatLabel(type)}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {filteredValidators.length === 0 && (
        <p className="text-center  w-full min-h-[200px] flex items-center justify-center text-sm text-zinc-500">
          No Policies found for selected type.
        </p>
      )}

      <Drawer
        title={
          <div className="relative pb-3">
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-800 to-indigo-500 bg-clip-text text-transparent">
              Policy Details
            </h1>
            <div className="absolute left-0 bottom-0 h-[3px] w-24 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-400 to-indigo-300 shadow-md" />
          </div>
        }
        placement="right"
        onClose={closeDrawer}
        open={isDrawerOpen}
        width={450}
        footer={
          <div className="flex justify-end gap-4">
            <Button onClick={closeDrawer}>Cancel</Button>
            <Button type="primary" onClick={handleAddPolicy}>
              Add Policy
            </Button>
          </div>
        }
      >
        {selectedValidator && (
          <div className="space-y-8 text-sm text-zinc-800 dark:text-zinc-200">
            <div className="flex justify-between items-start border-b pb-4 border-zinc-200 dark:border-zinc-700">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-1">
                {formatLabel(selectedValidator.name)}
              </h2>
              <div className="flex flex-wrap gap-2">
                {selectedValidator.config.validator_type.map((type) => (
                  <span
                    key={type}
                    className="bg-zinc-900 text-white text-xs font-medium px-3 py-1 rounded-full shadow-sm dark:bg-zinc-700 dark:text-white"
                  >
                    {formatLabel(type)}
                  </span>
                ))}
              </div>
            </div>

            <section>
              <h4 className="text-xs font-semibold uppercase text-zinc-500 tracking-wider mb-1">
                Description
              </h4>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {selectedValidator.description}
              </p>
            </section>

            {selectedValidator.config.config_schema?.model && (
              <section>
                <h4 className="text-xs font-semibold uppercase text-zinc-500 tracking-wider mb-1">
                  Model Used
                </h4>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-semibold">
                  {selectedValidator.config.config_schema.model}
                </p>
              </section>
            )}

            <section>
              <h4 className="text-xs font-semibold uppercase text-zinc-500 tracking-wider mb-1">
                Applies To
              </h4>
              <Select
                mode="multiple"
                style={{ width: "100%" }}
                placeholder="Select Applies To"
                value={editedAppliesTo}
                onChange={setEditedAppliesTo}
              >
                <Select.Option value="input">input</Select.Option>
                <Select.Option value="output">output</Select.Option>
              </Select>
            </section>

            {selectedValidator.config.config_schema?.properties?.categories
              ?.default?.length > 0 && (
              <section>
                <h4 className="text-xs font-semibold uppercase text-zinc-500 tracking-wider mb-1">
                  Supported Entities
                </h4>
                <Select
                  mode="tags"
                  style={{ width: "100%" }}
                  placeholder="Add or select entities"
                  value={editedSupportedEntities}
                  onChange={setEditedSupportedEntities}
                />
              </section>
            )}

            {selectedValidator.config.config_schema?.custom_input ===
              "key-value pairs" && (
              <section>
                <h4 className="text-xs font-semibold uppercase text-zinc-500 tracking-wider mb-1">
                  Custom Input (Key-Value)
                </h4>
                {customInputPairs.map((pair, idx) => (
                  <Space key={idx} style={{ marginBottom: 8 }}>
                    <Input
                      placeholder="Key"
                      value={pair.key}
                      onChange={(e) => {
                        const updated = [...customInputPairs];
                        updated[idx].key = e.target.value;
                        setCustomInputPairs(updated);
                      }}
                    />
                    <Input
                      placeholder="Value"
                      value={pair.value}
                      onChange={(e) => {
                        const updated = [...customInputPairs];
                        updated[idx].value = e.target.value;
                        setCustomInputPairs(updated);
                      }}
                    />
                  </Space>
                ))}
                <Button
                  onClick={() =>
                    setCustomInputPairs([
                      ...customInputPairs,
                      { key: "", value: "" },
                    ])
                  }
                  style={{ marginTop: 8 }}
                >
                  Add Pair
                </Button>
              </section>
            )}

            {selectedValidator.config.config_schema?.custom_input ===
              "value" && (
              <section>
                <h4 className="text-xs font-semibold uppercase text-zinc-500 tracking-wider mb-1">
                  Custom Input (Value)
                </h4>
                <Input
                  placeholder="Enter value"
                  value={customValueInput}
                  onChange={(e) => setCustomValueInput(e.target.value)}
                />
              </section>
            )}
          </div>
        )}
      </Drawer>
    </Card>
  );
};

export default GuardrailsHub;
