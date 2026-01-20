// components/common/Pagination.jsx
import React, { useMemo } from "react";
import { TbChevronRight, TbChevronLeft, TbChevronsLeft, TbChevronsRight } from "../icons/Icons.jsx";

const Pagination = ({ page, pageSize, totalItems, onPageChange }) => {
    const totalPages = Math.max(1, Math.ceil((totalItems || 0) / pageSize));

    const { startItem, endItem } = useMemo(() => {
        const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
        const end = Math.min(totalItems, page * pageSize || 0);
        return { startItem: start, endItem: end };
    }, [page, pageSize, totalItems]);

    const handlePageClick = (n) => {
        if (!totalItems) {
            onPageChange?.(1);
            return;
        }
        const total = Math.max(1, Math.ceil((totalItems || 0) / pageSize));
        const target = Math.max(1, Math.min(total, n));
        onPageChange?.(target);
    };

    const handleFirst = () => handlePageClick(1);
    const handleLast = () => handlePageClick(totalPages);
    const handlePrev = () => handlePageClick(page - 1);
    const handleNext = () => handlePageClick(page + 1);

    const isFirstPage = page <= 1;
    const isLastPage = page >= totalPages;

    // sliding window of max 5 pages
    let windowStart = 1;
    let windowEnd = totalPages;

    if (totalPages > 5) {
        if (page <= 3) {
            windowStart = 1;
            windowEnd = 5;
        } else if (page >= totalPages - 2) {
            windowEnd = totalPages;
            windowStart = totalPages - 4;
        } else {
            windowStart = page - 2;
            windowEnd = page + 2;
        }
    }

    const pageNumbers = [];
    for (let i = windowStart; i <= windowEnd; i += 1) {
        pageNumbers.push(i);
    }

    const getPageButtonClass = (n, extra = "") =>
        page === n
            ? `
        relative z-10 inline-flex items-center
        px-4 py-2 text-sm font-semibold border-r
        bg-[var(--brand-button-primary-bg)] text-white
        focus:z-20 focus-visible:outline-2
        focus-visible:outline-offset-2
        ${extra}
      `
            : `
        relative inline-flex items-center
        px-4 py-2 text-sm font-semibold border-r
        text-gray-900 inset-ring inset-ring-gray-300
        hover:bg-[var(--brand-button-bg-hover-one)]
        hover:text-[var(--brand-button-text-hover-one)]
        focus:z-20 focus:outline-offset-0
        ${extra}
      `;

    return (
        <div className="flex items-center justify-between px-4 py-3 sm:px-6">
            {/* Mobile: Previous / Next */}
            <div className="flex flex-1 justify-between sm:hidden">
                <button
                    type="button"
                    onClick={handlePrev}
                    disabled={isFirstPage}
                    className="relative inline-flex items-center rounded-md border border-gray-300
            bg-white px-4 py-2 text-sm font-medium text-gray-700
            hover:bg-[var(--brand-button-bg-hover-one)]
            hover:text-[var(--brand-button-text-hover-one)]
            disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Previous
                </button>
                <button
                    type="button"
                    onClick={handleNext}
                    disabled={isLastPage}
                    className="relative ml-3 inline-flex items-center rounded-md border border-gray-300
            bg-white px-4 py-2 text-sm font-medium text-gray-700
            hover:bg-[var(--brand-button-bg-hover-one)]
            hover:text-[var(--brand-button-text-hover-one)]
            disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Next
                </button>
            </div>

            {/* Desktop */}
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm text-gray-700">
                        Showing <span className="font-medium">{startItem}</span> to{" "}
                        <span className="font-medium">{endItem}</span> of{" "}
                        <span className="font-medium">{totalItems}</span> results
                    </p>
                </div>
                <div>
                    <nav
                        aria-label="Pagination"
                        className="isolate inline-flex -space-x-px rounded-md shadow-xs border"
                    >
                        {/* First */}
                        <button
                            type="button"
                            onClick={handleFirst}
                            disabled={isFirstPage}
                            className="relative inline-flex items-center rounded-l-md px-2 py-2
                text-gray-400 inset-ring inset-ring-gray-300 border-r
                hover:bg-[var(--brand-button-bg-hover-one)]
                hover:text-[var(--brand-button-text-hover-one)]
                focus:z-20 focus:outline-offset-0
                disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span className="sr-only">First</span>
                            <TbChevronsLeft aria-hidden="true" className="size-5" />
                        </button>

                        {/* Prev */}
                        <button
                            type="button"
                            onClick={handlePrev}
                            disabled={isFirstPage}
                            className="relative inline-flex items-center px-2 py-2
                text-gray-400 inset-ring inset-ring-gray-300 border-r
                hover:bg-[var(--brand-button-bg-hover-one)]
                hover:text-[var(--brand-button-text-hover-one)]
                focus:z-20 focus:outline-offset-0
                disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span className="sr-only">Previous</span>
                            <TbChevronLeft aria-hidden="true" className="size-5" />
                        </button>

                        {/* Page numbers */}
                        {pageNumbers.map((n) => (
                            <button
                                key={n}
                                type="button"
                                onClick={() => handlePageClick(n)}
                                aria-current={page === n ? "page" : undefined}
                                className={getPageButtonClass(n)}
                            >
                                {n}
                            </button>
                        ))}

                        {/* Next */}
                        <button
                            type="button"
                            onClick={handleNext}
                            disabled={isLastPage}
                            className="relative inline-flex items-center px-2 py-2
                text-gray-400 inset-ring inset-ring-gray-300 border-r
                hover:bg-[var(--brand-button-bg-hover-one)]
                hover:text-[var(--brand-button-text-hover-one)]
                focus:z-20 focus:outline-offset-0
                disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span className="sr-only">Next</span>
                            <TbChevronRight aria-hidden="true" className="size-5" />
                        </button>

                        {/* Last */}
                        <button
                            type="button"
                            onClick={handleLast}
                            disabled={isLastPage}
                            className="relative inline-flex items-center rounded-r-md px-2 py-2
                text-gray-400 inset-ring inset-ring-gray-300
                hover:bg-[var(--brand-button-bg-hover-one)]
                hover:text-[var(--brand-button-text-hover-one)]
                focus:z-20 focus:outline-offset-0
                disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span className="sr-only">Last</span>
                            <TbChevronsRight aria-hidden="true" className="size-5" />
                        </button>
                    </nav>
                </div>
            </div>
        </div>
    );
};

export default Pagination;
