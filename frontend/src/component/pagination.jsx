import React from "react";

const buildPageItems = (currentPage, totalPages) => {
    if (totalPages <= 8) {
        return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    if (currentPage <= 3) {
        return [1, 2, 3, "end-ellipsis", totalPages];
    }

    if (currentPage === 4) {
        return [1, 2, 3, 4, 5, "end-ellipsis", totalPages];
    }

    if (currentPage >= totalPages - 3) {
        return [1, "start-ellipsis", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }

    return [1, "start-ellipsis", currentPage - 1, currentPage, currentPage + 1, "end-ellipsis", totalPages];
};

const pageButtonClass = (active) =>
    active
        ? "grid h-11 min-w-11 place-items-center rounded-lg bg-[#b9f593] px-4 text-sm font-black text-[#111111]"
        : "grid h-11 min-w-11 place-items-center rounded-lg border border-white/10 bg-[#202020] px-4 text-sm font-black text-neutral-300 transition hover:border-[#b9f593]/60 hover:text-[#b9f593]";

const Pagination = ({ page, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    const pageItems = buildPageItems(page, totalPages);

    return (
        <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
            <button
                type="button"
                className="btn-muted disabled:cursor-not-allowed disabled:opacity-40"
                disabled={page === 1}
                onClick={() => onPageChange(Math.max(1, page - 1))}
            >
                Previous Page
            </button>

            {pageItems.map((item) => {
                if (typeof item === "string") {
                    return (
                        <span
                            key={item}
                            className="grid h-11 min-w-11 place-items-center rounded-lg border border-white/10 bg-[#202020] px-4 text-sm font-black text-neutral-500"
                            aria-hidden="true"
                        >
                            ...
                        </span>
                    );
                }

                return (
                    <button
                        key={item}
                        type="button"
                        className={pageButtonClass(item === page)}
                        onClick={() => onPageChange(item)}
                        aria-current={item === page ? "page" : undefined}
                    >
                        {item}
                    </button>
                );
            })}

            <button
                type="button"
                className="btn-muted disabled:cursor-not-allowed disabled:opacity-40"
                disabled={page === totalPages}
                onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            >
                Next Page
            </button>
        </nav>
    );
};

export default Pagination;
