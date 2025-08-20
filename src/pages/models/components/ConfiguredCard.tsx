import React, { useState, useRef, useEffect } from "react";
import {
  Card,
  Button,
  Dialog,
  TextInput,
  Flex,
  Title,
  Subtitle,
} from "@tremor/react";
import { FaFlask, FaFileAlt, FaGlobe } from "react-icons/fa";
import { BsThreeDotsVertical } from "react-icons/bs";
import { API_URLS, Header_config } from "../constant";
import { useAgent } from "../../../context/AgentsContext";

const ConfiguredCard = ({ model, onConfigure, onRemove }: any) => {
  const [showModal, setShowModal] = useState(false);
  const [apiUrl, setApiUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modelId, setModelId] = useState(model.model_id);
  const [showDropdown, setShowDropdown] = useState(false);

  const { tenant_id } = useAgent();

  // Ref for dropdown
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Hide dropdown on outside click
  useEffect(() => {
    if (!showDropdown) return;
    const handleClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showDropdown]);

  const getIconComponent = (iconName: any) => {
    const iconMap: any = {
      flask: <FaFlask className="text-lg" />,
      "file-alt": <FaFileAlt className="text-lg" />,
      globe: <FaGlobe className="text-lg" />,
    };
    return iconMap[iconName] || <FaFileAlt className="text-lg" />;
  };

  const handleConfigure = () => {
    if (model.isConfigured && model.litellm_params) {
      setApiUrl(model.litellm_params.api_base || "");
      setApiKey("");
    } else {
      setApiUrl("");
      setApiKey("");
    }
    setShowModal(true);
    setShowDropdown(false);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setIsSubmitting(false);
  };

  const handleUpdateModel = async () => {
    setIsSubmitting(true);
    try {
      const payloadData = {
        litellm_params: {
          api_base: apiUrl,
          api_key: apiKey,
        },
      };

      const response = await fetch(API_URLS.UPDATE_MODEL(modelId), {
        method: "PATCH",
        headers: Header_config,
        body: JSON.stringify(payloadData),
      });

      if (response.ok) {
        const data = await response.json();
        setModelId(data.model_id);
        setShowModal(false);

        if (onConfigure) {
          onConfigure({
            ...model,
            model_info: {
              ...model.model_info,
              id: data.model_id,
            },
            isConfigured: true,
          });
        }
      }
    } catch (error) {
      console.error("API error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const payloadData = {
        tenant_id: tenant_id,
        model_name: model.provider,
        litellm_params: {
          api_base: apiUrl,
          api_key: apiKey,
          model: model.provider,
        },
      };

      const response = await fetch(API_URLS.ADD_MODEL, {
        method: "POST",
        headers: Header_config,
        body: JSON.stringify(payloadData),
      });

      if (response.ok) {
        const data = await response.json();
        setModelId(data.model_id);
        setShowModal(false);

        if (onConfigure) {
          onConfigure({
            ...model,
            model_info: { ...model.model_info, id: data.model_id },
            isConfigured: true,
          });
        }
      }
    } catch (error) {
      console.error("API error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = async () => {
    if (model.litellm_params) {
      handleUpdateModel();
    } else {
      handleSubmit();
    }
  };

  const handleRemoveModel = async () => {
    try {
      if (!modelId) {
        onRemove && onRemove(model);
        return;
      }

      const response = await fetch(API_URLS.DELETE_MODEL, {
        method: "POST",
        headers: Header_config,
        body: JSON.stringify({
          id: modelId,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to delete model: ${response.statusText}`);
      }

      onRemove && onRemove(model);
    } catch (error) {
      console.error("Error removing model:", error);
    }
    setShowDropdown(false);
  };

  return (
    <>
      <Card className="relative min-h-[220px] flex flex-col justify-between p-0 overflow-visible">
        {/* Dropdown menu */}
        <div className="absolute top-2 right-2 z-10" ref={dropdownRef}>
          <button
            className="p-1 rounded hover:bg-gray-100"
            onClick={() => setShowDropdown((v) => !v)}
          >
            <BsThreeDotsVertical />
          </button>
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-44 bg-white border rounded-lg shadow-lg z-20">
              <button
                className="block w-full text-left px-4 py-2 hover:bg-blue-50 text-blue-600 font-medium rounded-t"
                onClick={handleConfigure}
              >
                {model.isConfigured ? "Edit Configuration" : "Configure Card"}
              </button>
              <button
                className="block w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 font-medium rounded-b"
                onClick={handleRemoveModel}
              >
                Remove
              </button>
            </div>
          )}
        </div>

        <div className="p-4 pb-12 flex flex-col flex-1">
          <div className="flex gap-3 items-center mb-2">
            <div
              className="rounded-full flex items-center justify-center"
              style={{
                width: 36,
                height: 36,
                backgroundColor: model.iconBg ?? "#2563eb",
                color: model.iconColor ?? "#ffffff",
              }}
            >
              {getIconComponent(model.iconName)}
            </div>
            <div className="flex flex-col justify-center">
              <Title className="text-base mb-0">
                {model.model_name ?? model.provider}
              </Title>
              <Subtitle className="text-xs text-gray-500 mt-1">
                {model?.model_info?.mode ?? ""}
              </Subtitle>
            </div>
          </div>
          <p className="text-gray-500 mb-2" style={{ fontSize: "12px" }}>
            {model.description ??
              "A powerful AI model that can be used for various natural language processing tasks including text generation, analysis, and more."}
          </p>
        </div>
        {model.isConfigured && (
          <div className="absolute bottom-0 left-0 w-full">
            <div className="bg-gray-800 text-white text-center py-2 rounded-b-lg font-semibold text-sm">
              Configured
            </div>
          </div>
        )}

        {/* Modal/Dialog for configuration */}
      </Card>
      <Dialog
        open={showModal}
        onClose={handleCloseModal}
        static={true}
        className="z-50"
      >
        <Card className="max-w-md mx-auto">
          <Title className="mb-2">
            {model.isConfigured ? "Edit Configuration" : "Configure your model"}
          </Title>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Enter your API url
              </label>
              <TextInput
                placeholder="https://api.example.com/endpoint"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Enter your API key
              </label>
              <TextInput
                placeholder="Your API key here"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>
          <Flex justifyContent="end" className="mt-6 gap-2">
            <Button
              variant="secondary"
              onClick={handleCloseModal}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleFormSubmit}
              disabled={isSubmitting || !apiUrl || !apiKey}
              loading={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          </Flex>
        </Card>
      </Dialog>
    </>
  );
};

export default ConfiguredCard;
