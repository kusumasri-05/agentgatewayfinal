import { Drawer, Select, Button, message, Input, Space } from "antd";
import { useState, useEffect } from "react";
import { formatLabel } from "../../utils/formatters";
import { Title } from "@tremor/react";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";

interface EditValidatorProps {
  validator: any;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedValidator: any) => void;
}

const EditValidator = ({
  isOpen,
  onClose,
  onSave,
  validator,
}: EditValidatorProps) => {
  const [appliesTo, setAppliesTo] = useState<string[]>([]);
  const [supportedEntities, setSupportedEntities] = useState<string[]>([]);
  const [customInputPairs, setCustomInputPairs] = useState<
    { key: string; value: string }[]
  >([]);
  const [customValueInput, setCustomValueInput] = useState("");

  const customInputType = validator?.config?.config_schema?.custom_input ?? "";

  useEffect(() => {
    if (validator) {
      setAppliesTo(validator.config?.applies_to || []);
      const defaultEntities =
        validator.config?.config_schema?.properties?.categories?.default || [];
      setSupportedEntities(defaultEntities);

      // Load existing patterns if applicable
      if (customInputType === "key-value pairs") {
        const patterns = validator.config?.config_schema?.patterns || {};
        const entries = Object.entries(patterns).filter(
          ([key]) => !defaultEntities.includes(key) // avoid duplication
        );
        setCustomInputPairs(
          entries.map(([key, value]) => ({ key, value: String(value) }))
        );
      } else {
        setCustomValueInput("");
      }
    }
  }, [validator]);

  const handleSave = () => {
    let defaultValues = [...supportedEntities];
    let newPatterns: Record<string, string> = {};

    if (customInputType === "key-value pairs") {
      customInputPairs.forEach(({ key, value }) => {
        if (key) defaultValues.push(key);
        if (key && value) newPatterns[key] = value;
      });
    } else if (customValueInput) {
      defaultValues.push(customValueInput);
    }

    const updatedValidator = {
      ...validator,
      config: {
        ...validator.config,
        applies_to: appliesTo,
        config_schema: {
          ...validator.config.config_schema,
          properties: {
            ...validator.config.config_schema.properties,
            categories: {
              ...validator.config.config_schema.properties.categories,
              default: defaultValues,
            },
          },
          ...(Object.keys(newPatterns).length > 0 && {
            patterns: {
              ...validator.config.config_schema.patterns,
              ...newPatterns,
            },
          }),
        },
      },
    };

    onSave(updatedValidator);
    message.success("Policy updated successfully!");
    onClose();
  };

  const handleCustomInputChange = (
    index: number,
    field: "key" | "value",
    value: string
  ) => {
    const updated = [...customInputPairs];
    updated[index][field] = value;
    setCustomInputPairs(updated);
  };

  const addCustomInput = () => {
    setCustomInputPairs([...customInputPairs, { key: "", value: "" }]);
  };

  const removeCustomInput = (index: number) => {
    const updated = [...customInputPairs];
    updated.splice(index, 1);
    setCustomInputPairs(updated);
  };

  return (
    <Drawer
      title={
        <Title className="font-medium text-black dark:text-white">
          Edit Your Policy
        </Title>
      }
      open={isOpen}
      onClose={onClose}
      width={600}
      placement="right"
      footer={
        <div className="flex justify-end space-x-2 p-4 border-t border-gray-200 dark:border-gray-700">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" onClick={handleSave}>
            Save
          </Button>
        </div>
      }
      footerStyle={{ padding: 0 }}
      headerStyle={{
        borderBottom: "1px solid #e5e7eb",
        backgroundColor: "var(--drawer-header-bg, #ffffff)",
      }}
      bodyStyle={{
        padding: "24px",
        backgroundColor: "var(--drawer-body-bg, #ffffff)",
      }}
    >
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1">
            Name
          </label>
          <div className="bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white p-2 rounded-md border border-gray-300 dark:border-gray-700 cursor-not-allowed">
            {formatLabel(validator?.name) || "N/A"}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1">
            Applies To
          </label>
          <Select
            mode="multiple"
            style={{ width: "100%" }}
            placeholder="Select applies to"
            value={appliesTo}
            onChange={setAppliesTo}
          >
            {["input", "output"].map((option) => (
              <Select.Option key={option} value={option}>
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </Select.Option>
            ))}
          </Select>
        </div>

        {validator?.config?.config_schema?.properties?.categories?.default
          ?.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1">
              Supported Entities
            </label>
            <Select
              mode="tags"
              style={{ width: "100%" }}
              placeholder="Add or select supported entities"
              value={supportedEntities}
              onChange={setSupportedEntities}
              tokenSeparators={[","]}
            />
          </div>
        )}

        {customInputType === "key-value pairs" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1">
              Custom Regex Patterns
            </label>
            {customInputPairs.map((pair, index) => (
              <Space key={index} style={{ display: "flex", marginBottom: 8 }}>
                <Input
                  placeholder="Key"
                  value={pair.key}
                  onChange={(e) =>
                    handleCustomInputChange(index, "key", e.target.value)
                  }
                />
                <Input
                  placeholder="Pattern"
                  value={pair.value}
                  onChange={(e) =>
                    handleCustomInputChange(index, "value", e.target.value)
                  }
                />
                <Button
                  icon={<DeleteOutlined />}
                  danger
                  onClick={() => removeCustomInput(index)}
                />
              </Space>
            ))}
            <Button
              type="dashed"
              onClick={addCustomInput}
              icon={<PlusOutlined />}
              block
            >
              Add Pattern
            </Button>
          </div>
        )}

        {customInputType !== "key-value pairs" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1">
              Custom Input
            </label>
            <Input
              placeholder="Enter custom value"
              value={customValueInput}
              onChange={(e) => setCustomValueInput(e.target.value)}
            />
          </div>
        )}
      </div>
    </Drawer>
  );
};

export default EditValidator;
