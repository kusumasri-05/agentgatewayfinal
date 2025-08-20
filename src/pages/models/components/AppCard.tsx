import { useState } from "react";
import { Card, Button, Title, Subtitle } from "@tremor/react";
import { FaFlask, FaFileAlt, FaGlobe } from "react-icons/fa";
import "./AppCard.css";
import AddModelForm from "./AddModelForm";
import { Form, message, Modal } from "antd";
import { modelCreateCall } from "../../../components/networking";
import { Model } from "../../../types";
import { prepareModelAddRequest } from "./AddModelSubmit";
import { getPlaceholder, providerLogoMap, Providers } from "./ProviderHelp";

const AppCard = ({
  model,
  providerModels,
  setProviderModelsFn,
  credentials,
}: any) => {
  const [form] = Form.useForm();
  const [hovered, setHovered] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showAdvancedSettings, setShowAdvancedSettings] =
    useState<boolean>(false);

  // Set the selected provider based on the model's provider
  const [selectedProvider, setSelectedProvider] = useState<Providers>(
    (model.provider as Providers) || Providers.OpenAI
  );

  const handleAddModelSubmit = async (values: any, form: any) => {
    try {
      const deployments = await prepareModelAddRequest(values, form);

      console.log("deployments", deployments);

      if (!deployments || deployments.length === 0) {
        return; // Exit if preparation failed or no deployments
      }

      // Create each deployment
      for (const deployment of deployments) {
        const { litellmParamsObj, modelInfoObj, modelName } = deployment;

        const new_model: Model = {
          model_name: modelName,
          litellm_params: litellmParamsObj,
          model_info: modelInfoObj,
        };

        const response: any = await modelCreateCall(new_model);
        console.log(`response for model create call: ${response["data"]}`);
      }

      // callback && callback();
      form.resetFields();
    } catch (error) {
      message.error("Failed to add model: " + error, 10);
    }
  };

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        console.log(values);
        // Auto-set the provider value from the card
        const valuesWithProvider = {
          ...values,
          llm_provider: selectedProvider,
        };
        handleAddModelSubmit(valuesWithProvider, form);
        setShowModal(false);
      })
      .catch((error) => {
        console.error("Validation failed:", error);
      });
  };

  const getIconComponent = (iconName: any) => {
    const iconMap: any = {
      flask: <FaFlask className="text-lg" />,
      "file-alt": <FaFileAlt className="text-lg" />,
      globe: <FaGlobe className="text-lg" />,
    };
    return iconMap[iconName] || <FaFileAlt className="text-lg" />;
  };

  const handleAddToWorkspace = () => {
    // Set the provider models when opening the modal
    setProviderModelsFn(selectedProvider);
    // Pre-populate the form with the provider
    form.setFieldsValue({
      llm_provider: selectedProvider,
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    // setIsSubmitting(false);
  };

  const pickRandomColor = () => {
    const colors = ["#10b981", "#2563eb", "#f97316", "#3b82f6", "#ef4444"];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  return (
    <>
      <Card
        className="relative min-h-[200px] flex flex-col app-card transition-shadow duration-200"
        style={{
          boxShadow: hovered
            ? "0 4px 24px 0 rgba(80, 63, 205, 0.08)"
            : "0 1.5px 8px 0 rgba(80, 63, 205, 0.04)",
          borderRadius: 14,
          border: "1px solid #f3f4f6",
          overflow: "visible",
          background: "#fff",
          cursor: "pointer",
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="flex items-center mb-2">
          <div
            className="rounded-full flex items-center justify-center mr-2"
            style={{
              width: 36,
              height: 36,
              backgroundColor: "#f3f4f6",
              // color: model.iconColor ?? "#ffffff",
            }}
          >
            {/* {getIconComponent(model.iconName)} */}
            <img
              src={providerLogoMap[selectedProvider]}
              alt={`${selectedProvider} logo`}
              className="w-6 h-6"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                const parent = target.parentElement;
                if (parent) {
                  const fallbackDiv = document.createElement("div");
                  fallbackDiv.className =
                    "w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium";
                  fallbackDiv.textContent = selectedProvider.charAt(0);
                  parent.replaceChild(fallbackDiv, target);
                }
              }}
            />
          </div>
          <div className="flex flex-col justify-center">
            <Title className="text-base mb-0 text-capitalize">
              {model.provider.length > 15
                ? `${model.provider.slice(0, 15)}...`
                : model.provider}
            </Title>
            <Subtitle className="text-xs text-gray-500 mt-1">
              {model.type ?? ""}
            </Subtitle>
          </div>
        </div>
        <p
          className="text-gray-500 flex-grow mb-2"
          style={{ fontSize: "12px" }}
        >
          {model.description ??
            "A powerful AI model that can be used for various natural language processing tasks including text generation, analysis, and more."}
        </p>
        {/* Show button only on hover */}
        <div
          className={`absolute left-0 w-full flex justify-center transition-all duration-200 ${
            hovered
              ? "bottom-3 opacity-100"
              : "bottom-0 opacity-0 pointer-events-none"
          }`}
          style={{ zIndex: 2 }}
        >
          <Button
            variant="secondary"
            size="sm"
            className="add-to-workspace-btn"
            style={{
              background: "#6c5ce7",
              color: "#fff",
              borderRadius: 16,
              minWidth: 220,
              fontWeight: 700,
              fontSize: 17,
              boxShadow: "0 2px 8px 0 rgba(80, 63, 205, 0.08)",
              border: "none",
              marginTop: 8,
            }}
            onClick={handleAddToWorkspace}
          >
            Add Model under{" "}
            {model.provider.length > 10
              ? `${model.provider.slice(0, 10)}...`
              : model.provider}
          </Button>
        </div>
      </Card>
      <Modal
        open={showModal}
        onCancel={handleCloseModal}
        footer={null}
        width={850}
        centered
        destroyOnClose
        styles={{
          body: {
            padding: 2,
            maxHeight: "85vh",
            overflowY: "auto",
            background: "#f9fafb",
            borderRadius: "16px",
          },
          content: {
            borderRadius: "16px",
            overflow: "hidden",
            paddingRight: "8px", // Add padding to prevent overlap
          },

          // closeIcon: {
          //   marginRight: "8px", // Add margin to prevent overlap with scrollbar
          // },
        }}
      >
        <AddModelForm
          providerModels={providerModels}
          selectedProvider={selectedProvider}
          setSelectedProvider={setSelectedProvider}
          setProviderModelsFn={setProviderModelsFn}
          getPlaceholder={getPlaceholder}
          credentials={credentials}
          showAdvancedSettings={showAdvancedSettings}
          setShowAdvancedSettings={setShowAdvancedSettings}
          form={form}
          handleOk={handleOk}
          handleClose={handleCloseModal}
          hideProviderField={true}
        />
      </Modal>{" "}
    </>
  );
};
export default AppCard;
