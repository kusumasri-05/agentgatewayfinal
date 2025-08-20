import {
  useEffect,
  useState,
  useMemo,
  forwardRef,
  useImperativeHandle,
} from "react";
import { Button, Card, Subtitle, Title } from "@tremor/react";
import {
  Edit2Icon,
  Trash2Icon,
  ChevronLeft,
  ChevronRight,
  Search,
  RotateCcw,
} from "lucide-react";
import RemoveValidators from "./RemoveValidators";
import EditValidator from "./EditValidator";
import classNames from "classnames";
import { del, get, patch } from "../../api/io";
import { message } from "antd";
import { formatLabel } from "../../utils/formatters";

// Custom hook for debouncing
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const AppliedValidators = forwardRef(
  ({ agentFlow, agentId, tenant_id, fetchListOfValidators }: any, ref) => {
    const [appliedValidators, setAppliedValidators] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [validatorToRemove, setValidatorToRemove] = useState<any>(null);
    const [editValidator, setEditValidator] = useState<any>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);

    const pageSize = 5;

    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    const fetchAddedValidators = async () => {
      setIsRefreshing(true);
      try {
        if (agentFlow && !agentId) return;
        if (!agentFlow && !tenant_id) return;

        setIsRefreshing(true);
        const response = agentFlow
          ? await get(
              "guardrails",
              `/tenants/${tenant_id}/agents/${agentId}/configured-guardrail-policies`
            )
          : await get(
              "guardrails",
              `/tenants/${tenant_id}/configured-guardrail-policies`
            );

        setAppliedValidators(response as any);
      } catch (error) {
        console.error("Error fetching applied validators:", error);
        message.error("Failed to fetch validators.");
      } finally {
        setIsRefreshing(false);
      }
    };

    useEffect(() => {
      fetchAddedValidators();
    }, [agentFlow, agentId, tenant_id]);

    useImperativeHandle(ref, () => ({
      refresh: fetchAddedValidators,
    }));

    const filteredValidators = useMemo(() => {
      if (!debouncedSearchTerm.trim()) return appliedValidators;

      const searchLower = debouncedSearchTerm.toLowerCase();
      return appliedValidators.filter((validator: any) =>
        validator.name.toLowerCase().includes(searchLower)
      );
    }, [debouncedSearchTerm, appliedValidators]);

    useEffect(() => {
      setCurrentPage(1);
    }, [debouncedSearchTerm]);

    useEffect(() => {
      const totalPages = Math.ceil(filteredValidators.length / pageSize);
      if (currentPage > totalPages && totalPages > 0) {
        setCurrentPage(totalPages);
      }
    }, [filteredValidators, currentPage, pageSize]);

    const paginatedValidators = useMemo(() => {
      return filteredValidators.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
      );
    }, [filteredValidators, currentPage, pageSize]);

    const handleSearch = (term: string) => {
      setSearchTerm(term);
    };

    const handleRemoveClick = (validator: any) => {
      setValidatorToRemove(validator);
      setRemoveDialogOpen(true);
    };

    const handleEditClick = (validator: string) => {
      setEditValidator(validator);
      setEditDialogOpen(true);
    };

    const handleEditDialogClose = () => {
      setEditDialogOpen(false);
      setEditValidator(null);
    };

    const handleRemoveValidator = async (validatorId: string) => {
      if ((agentFlow && !agentId) || (!agentFlow && !tenant_id)) return;

      try {
        agentFlow
          ? await del(
              "guardrails",
              `/agents/${agentId}/policies/${validatorId}`
            )
          : await del(
              "guardrails",
              `/tenants/${tenant_id}/policies/${validatorId}`
            );

        await fetchAddedValidators();
        agentFlow ? fetchListOfValidators(agentId) : fetchListOfValidators();
        message.success(`Validator removed successfully`);
        setRemoveDialogOpen(false);
        setValidatorToRemove(null);
      } catch (error) {
        message.error("Failed to delete validator.");
        console.error("Error deleting validator:", error);
      }
    };

    const handleEditValidator = async (updatedValidator: any) => {
      if ((agentFlow && !agentId) || (!agentFlow && !tenant_id)) return;

      try {
        if (agentFlow) {
          // Agent policy PATCH
          await patch(
            "guardrails",
            `/tenants/${tenant_id}/agent/${agentId}/policies/${updatedValidator.id}`,
            updatedValidator
          );
        } else {
          // Global policy PATCH
          await patch(
            "guardrails",
            `/tenants/${tenant_id}/policies/${updatedValidator.id}`,
            updatedValidator
          );
        }

        await fetchAddedValidators();
        agentFlow ? fetchListOfValidators(agentId) : fetchListOfValidators();
        message.success("Validator updated successfully");
        setEditDialogOpen(false);
        setEditValidator(null);
      } catch (error) {
        message.error("Failed to update validator.");
        console.error("Error updating validator:", error);
      }
    };

    const handleDialogClose = () => {
      setRemoveDialogOpen(false);
      setValidatorToRemove(null);
    };

    const totalPages = Math.ceil(filteredValidators.length / pageSize);

    return (
      <>
        <Card className="rounded-xl shadow-md border-t-4 border-cyan-500 p-6 bg-white dark:bg-gray-800 mt-2 h-full mb-4 ">
          <div className="flex justify-between items-center mb-6">
            <div>
              <Title className="font-medium text-black">
                Configured Policies
              </Title>
              <Subtitle className="text-gray-500 text-xs mt-1">
                Manage or remove rules from your guardrails.
              </Subtitle>
            </div>

            <div className="flex items-center gap-2">
              {/* Search Bar */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={18} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search Configured Policies..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="input pl-10 h-9 text-sm w-full md:w-64"
                />
              </div>

              {/* Refresh Button */}
              <Button
                size="sm"
                variant="light"
                disabled={isRefreshing}
                onClick={fetchAddedValidators}
                className={classNames(
                  "inline-flex items-center gap-1 h-9 px-4 text-sm font-medium rounded-md",
                  "border border-zinc-300 dark:border-zinc-700",
                  "bg-white dark:bg-zinc-800",
                  "text-zinc-700 dark:text-zinc-200",
                  "hover:bg-zinc-100 dark:hover:bg-zinc-700",
                  "disabled:opacity-60 disabled:cursor-not-allowed",
                  "transition-shadow shadow-sm hover:shadow-md"
                )}
              >
                {isRefreshing ? (
                  <div className="flex items-center gap-1">
                    <RotateCcw className="w-4 h-4 animate-spin" />
                    Refreshing...
                  </div>
                ) : (
                  <div className="flex items-center gap-1">
                    <RotateCcw className="w-4 h-4" />
                    Refresh
                  </div>
                )}
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {isRefreshing ? (
              [...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse bg-gray-100 dark:bg-gray-700 h-32 rounded-xl"
                />
              ))
            ) : paginatedValidators.length > 0 ? (
              paginatedValidators.map((validator: any) => (
                <div
                  key={validator.id}
                  className="relative bg-white dark:bg-zinc-900 rounded-2xl p-5 shadow-md transition-transform duration-300 ease-in-out hover:scale-[1.02] hover:shadow-lg cursor-pointer border border-zinc-200 dark:border-zinc-800"
                  onMouseEnter={() => setHoveredCardId(validator.id)}
                  onMouseLeave={() => setHoveredCardId(null)}
                  style={{ minHeight: 180, paddingBottom: 60 }} // Add space for buttons
                >
                  <div className="flex justify-between items-start mb-3">
                    <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                      {formatLabel(validator.name)}
                    </h2>
                    <span
                      className={classNames(
                        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset",
                        validator.config.config_schema.is_active
                          ? "bg-emerald-100 text-emerald-700 ring-emerald-600/20"
                          : "bg-zinc-100 text-zinc-600 ring-zinc-400/20"
                      )}
                    >
                      {validator.config.config_schema.is_active
                        ? "Active"
                        : "Inactive"}
                    </span>
                  </div>

                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">
                    {validator.description.length > 80
                      ? `${validator.description.slice(0, 90)}...`
                      : validator.description}
                  </p>

                  <div
                    className={classNames(
                      "flex justify-center items-center gap-20 w-full absolute left-0 px-5",
                      "transition-all duration-300 ease-in-out",
                      hoveredCardId === validator.id
                        ? "opacity-100 translate-y-0 pointer-events-auto"
                        : "opacity-0 translate-y-4 pointer-events-none"
                    )}
                    style={{ bottom: 20 }}
                  >
                    <Button
                      size="sm"
                      onClick={() => handleEditClick(validator)}
                      icon={Edit2Icon}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleRemoveClick(validator)}
                      icon={Trash2Icon}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full w-full min-h-[200px] flex items-center justify-center text-sm text-zinc-500">
                {debouncedSearchTerm.trim()
                  ? `No Policies found matching "${debouncedSearchTerm}"`
                  : "No Policies available"}
              </div>
            )}
          </div>

          {/* Pagination */}
          {filteredValidators.length > 0 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 mt-4 rounded-b-xl">
              <p className="text-sm text-zinc-700 dark:text-zinc-300">
                Showing{" "}
                <span className="font-semibold">
                  {(currentPage - 1) * pageSize + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold">
                  {Math.min(currentPage * pageSize, filteredValidators.length)}
                </span>{" "}
                of{" "}
                <span className="font-semibold">
                  {filteredValidators.length}
                </span>{" "}
                results
                {debouncedSearchTerm.trim() && (
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {" "}
                    (filtered from {appliedValidators.length} total)
                  </span>
                )}
              </p>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-md text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-50"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-sm text-zinc-700 dark:text-zinc-300">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-md text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-50"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </Card>

        {editValidator && (
          <EditValidator
            validator={editValidator}
            isOpen={editDialogOpen}
            onClose={handleEditDialogClose}
            onSave={handleEditValidator}
          />
        )}

        {validatorToRemove && (
          <RemoveValidators
            validatorId={validatorToRemove.id}
            validatorName={validatorToRemove.name}
            isOpen={removeDialogOpen}
            onClose={handleDialogClose}
            onRemove={handleRemoveValidator}
          />
        )}
      </>
    );
  }
);

export default AppliedValidators;
