import React, { useState } from 'react';
import Button from './ui/Button';
import { Search, Filter, RefreshCw } from 'lucide-react';

interface FilterBarProps {
  onSearch: (term: string) => void;
  onRefresh: () => void;
  placeholder?: string;
  filters?: {
    name: string;
    options: string[];
    value: string;
    onChange: (value: string) => void;
  }[];
}

const FilterBar: React.FC<FilterBarProps> = ({ 
  onSearch, 
  onRefresh, 
  placeholder = 'Search...',
  filters = []
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchTerm);
  };

  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  return (
    <div className="mb-6">
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <form onSubmit={handleSearch} className="w-full sm:w-auto sm:flex-1">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder={placeholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 sm:text-sm transition"
            />
          </div>
        </form>
        
        <div className="flex gap-2 w-full sm:w-auto justify-end">
          {filters.length > 0 && (
            <Button
              variant="outline"
              icon={<Filter className="h-4 w-4" />}
              onClick={toggleFilters}
              className="whitespace-nowrap"
            >
              Filters
            </Button>
          )}
          <Button
            variant="outline"
            icon={<RefreshCw className="h-4 w-4" />}
            onClick={onRefresh}
            className="whitespace-nowrap"
          >
            Refresh
          </Button>
        </div>
      </div>
      
      {showFilters && filters.length > 0 && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filters.map((filter) => (
            <div key={filter.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {filter.name}
              </label>
              <select
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
                className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 sm:text-sm rounded-md"
              >
                <option value="">All</option>
                {filter.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FilterBar;