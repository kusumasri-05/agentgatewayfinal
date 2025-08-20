import { Modal } from "antd";
import { useEffect, useState } from "react";
import { get, post } from "../api/io";
import { Eye } from "lucide-react";
import { Pagination } from "antd";

const Providers = () => {
    const [providers, setProviders] = useState([]);
    const [selectedProvider, setSelectedProvider] = useState({} as any);
    const [selectedProviderName, setSelectedProviderName] = useState("");
    const [providerConfigs, setProviderConfigs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [total, setTotal] = useState(0);

    // Two-way binding state for form fields
    const [formData, setFormData] = useState<any>({ name: "", description: "" });
    // Error state for form fields
    const [formErrors, setFormErrors] = useState<any>({});
    const [type, setType] = useState("Add");

    useEffect(() => {
        fetchProviders(page, pageSize);
    }, [page, pageSize]);

    useEffect(() => {
        fetchProviderConfig();
    }, [])

    const fetchProviders = async (pageArg = page, pageSizeArg = pageSize) => {
        try {
            const res = await get("agentRegistry", `/v2/api/gcp/v1/provider-configs?page=${pageArg}&page_size=${pageSizeArg}`);
            setProviderConfigs(res?.items || []);
            setTotal(res?.total || 0);
        } catch (error) {
            // handle error
        }
        setLoading(false);
    };

    const fetchProviderConfig = async () => {
        try {
            const res = await get("agentRegistry", "/v2/api/gcp/v1/provider-templates");
            setProviders(res);
        } catch (error) {
            // handle error
        }
    };

    const openEvaluationModal = () => {
        setSelectedProviderName("");
        setSelectedProvider({});
        setFormData({ name: "", description: "" });
        setFormErrors({});
        setShowModal(true);
    };

    const validateForm = () => {
        const errors: any = {};
        if (!selectedProviderName) {
            errors.provider = "Please select a provider.";
        }
        if (!formData.name || formData.name.trim() === "") {
            errors.name = "Name is required.";
        }
        if (!formData.description || formData.description.trim() === "") {
            errors.description = "Description is required.";
        }
        if (Object.keys(selectedProvider).length > 0 && selectedProvider?.template_schema?.fields) {
            selectedProvider.template_schema.fields.filter((x: any) => x.required).forEach((field: any) => {
                const value = formData[field.name];
                if (field.type === "text_area") {
                    if (!value || value.trim() === "") {
                        errors[field.name] = `${field.label} is required.`;
                    } else {
                        try {
                            JSON.parse(value);
                        } catch {
                            errors[field.name] = "Invalid JSON format.";
                        }
                    }
                } else {
                    if (!value || value.trim() === "") {
                        errors[field.name] = `${field.label} is required.`;
                    }
                }
            });
        }
        return errors;
    };

    const saveProviderConfig = async () => {
        const errors = validateForm();
        setFormErrors(errors);
        if (Object.keys(errors).length > 0) {
            return;
        }
        // Use formData for submission
        const payloadData = { ...formData };
        selectedProvider?.template_schema?.fields.filter((x: any) => x.required).forEach((e: any) => {
            if (e.type == "text_area") {
                payloadData[e.name] = JSON.parse(payloadData[e.name]);
            }
        })
        const { name, description, ...finalConfigData } = payloadData;
        try {
            const payload = {
                "name": formData.name,
                "provider_type": selectedProviderName,
                "description": formData.description,
                "is_active": true,
                "config_data": { ...finalConfigData }
            }
            await post("agentRegistry", "/v2/api/gcp/v1/provider-configs", payload)
            fetchProviders(page, pageSize);
            setSelectedProviderName("");
            setFormData({});
            setFormErrors({});
            setShowModal(false);
        } catch (error) {
            setFormErrors({ submit: "Failed to save provider configuration." });
        }
    };

    // Reset formData and errors when provider changes
    useEffect(() => {
        if(type == "Add") {
            setFormData({ name: "", description: "" });
            setFormErrors({});
            if (Object.keys(selectedProvider).length > 0 && selectedProvider?.template_schema?.fields) {
                const requiredFields = selectedProvider.template_schema.fields.filter((x: any) => x.required);
                const newFields: any = {};
                requiredFields.forEach((field: any) => {
                    newFields[field.name] = field.type === "text_area" ? "{}" : "";
                });
                setFormData((prev: any) => ({ ...prev, ...newFields }));
            }
        }
    }, [selectedProviderName, selectedProvider]);

    const openConfig = (config: any) => {
        console.log(config)
        setSelectedProviderName(config.provider_type);
        const selectedProvider: any = providers.find((e: any) => e?.provider_type == config?.provider_type);
        setSelectedProvider(selectedProvider);
        const requiredFields = selectedProvider.template_schema.fields.filter((x: any) => x.required);
        const newFields: any = {};
        requiredFields.forEach((field: any) => {
            newFields[field.name] = field.type === "text_area" ? JSON.stringify(config?.config_data?.[field?.name]): config?.config_data?.[field?.name];
        });
        console.log(newFields)
        setFormData({
            name: config?.name,
            description: config?.description,
            ...newFields
        });
        setShowModal(true);
    }

    return (
        <div className="p-4 font-sans text-gray-900">
            <div className="flex items-center justify-between mb-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-2">
                    <div>
                        <div className="relative">
                            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                                <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
                                    Providers
                                </span>
                            </h1>
                            <div className="absolute left-0 -bottom-1 h-1 w-16 bg-gradient-to-r from-gray-800 to-gray-500 rounded-full" />
                        </div>
                        <p className="text-gray-500 mt-3">
                            Manage and configure your AI service providers (GCP, AWS, Azure, Salesforce, etc.) for seamless integration and monitoring.
                        </p>
                    </div>
                </div>
                <button
                    className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-full shadow transition-all duration-200"
                    onClick={openEvaluationModal}
                >
                    Add Provider
                </button>
            </div>
            {showModal && (
                <Modal
                    title={<span className="text-2xl font-semibold">Add Provider</span>}
                    open={showModal}
                    onCancel={() => setShowModal(false)}
                    footer={null}
                    centered
                    width={480}
                    key={JSON.stringify(formData)}
                >
                    <div className="pt-2">
                        <div className="max-w-xl mx-auto bg-white rounded-xl flex flex-col" style={{ height: 400 }}>
                            <div
                                style={{ overflowY: 'auto', flex: 1 }}
                                className="scrollbar-thin scrollbar-thumb-rounded scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400 pr-2"
                            >
                                <div className="mb-2">
                                    <label className="block text-sm font-medium mb-2">
                                        Provider
                                        <span className="text-red-500 ml-0.5">*</span>
                                    </label>
                                    <select
                                        value={selectedProviderName}
                                        onChange={(e) => {
                                            setSelectedProviderName(e.target.value);
                                            setFormErrors((prev: any) => ({ ...prev, provider: undefined }));
                                            const provider = providers.find((x: any) => x.provider_type == e.target.value);
                                            if (provider) {
                                                setSelectedProvider(provider);
                                            } else {
                                                setSelectedProvider({});
                                            }
                                        }}
                                        disabled={type=="View"}
                                        className={`w-full rounded border ${formErrors.provider ? 'border-red-500' : 'border-gray-300'} bg-gray-50 px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400`}
                                    >
                                        <option value="">Select Provider</option>
                                        {providers.map((provider: any) => (
                                            <option key={provider.id} value={provider.provider_type}>
                                                {provider.provider_type}
                                            </option>
                                        ))}
                                    </select>
                                    {formErrors.provider && <div className="text-red-500 text-xs mt-1">{formErrors.provider}</div>}
                                </div>
                                <div className="mb-2" key={"name"}>
                                    <label className="block text-sm font-medium mb-2">
                                        Name
                                        <span className="text-red-500 ml-0.5">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className={`w-full rounded border ${formErrors.name ? 'border-red-500' : 'border-gray-300'} bg-gray-50 px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400`}
                                        placeholder={`Enter your Name`}
                                        value={formData.name}
                                        onChange={e => {
                                            setFormData((prev: any) => ({ ...prev, name: e.target.value }));
                                            setFormErrors((prev: any) => ({ ...prev, name: undefined }));
                                        }}
                                        disabled={type=="View"}
                                    />
                                    {formErrors.name && <div className="text-red-500 text-xs mt-1">{formErrors.name}</div>}
                                </div>
                                <div className="mb-2" key={"description"}>
                                    <label className="block text-sm font-medium mb-2">
                                        Description
                                        <span className="text-red-500 ml-0.5">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className={`w-full rounded border ${formErrors.description ? 'border-red-500' : 'border-gray-300'} bg-gray-50 px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400`}
                                        placeholder={`Enter your description`}
                                        value={formData.description}
                                        onChange={e => {
                                            setFormData((prev: any) => ({ ...prev, description: e.target.value }));
                                            setFormErrors((prev: any) => ({ ...prev, description: undefined }));
                                        }}
                                        disabled={type=="View"}
                                    />
                                    {formErrors.description && <div className="text-red-500 text-xs mt-1">{formErrors.description}</div>}
                                </div>
                                {Object.keys(selectedProvider).length > 0 && selectedProvider?.template_schema?.fields.filter((x: any) => x.required).map((field: any) => (
                                    <div className="mb-2" key={field.name}>
                                        <label className="block text-sm font-medium mb-2">
                                            {field.label}
                                            <span className="text-red-500 ml-0.5">*</span>
                                        </label>
                                        {field.type == "text_area" ? (
                                            <textarea
                                                className={`w-full rounded border ${formErrors[field.name] ? 'border-red-500' : 'border-gray-300'} bg-gray-50 px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 min-h-[120px]`}
                                                placeholder={`Enter your ${field.label}`}
                                                value={formData[field.name] || "{}"}
                                                disabled={type=="View"}
                                                onChange={e => {
                                                    setFormData((prev: any) => ({ ...prev, [field.name]: e.target.value }));
                                                    setFormErrors((prev: any) => ({ ...prev, [field.name]: undefined }));
                                                }}>
                                            </textarea>
                                        ) : (
                                            <input
                                                type="text"
                                                className={`w-full rounded border ${formErrors[field.name] ? 'border-red-500' : 'border-gray-300'} bg-gray-50 px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400`}
                                                placeholder={`Enter your ${field.label}`}
                                                value={formData[field.name] || ""}
                                                onChange={e => {
                                                    setFormData((prev: any) => ({ ...prev, [field.name]: e.target.value }));
                                                    setFormErrors((prev: any) => ({ ...prev, [field.name]: undefined }));
                                                }}
                                                disabled={type=="View"}
                                            />
                                        )}
                                        {formErrors[field.name] && <div className="text-red-500 text-xs mt-1">{formErrors[field.name]}</div>}
                                    </div>
                                ))}
                                {formErrors.submit && <div className="text-red-500 text-xs mt-2">{formErrors.submit}</div>}
                            </div>
                            <div className="flex justify-end mt-6 border-t pt-4 bg-white sticky bottom-0 z-10">
                                <button
                                    type="submit"
                                    onClick={saveProviderConfig}
                                    className="px-6 py-2 rounded btn-primary font-semibold transition"
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                </Modal>
            )}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-400 mb-4" />
                    <span className="text-gray-500 text-base">Loading Provider Configs...</span>
                </div>
            ) : (
                <>
                    <div className="card overflow-hidden">
                        <div className="w-full mx-auto">
                            {providerConfigs.length == 0? (
                                <div className="flex flex-col items-center justify-center h-40 bg-slate-50 rounded-lg border border-dashed border-gray-200 my-8">
                                    <div className="text-gray-600 text-base font-medium mb-1">No provider configurations available.</div>
                                    <div className="text-gray-400 text-sm">Click "Add Provider" to create a new provider configuration.</div>
                                </div>
                            ) : (
                                <>
                                <table className="min-w-full bg-white border border-gray-200 rounded-lg overflow-hidden">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Provider</th>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {providerConfigs.map((config: any, idx) => (
                                            <tr key={idx} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">{config.provider_type}</td>
                                                <td className="px-6 py-4">{config.name}</td>
                                                <td className="px-6 py-4">{config.description}</td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition"
                                                        onClick={() => { setType("View"); openConfig(config); }}
                                                        title="View Config"
                                                    >
                                                        <Eye className="w-4 h-4" /> View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <div className="flex justify-end mt-4">
                                    <Pagination
                                        current={page}
                                        pageSize={pageSize}
                                        total={total}
                                        showSizeChanger
                                        pageSizeOptions={["5", "10", "20", "50", "100"]}
                                        onChange={(p, ps) => {
                                            setPage(p);
                                            setPageSize(ps);
                                        }}
                                        showTotal={t => `Total ${t} items`}
                                    />
                                </div>
                                </>
                            )}
                        </div>
                    </div>
                    {/* View Config Modal */}
                    {/* <Modal
                        title={<span className="text-xl font-semibold">Provider Config</span>}
                        open={viewConfigModalOpen}
                        onCancel={() => setViewConfigModalOpen(false)}
                        footer={null}
                        centered
                        width={600}
                    >
                        <div className="bg-gray-50 rounded p-4 max-h-96 overflow-auto">
                            <pre className="text-xs text-gray-800 whitespace-pre-wrap break-all">
                                {selectedConfig ? JSON.stringify(selectedConfig, null, 2) : ""}
                            </pre>
                        </div>
                    </Modal> */}
                </>
            )}
        </div>
    );
};

export default Providers;

/* Add this at the end of the file or in a global CSS file if not already present */
/*
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 8px;
}
::-webkit-scrollbar-thumb:hover {
  background: #a3a3a3;
}
*/