import { Modal } from "antd";

interface RemoveValidatorsProps {
  validatorId: string;
  validatorName?: string;
  isOpen: boolean;
  onClose: () => void;
  onRemove: (validatorId: string) => void;
}

const RemoveValidators = ({
  validatorId,
  validatorName,
  isOpen,
  onClose,
  onRemove,
}: RemoveValidatorsProps) => {
  const handleRemove = async () => {
    if (!validatorId) return;
    await onRemove(validatorId);
  };

  return (
    <Modal
      title="Remove Validator"
      open={isOpen}
      onCancel={onClose}
      footer={null}
    >
      <div className="p-4">
        <p className="mb-4 text-sm text-gray-700 dark:text-gray-300">
          Are you sure you want to remove the validator{" "}
          {validatorName && (
            <span className="font-semibold">"{validatorName}" </span>
          )}
          ?
        </p>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            onClick={handleRemove}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md shadow-sm hover:bg-red-700"
          >
            Remove
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default RemoveValidators;
