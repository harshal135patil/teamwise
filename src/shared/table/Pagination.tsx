import { FC } from 'react'
import { Pagination, PaginationItem, PaginationLink } from 'reactstrap'
import { CommonPaginationProps } from '../../types'
import SvgIcon from '../icons/SvgIcon'

const CommonPagination: FC<CommonPaginationProps> = ({ currentPage, itemsPerPage, totalItems, goToPage }) => {
  // Always show at least 1 page, even with 0 items
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage))

  // Ensure currentPage is within valid bounds (1 to totalPages)
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)

  const maxPagesToShow = 3
  const halfMaxPages = Math.floor(maxPagesToShow / 2)

  // Calculate visible page range
  let startPage = Math.max(1, safeCurrentPage - halfMaxPages)
  let endPage = Math.min(totalPages, safeCurrentPage + halfMaxPages)

  // Adjust if we're near the start or end
  if (totalPages > maxPagesToShow) {
    if (safeCurrentPage <= halfMaxPages) {
      endPage = maxPagesToShow
    } else if (safeCurrentPage + halfMaxPages >= totalPages) {
      startPage = totalPages - maxPagesToShow + 1
    }
  }

  // Don't show ellipsis if there's only one hidden page
  const showLeadingEllipsis = startPage > 2
  const showTrailingEllipsis = endPage < totalPages - 1

  return (
    <div className="table-pagination">
      <Pagination className="pagination pagination-secondary pagin-border-secondary-color" aria-label="Pagination">
        {/* First Page Button */}
        <PaginationItem disabled={safeCurrentPage === 1}>
          <PaginationLink
            onClick={(e) => {
              e.preventDefault()
              goToPage(1)
            }}
            first
          >
            <SvgIcon iconId="double-arrow-left" className="pagination-btn" />
          </PaginationLink>
        </PaginationItem>

        {/* Previous Button */}
        <PaginationItem disabled={safeCurrentPage === 1}>
          <PaginationLink
            onClick={(e) => {
              e.preventDefault()
              goToPage(safeCurrentPage - 1)
            }}
            previous
          >
            <SvgIcon iconId="previews" className="pagination-btn" />
          </PaginationLink>
        </PaginationItem>

        {/* Always show at least page 1, even with no data */}
        <PaginationItem active={safeCurrentPage === 1}>
          <PaginationLink
            onClick={(e) => {
              e.preventDefault()
              goToPage(1)
            }}
          >
            1
          </PaginationLink>
        </PaginationItem>

        {/* Show additional pages only if we have items */}
        {totalItems > 0 && (
          <>
            {/* Leading Ellipsis */}
            {showLeadingEllipsis && (
              <PaginationItem disabled>
                <PaginationLink>...</PaginationLink>
              </PaginationItem>
            )}

            {/* Middle Pages (2 through endPage) */}
            {Array.from(
              { length: Math.max(0, endPage - Math.max(2, startPage)) },
              (_, index) => Math.max(2, startPage) + index,
            ).map((page) => (
              <PaginationItem key={page} active={page === safeCurrentPage}>
                <PaginationLink
                  onClick={(e) => {
                    e.preventDefault()
                    goToPage(page)
                  }}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}

            {/* Trailing Ellipsis */}
            {showTrailingEllipsis && (
              <PaginationItem disabled>
                <PaginationLink>...</PaginationLink>
              </PaginationItem>
            )}

            {/* Last Page (if different from page 1) */}
            {totalPages > 1 && (
              <PaginationItem active={safeCurrentPage === totalPages}>
                <PaginationLink
                  onClick={(e) => {
                    e.preventDefault()
                    goToPage(totalPages)
                  }}
                >
                  {totalPages}
                </PaginationLink>
              </PaginationItem>
            )}
          </>
        )}

        {/* Next Button */}
        <PaginationItem disabled={safeCurrentPage === totalPages}>
          <PaginationLink
            onClick={(e) => {
              e.preventDefault()
              goToPage(safeCurrentPage + 1)
            }}
            next
          >
            <SvgIcon iconId="next" className="pagination-btn" />
          </PaginationLink>
        </PaginationItem>

        {/* Last Page Button */}
        <PaginationItem disabled={safeCurrentPage === totalPages}>
          <PaginationLink
            onClick={(e) => {
              e.preventDefault()
              goToPage(totalPages)
            }}
            last
          >
            <SvgIcon iconId="double-arrow-right" className="pagination-btn" />
          </PaginationLink>
        </PaginationItem>
      </Pagination>
    </div>
  )
}

export default CommonPagination
