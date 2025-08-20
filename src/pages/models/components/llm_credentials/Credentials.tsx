import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Card,
  Text,
  Badge,
  Button,
} from "@tremor/react";
import { UploadProps } from "antd/es/upload";
// Assume this is your networking function
import AddCredentialsTab from "./AddCredentialTab";
import { Form, message } from "antd";
import { CredentialItem } from "../../../../types";
import {
  credentialCreateCall,
  credentialDeleteCall,
  credentialUpdateCall,
} from "../../../../components/networking";
import { Edit2Icon, Trash2Icon } from "lucide-react";
interface CredentialsPanelProps {
  accessToken?: string | null;
  uploadProps?: UploadProps;
  credentialList: CredentialItem[];
  fetchCredentials: (accessToken?: string) => Promise<void>;
}

const CredentialsPanel: React.FC<CredentialsPanelProps> = ({
  // accessToken,
  // uploadProps,
  credentialList,
  fetchCredentials,
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedCredential, setSelectedCredential] =
    useState<CredentialItem | null>(null);
  const [form] = Form.useForm();

  const restrictedFields = ["credential_name", "custom_llm_provider"];

  useEffect(() => {
    fetchCredentials();
  }, []);
  const handleUpdateCredential = async (values: any) => {
    const filter_credential_values = Object.entries(values)
      .filter(([key]) => !restrictedFields.includes(key))
      .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});
    // Transform form values into credential structure
    const newCredential = {
      credential_name: values.credential_name,
      credential_values: filter_credential_values,
      credential_info: {
        custom_llm_provider: values.custom_llm_provider,
      },
    };

    const response = await credentialUpdateCall(
      // accessToken,
      values.credential_name,
      newCredential
    );
    message.success("Credential updated successfully");
    setIsUpdateModalOpen(false);
    fetchCredentials();
  };

  const handleAddCredential = async (values: any) => {
    // if (!accessToken) {
    //   return;
    // }

    console.log("values", values);

    const filter_credential_values = Object.entries(values)
      .filter(([key]) => !restrictedFields.includes(key))
      .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});
    // Transform form values into credential structure
    const newCredential = {
      credential_name: values.credential_name,
      credential_values: filter_credential_values,
      credential_info: {
        custom_llm_provider: values.custom_llm_provider,
      },
    };

    // Add to list and close modal
    const response = await credentialCreateCall(newCredential);
    message.success("Credential added successfully");
    setIsAddModalOpen(false);
    fetchCredentials();
  };

  const renderProviderBadge = (provider: string) => {
    const providerColors: Record<string, string> = {
      openai: "blue",
      azure: "indigo",
      anthropic: "purple",
      default: "gray",
    };

    const color =
      providerColors[provider.toLowerCase()] || providerColors["default"];
    return (
      <Badge color={color as any} size="xs">
        {provider}
      </Badge>
    );
  };

  const handleDeleteCredential = async (credentialName: string) => {
    // if (!accessToken) {
    //   return;
    // }
    const response = await credentialDeleteCall(credentialName);
    message.success("Credential deleted successfully");
    fetchCredentials();
  };

  return (
    <div className="w-full mx-auto flex-auto overflow-y-auto p-1">
      <div className="flex justify-between items-center mb-6">
        <Text className="text-lg font-medium text-gray-700">
          Configured credentials for different AI providers. Add and manage your
          API credentials.
        </Text>
      </div>

      <Card className="shadow-sm rounded-lg">
        <Table className="min-w-full">
          <TableHead>
            <TableRow className="bg-gray-50">
              <TableHeaderCell className="font-semibold">
                Credential Name
              </TableHeaderCell>
              <TableHeaderCell className="font-semibold">
                Provider
              </TableHeaderCell>
              <TableHeaderCell className="font-semibold">
                Description
              </TableHeaderCell>
              <TableHeaderCell className="font-semibold">
                Action
              </TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!credentialList || credentialList.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center py-8 text-gray-500 text-sm"
                >
                  No credentials configured
                </TableCell>
              </TableRow>
            ) : (
              credentialList.map(
                (credential: CredentialItem, index: number) => (
                  <TableRow
                    key={index}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <TableCell className="py-4">
                      {credential.credential_name}
                    </TableCell>
                    <TableCell className="py-4">
                      {renderProviderBadge(
                        (credential.credential_info
                          ?.custom_llm_provider as string) || "-"
                      )}
                    </TableCell>
                    <TableCell className="py-4">
                      {credential.credential_info?.description ||
                        "No description provided"}
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex gap-2">
                        <Button
                          icon={Edit2Icon}
                          variant="light"
                          size="sm"
                          className="hover:bg-gray-100 transition-colors"
                          onClick={() => {
                            setSelectedCredential(credential);
                            setIsUpdateModalOpen(true);
                          }}
                        />
                        <Button
                          icon={Trash2Icon}
                          variant="light"
                          size="sm"
                          className="hover:bg-red-50 text-red-600 transition-colors"
                          onClick={() =>
                            handleDeleteCredential(credential.credential_name)
                          }
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                )
              )
            )}
          </TableBody>
        </Table>
      </Card>
      <Button
        onClick={() => setIsAddModalOpen(true)}
        className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
      >
        Add Credential
      </Button>

      {isAddModalOpen && (
        <AddCredentialsTab
          onAddCredential={handleAddCredential}
          isVisible={isAddModalOpen}
          onCancel={() => setIsAddModalOpen(false)}
          addOrEdit="add"
          onUpdateCredential={handleUpdateCredential}
          existingCredential={null}
        />
      )}
      {isUpdateModalOpen && (
        <AddCredentialsTab
          onAddCredential={handleAddCredential}
          isVisible={isUpdateModalOpen}
          existingCredential={selectedCredential}
          onUpdateCredential={handleUpdateCredential}
          onCancel={() => setIsUpdateModalOpen(false)}
          addOrEdit="edit"
        />
      )}
    </div>
  );
};

export default CredentialsPanel;
