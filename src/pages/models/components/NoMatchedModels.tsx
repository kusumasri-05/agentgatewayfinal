import { FaSearch } from "react-icons/fa";

const NoMatchedModels = () => {
  return (
    <div className="text-center py-5 empty-state">
      <div className="empty-icon mb-3 flex justify-center items-center">
        <FaSearch />
      </div>
      <h5>No models found</h5>
      <p className="text-muted">No models match your current filters.</p>
    </div>
  );
};

export default NoMatchedModels;
