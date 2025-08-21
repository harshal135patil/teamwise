// hooks/useTableManager.ts

import useBasicTableFilterHelper from "./useBasicTableFilterHelper"

export const useTableManager = (initialParams = {}) => {
  const {
    pageNumber,
    pageSize,
    goToPage,
    handleSetPageSize,
    searchTerm,
    toggleSortType,
    handleSetSortBy,
    params,
    handleSetSearch,
    searchPlaceholder,
  } = useBasicTableFilterHelper(initialParams)

  return {
    pagination: {
      page: pageNumber,
      size: pageSize,
      total: 0, // To be set by parent
      onPageChange: goToPage,
      onSizeChange: handleSetPageSize,
    },
    search: {
      term: searchTerm,
      placeholder:searchPlaceholder,
      onSearch: handleSetSearch,
    },
    sort: {
      onSort: handleSetSortBy,
      toggleSort: toggleSortType,
    },
    params, // raw params if needed
  }
}