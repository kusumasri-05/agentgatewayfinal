import React from "react";
import { Form, Select as AntSelect } from "antd";
import { TextInput } from "@tremor/react";
import { Providers } from "./ProviderHelp";

interface ModelNameFieldProps {
  selectedProvider: Providers;
  providerModels: string[];
  getPlaceholder: (provider: Providers) => string;
}

const ModelNameField: React.FC<ModelNameFieldProps> = ({
  selectedProvider,
  providerModels,
  getPlaceholder,
}) => {
  const form = Form.useFormInstance();

  const handleModelChange = (value: string | string[]) => {
    const values = Array.isArray(value) ? value : [value];
    if (values.includes("all-wildcard")) {
      form.setFieldsValue({ model_name: undefined, model_mappings: [] });
    } else {
      const currentModel = form.getFieldValue("model");
      if (JSON.stringify(currentModel) !== JSON.stringify(values)) {
        const mappings = values.map((model) => ({
          public_name: model,
          litellm_model: model,
        }));
        form.setFieldsValue({
          model: values,
          model_mappings: mappings,
        });
      }
    }
  };

  const handleCustomModelNameChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const customName = e.target.value;
    const currentMappings = form.getFieldValue("model_mappings") || [];
    const updatedMappings = currentMappings.map((mapping: any) => {
      if (
        mapping.public_name === "custom" ||
        mapping.litellm_model === "custom"
      ) {
        return {
          public_name: customName,
          litellm_model: customName,
        };
      }
      return mapping;
    });
    form.setFieldsValue({ model_mappings: updatedMappings });
  };

  return (
    <>
      <Form.Item
        label="Model Name(s)"
        tooltip="Actual model name used for making litellm.completion() call. We loadbalance models with the same public name"
        // labelCol={{ span: 6 }}
        // wrapperCol={{ span: 18 }}
        className="mb-2"
        required
      >
        <Form.Item
          name="model"
          rules={[
            { required: true, message: "Please select at least one model." },
          ]}
          noStyle
        >
          {selectedProvider === Providers.Azure ||
          selectedProvider === Providers.OpenAI_Compatible ||
          selectedProvider === Providers.Ollama ? (
            <>
              <TextInput placeholder={getPlaceholder(selectedProvider)} />
            </>
          ) : providerModels.length > 0 ? (
            <AntSelect
              mode="multiple"
              allowClear
              showSearch
              placeholder="Select models"
              onChange={handleModelChange}
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.label ?? "")
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
              options={[
                {
                  label: "Custom Model Name (Enter below)",
                  value: "custom",
                },
                {
                  label: `All ${selectedProvider} Models (Wildcard)`,
                  value: "all-wildcard",
                },
                ...providerModels.map((model) => ({
                  label: model,
                  value: model,
                })),
              ]}
              style={{ width: "100%" }}
            />
          ) : (
            <TextInput placeholder={getPlaceholder(selectedProvider)} />
          )}
        </Form.Item>
      </Form.Item>

      <Form.Item
        noStyle
        shouldUpdate={(prevValues, currentValues) =>
          prevValues.model !== currentValues.model
        }
      >
        {({ getFieldValue }) => {
          const selectedModels = getFieldValue("model") || [];
          const modelArray = Array.isArray(selectedModels)
            ? selectedModels
            : [selectedModels];
          return (
            modelArray.includes("custom") && (
              <Form.Item
                name="custom_model_name"
                rules={[
                  {
                    required: true,
                    message: "Please enter a custom model name.",
                  },
                ]}
                className="mt-2"
              >
                <TextInput
                  placeholder="Enter custom model name"
                  onChange={handleCustomModelNameChange}
                />
              </Form.Item>
            )
          );
        }}
      </Form.Item>
    </>
  );
};

export default ModelNameField;
