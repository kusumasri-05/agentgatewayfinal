import {
  Card,
  Form,
  Select as AntdSelect,
  Typography,
  Button,
  Divider,
} from "antd";
import { providerLogoMap, Providers } from "./ProviderHelp";
import ModelNameField from "./ModelName";
import ConditionalPublicModelName from "./PublicModelName";
import ProviderSpecificFields from "./ProviderSpecificFields";
import { CredentialItem } from "../../../types";
import AdvancedSettings from "./AdvancedSettings";
import { X } from "lucide-react";

interface AddModelFormProps {
  showAdvancedSettings: boolean;
  setShowAdvancedSettings: (show: boolean) => void;
  credentials: CredentialItem[];
  accessToken?: string | null;
  userRole?: string | null;
  providerModels: string[];
  setProviderModelsFn: (provider: Providers) => void;
  getPlaceholder: (provider: string) => string;
  uploadProps?: any;
  form: any;
  handleOk: () => void;
  selectedProvider: Providers;
  setSelectedProvider: (provider: Providers) => void;
  handleClose: () => void;
  hideProviderField?: boolean;
}

const AddModelForm = ({
  form,
  handleOk,
  selectedProvider,
  // setSelectedProvider,
  providerModels,
  // setProviderModelsFn,
  getPlaceholder,
  uploadProps,
  showAdvancedSettings,
  setShowAdvancedSettings,
  credentials,
  handleClose,
}: // hideProviderField = false,
AddModelFormProps) => {
  const filteredCredentialsBasedOnProvider = credentials.filter(
    (credential) =>
      credential.credential_info.custom_llm_provider === selectedProvider
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-2 rounded-2xl">
      <Card className="w-full max-w-3xl rounded-2xl shadow-lg border-0 bg-white">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="text-xl font-semibold text-gray-900">
            Add New Model
          </div>

          <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-200">
            {/* <Typography.Text strong className="text-sm text-gray-700">
              Selected Provider :
            </Typography.Text> */}
            <img
              src={providerLogoMap[selectedProvider]}
              alt={`${selectedProvider} logo`}
              className="w-5 h-5"
              onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                const target = e.target as HTMLImageElement;
                const parent = target.parentElement;
                if (parent) {
                  const fallbackDiv = document.createElement("div");
                  fallbackDiv.className =
                    "w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium";
                  fallbackDiv.textContent = selectedProvider.charAt(0);
                  parent.replaceChild(fallbackDiv, target);
                }
              }}
            />{" "}
            <Typography.Text strong className="text-sm text-gray-700">
              {selectedProvider}
            </Typography.Text>
          </div>
        </div>

        <Form
          form={form}
          onFinish={handleOk}
          layout="vertical"
          labelCol={{ span: 24 }}
          wrapperCol={{ span: 24 }}
        >
          {/* Provider selection */}

          {/* Model Name */}
          <ModelNameField
            selectedProvider={selectedProvider}
            providerModels={providerModels}
            getPlaceholder={getPlaceholder}
          />

          <ConditionalPublicModelName />

          <Divider className="my-6" />

          {/* Credentials */}
          <Typography.Text className="text-sm text-gray-600 mb-2 block">
            Either select existing credentials or enter new credentials below:
          </Typography.Text>

          <Form.Item
            label="Existing Credentials"
            name="litellm_credential_name"
          >
            <AntdSelect
              showSearch
              placeholder="Select credentials"
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.label ?? "")
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
              options={[
                { value: null, label: "None" },
                ...filteredCredentialsBasedOnProvider.map((credential) => ({
                  value: credential.credential_name,
                  label: credential.credential_name,
                })),
              ]}
              allowClear
            />
          </Form.Item>

          <div className="flex items-center my-4">
            <div className="flex-grow border-t border-gray-200"></div>
            <span className="px-4 text-gray-500 text-sm">OR</span>
            <div className="flex-grow border-t border-gray-200"></div>
          </div>

          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) =>
              prevValues.litellm_credential_name !==
              currentValues.litellm_credential_name
            }
          >
            {({ getFieldValue }) => {
              const credentialName = getFieldValue("litellm_credential_name");
              if (!credentialName) {
                return (
                  <ProviderSpecificFields
                    selectedProvider={selectedProvider}
                    uploadProps={uploadProps}
                  />
                );
              }
              return (
                <div className="text-center text-sm text-gray-500">
                  Using existing credentials — no additional provider fields
                  needed.
                </div>
              );
            }}
          </Form.Item>

          <Divider className="my-6" />

          <AdvancedSettings
            showAdvancedSettings={showAdvancedSettings}
            setShowAdvancedSettings={setShowAdvancedSettings}
          />

          <div className="flex justify-end gap-3 mt-6">
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="primary" htmlType="submit">
              Add Model
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default AddModelForm;
