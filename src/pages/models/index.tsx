import React, { useEffect, useState } from "react";
import {
  Card,
  TextInput,
  Button,
  Grid,
  Flex,
  Title,
  Subtitle,
  Icon,
  TabGroup,
  TabPanels,
  TabList,
  Tab,
  TabPanel,
} from "@tremor/react";
import { FaSearch } from "react-icons/fa";
import AppCard from "./components/AppCard";
import ConfiguredCard from "./components/ConfiguredCard";
import AppCardShimmer from "./shimmers/AppCardShimmer";
import ConfiguredCardShimmer from "./shimmers/ConfiguredCardShimmer";
import NoMatchedModels from "./components/NoMatchedModels";
import { get } from "../../api/io";
import "./index.css";
import { API_URLS, Header_config } from "./constant";
import { mockCostModelMap } from "../../data/mockData";
import { getProviderModels, Providers } from "./components/ProviderHelp";
import { CredentialItem, CredentialsResponse } from "../../types";
import { credentialListCall } from "../../components/networking";
import CredentialsPanel from "./components/llm_credentials/Credentials";
import { RefreshCw } from "lucide-react";

const ModelsComponent = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [models, setModels] = useState([]);
  const [configuredModels, setConfiguredModels] = useState<any>([]);
  const [configuredSearchTerm, setConfiguredSearchTerm] = useState<any>("");
  const [loading, setLoading] = useState(true);
  const [modelMap, setModelMap] = useState<any>(null);
  const [providerModels, setProviderModels] = useState<Array<string>>([]);
  const [credentialsList, setCredentialsList] = useState<CredentialItem[]>([]);

  const fetchModels = async () => {
    try {
      setLoading(true);
      const response = await get("main", "/model-providers/");
      setModels(response);
    } catch (error) {
      console.error("Error fetching model providers:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchConfiguredModels = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URLS.CONFIGURED_MODELS, {
        method: "GET",
        headers: Header_config,
      });

      if (response.ok) {
        const models = await response.json();
        const modelsWithConfig = models?.map((model: any) => ({
          ...model,
          isConfigured: true,
        }));
        setConfiguredModels(modelsWithConfig);
      } else {
        console.error("Error fetching configured models:", response.status);
      }
    } catch (error) {
      console.error("Error fetching configured models:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModels();
    fetchConfiguredModels();
  }, []);

  useEffect(() => {
    const fetchModelCostMap = async () => {
      try {
        const jsonData = mockCostModelMap;
        setModelMap(jsonData);
      } catch (error) {
        console.error("Failed to get model cost map:", error);
        throw error;
      }
    };

    fetchModelCostMap();
  }, [modelMap]);

  const handleSearchChange = (e: any) => {
    setSearchTerm(e.target.value);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
  };

  const handleConfiguredSearchChange = (e: any) => {
    setConfiguredSearchTerm(e.target.value);
  };

  const handleClearConfiguredSearch = () => {
    setConfiguredSearchTerm("");
  };

  const handleAddToConfigured = (model: any) => {
    // const isAlreadyConfigured = configuredModels.some(
    //   (c: any) => c.model_name === model.provider
    // );

    // if (!isAlreadyConfigured) {
    const newConfiguredModel = {
      ...model,
      model_name: model.provider,
      model_info: {
        id: model.id,
        mode: model.type || "",
      },
      isConfigured: false,
    };
    setConfiguredModels((prev: any) => [...prev, newConfiguredModel]);
    // }
  };

  const handleRemoveConfigured = (model: any) => {
    setConfiguredModels((prev: any) =>
      prev.filter((c: any) => c.model_id !== model.model_id)
    );
  };

  const handleConfigureCard = (updatedModel: any) => {
    fetchConfiguredModels();
  };

  const filteredModels = models.filter((model: any) => {
    if (!searchTerm.trim()) return true;
    return model?.provider.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const filteredConfiguredModels = configuredModels.filter((model: any) => {
    if (!configuredSearchTerm.trim()) return true;
    return (model.provider ?? model.model_name)
      .toLowerCase()
      .includes(configuredSearchTerm.toLowerCase());
  });

  const setProviderModelsFn = (provider: Providers) => {
    const _providerModels = getProviderModels(provider, modelMap);
    setProviderModels(_providerModels);
    console.log(`providerModels: ${_providerModels}`);
  };

  const fetchCredentials = async (accessToken?: string) => {
    try {
      const response: CredentialsResponse = await credentialListCall();
      // accessToken
      console.log(`credentials: ${JSON.stringify(response)}`);
      setCredentialsList(response.credentials);
    } catch (error) {
      console.error("Error fetching credentials:", error);
    }
  };

  const handleRefresh = () => {
    fetchConfiguredModels();
  };

  return (
    <div className="models-page tremor-container mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
        <div>
          <div className="relative">
            <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
                Models
              </span>
            </h1>
            <div className="absolute left-0 -bottom-1 h-1 w-20 bg-gradient-to-r from-gray-800 to-gray-500 rounded-full" />
          </div>
          <p className="text-gray-500 mt-3">
            Discover, configure and manage your AI language models
          </p>
        </div>
      </div>

      <TabGroup defaultValue={1}>
        <TabList variant="solid" className="mb-2 p-2">
          <Tab value={1}>All/Configured Models</Tab>
          <Tab value={2}>Add Models</Tab>
          <Tab value={3}>LLM Credentials</Tab>
        </TabList>
        <TabPanels>
          <TabPanel defaultValue={1}>
            <Card className="mb-4 p-6">
              <Flex
                justifyContent="between"
                alignItems="center"
                className="mb-6"
              >
                <div>
                  <Title className="font-medium text-black">
                    Your Configured Models
                  </Title>
                  <Subtitle className="text-gray-500 text-xs mt-1">
                    Manage and update your configured models
                  </Subtitle>
                </div>

                <div
                  style={{ maxWidth: 400 }}
                  className="flex items-center gap-5"
                >
                  <button
                    className="btn-secondary text-sm flex items-center"
                    onClick={handleRefresh}
                    disabled={loading}
                  >
                    <RefreshCw size={16} className="mr-2" />
                    {loading ? "Refreshing..." : "Refresh"}
                  </button>
                  <div className="relative w-full">
                    <TextInput
                      icon={FaSearch}
                      placeholder="Search configured models..."
                      value={configuredSearchTerm}
                      onChange={handleConfiguredSearchChange}
                      className="w-full"
                    />
                    {configuredSearchTerm && (
                      <div className="absolute right-2 top-1/2 -translate-y-1/2">
                        <Button
                          variant="light"
                          size="xs"
                          onClick={handleClearConfiguredSearch}
                        >
                          ×
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Flex>
              {loading ? (
                <ConfiguredCardShimmer />
              ) : filteredConfiguredModels.length > 0 ? (
                <Grid
                  numItemsSm={2}
                  numItemsMd={3}
                  numItemsLg={4}
                  className="gap-4"
                >
                  {filteredConfiguredModels.map((model: any) => (
                    <React.Fragment key={model.model_id}>
                      <ConfiguredCard
                        model={model}
                        onConfigure={handleConfigureCard}
                        onRemove={handleRemoveConfigured}
                      />
                    </React.Fragment>
                  ))}
                </Grid>
              ) : (
                <NoMatchedModels />
              )}
            </Card>
          </TabPanel>

          <TabPanel defaultValue={2}>
            {/* Discover Models Section */}
            <Card className="p-6">
              <Flex
                justifyContent="between"
                alignItems="center"
                className="mb-6"
              >
                <div>
                  <Title className="font-medium text-black">
                    Add New Models
                  </Title>
                  <Subtitle className="text-gray-500 text-xs mt-1">
                    Use these template models instantly or add and manage your
                    own models
                  </Subtitle>
                </div>
                <div style={{ maxWidth: 300 }}>
                  <div className="relative w-full">
                    <TextInput
                      icon={FaSearch}
                      placeholder="Search models..."
                      value={searchTerm}
                      onChange={handleSearchChange}
                      className="w-full"
                    />
                    {searchTerm && (
                      <div className="absolute right-2 top-1/2 -translate-y-1/2">
                        <Button
                          variant="light"
                          size="xs"
                          onClick={handleClearSearch}
                        >
                          ×
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Flex>
              {loading ? (
                <AppCardShimmer />
              ) : filteredModels.length > 0 ? (
                <Grid
                  numItemsSm={2}
                  numItemsMd={3}
                  numItemsLg={4}
                  className="gap-4"
                >
                  {filteredModels.map((model: any) => (
                    <AppCard
                      key={model.id}
                      model={model}
                      onAddToConfigured={handleAddToConfigured}
                      setProviderModels={setProviderModels}
                      setProviderModelsFn={setProviderModelsFn}
                      providerModels={providerModels}
                      credentials={credentialsList}
                    />
                  ))}
                </Grid>
              ) : (
                <NoMatchedModels />
              )}
            </Card>
          </TabPanel>

          <TabPanel defaultValue={3}>
            <Card className="p-6">
              <CredentialsPanel
                // uploadProps={uploadProps}
                credentialList={credentialsList}
                fetchCredentials={fetchCredentials}
              />
            </Card>
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </div>
  );
};
export default ModelsComponent;
