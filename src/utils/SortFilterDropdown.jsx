


// import React, { useEffect, useRef, useState } from "react";
// import { TbChevronDown, TbCheck } from "../icons/Icons.jsx";

// const SortFilterDropdown = ({
//     sortState,
//     onSortChange,
//     nameSortLabel = "By name",
//     nameSortMode = "name",
//     createdAtSortMode = "createdAt",
//     filterTitle = "Filter",
//     allLabel = "All items",
//     filterGroupLabel = "Items",
//     filters = [],
//     selectedFilters,
//     onSelectedFiltersChange,

//     extraFilterGroupLabel,
//     extraAllLabel = "All",
//     extraFilters = [],
//     extraSelectedFilters = [],
//     onExtraSelectedFiltersChange,
// }) => {
//     const [isSortOpen, setIsSortOpen] = useState(false);
//     const [isFilterOpen, setIsFilterOpen] = useState(false);
//     const sortDropdownRef = useRef(null);
//     const filterDropdownRef = useRef(null);

//     useEffect(() => {
//         const handler = (e) => {
//             if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target)) {
//                 setIsSortOpen(false);
//             }
//             if (filterDropdownRef.current && !filterDropdownRef.current.contains(e.target)) {
//                 setIsFilterOpen(false);
//             }
//         };
//         document.addEventListener("mousedown", handler);
//         return () => document.removeEventListener("mousedown", handler);
//     }, []);

//     const isSortActive = (mode, dir) =>
//         sortState.mode === mode && sortState.direction === dir;


//     // Dropdown item styles
//     const baseBtn =
//         "flex items-center w-full text-left px-3 py-1.5 my-0.5  hover:bg-[var(--brand-button-bg-hover-one)] transition-colors duration-150";


//     // Active item: solid brand background + white text/icon
//     const activeCls =
//         "font-medium text-white bg-[var(--brand-button-primary-bg)] hover:bg-[var(--brand-button-bg-hover-two)]";

//     // Top trigger buttons (Sort / Filter)
//     const triggerBase =
//         "inline-flex items-center px-3 text-sm font-medium transition-all duration-200 ";

//     const toggleFilter = (value) => {
//         onSelectedFiltersChange((prev) =>
//             prev.includes(value)
//                 ? prev.filter((v) => v !== value)
//                 : [...prev, value]
//         );
//     };

//     const toggleExtraFilter = (value) => {
//         if (!onExtraSelectedFiltersChange) return;
//         onExtraSelectedFiltersChange((prev) =>
//             prev.includes(value)
//                 ? prev.filter((v) => v !== value)
//                 : [...prev, value]
//         );
//     };

//     const extraAllSelected = extraSelectedFilters.length === 0;
//     const showExtraGroup =
//         Array.isArray(extraFilters) &&
//         extraFilters.length > 0 &&
//         typeof onExtraSelectedFiltersChange === "function";


//     const allSelected = selectedFilters.length === 0;

//     return (
//         <div className="flex justify-end">
//             {/* Sort Dropdown */}
//             <div className="relative" ref={sortDropdownRef}>
//                 <button
//                     type="button"
//                     aria-haspopup="menu"
//                     aria-expanded={isSortOpen}
//                     onClick={() => setIsSortOpen((o) => !o)}
//                     className={`${triggerBase} ${isSortOpen
//                         ? "text-[var(--brand-button-primary-bg)]"
//                         : "text-gray-700 hover:text-[var(--brand-button-primary-bg)]"
//                         }`}
//                 >
//                     Sort
//                     <TbChevronDown
//                         size={16}
//                         className={`ml-2 transition-transform duration-300 ${isSortOpen ? "rotate-180" : ""
//                             }`}
//                     />
//                 </button>

//                 <div
//                     role="menu"
//                     aria-hidden={!isSortOpen}
//                     className={`absolute right-0 mt-1 w-64 bg-white border border-gray-200 rounded-md shadow-lg z-20 origin-top-right transition-all duration-200 ${isSortOpen
//                         ? "opacity-100 scale-100 translate-y-0"
//                         : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
//                         }`}
//                 >
//                     <div className="py-1 text-sm">
//                         <button
//                             role="menuitem"
//                             className={`${baseBtn} ${sortState.mode === "none" ? activeCls : ""
//                                 }`}
//                             onClick={() => {
//                                 onSortChange({ mode: "none", direction: "asc" });
//                             }}
//                         >
//                             {sortState.mode === "none" ? (
//                                 <TbCheck size={16} className="mr-2" />
//                             ) : (
//                                 <span className="w-4 mr-2" />
//                             )}
//                             None (original)
//                         </button>

//                         <div className="border-t my-1" />
//                         <div className="px-4 py-1 text-xs text-gray-500 uppercase">
//                             {nameSortLabel}
//                         </div>

//                         <button
//                             role="menuitem"
//                             className={`${baseBtn} ${isSortActive(nameSortMode, "asc") ? activeCls : ""
//                                 }`}
//                             onClick={() => {
//                                 onSortChange({ mode: nameSortMode, direction: "asc" });
//                             }}
//                         >
//                             {isSortActive(nameSortMode, "asc") ? (
//                                 <TbCheck size={16} className="mr-2" />
//                             ) : (
//                                 <span className="w-4 mr-2" />
//                             )}
//                             A→Z
//                         </button>

//                         <button
//                             role="menuitem"
//                             className={`${baseBtn} ${isSortActive(nameSortMode, "desc") ? activeCls : ""
//                                 }`}
//                             onClick={() => {
//                                 onSortChange({ mode: nameSortMode, direction: "desc" });
//                             }}
//                         >
//                             {isSortActive(nameSortMode, "desc") ? (
//                                 <TbCheck size={16} className="mr-2" />
//                             ) : (
//                                 <span className="w-4 mr-2" />
//                             )}
//                             Z→A
//                         </button>

//                         <div className="border-t my-1" />
//                         <div className="px-4 py-1 text-xs text-gray-500 uppercase">
//                             By Created at
//                         </div>

//                         <button
//                             role="menuitem"
//                             className={`${baseBtn} ${isSortActive(createdAtSortMode, "desc") ? activeCls : ""
//                                 }`}
//                             onClick={() => {
//                                 onSortChange({
//                                     mode: createdAtSortMode,
//                                     direction: "desc",
//                                 });
//                             }}
//                         >
//                             {isSortActive(createdAtSortMode, "desc") ? (
//                                 <TbCheck size={16} className="mr-2" />
//                             ) : (
//                                 <span className="w-4 mr-2" />
//                             )}
//                             Newest → Oldest
//                         </button>

//                         <button
//                             role="menuitem"
//                             className={`${baseBtn} ${isSortActive(createdAtSortMode, "asc") ? activeCls : ""
//                                 }`}
//                             onClick={() => {
//                                 onSortChange({ mode: createdAtSortMode, direction: "asc" });
//                             }}
//                         >
//                             {isSortActive(createdAtSortMode, "asc") ? (
//                                 <TbCheck size={16} className="mr-2" />
//                             ) : (
//                                 <span className="w-4 mr-2" />
//                             )}
//                             Oldest → Newest
//                         </button>
//                     </div>
//                 </div>
//             </div>

//             {/* Filter Dropdown */}
//             <div className="relative" ref={filterDropdownRef}>
//                 <button
//                     type="button"
//                     aria-haspopup="menu"
//                     aria-expanded={isFilterOpen}
//                     onClick={() => setIsFilterOpen((o) => !o)}
//                     className={`${triggerBase} ${isFilterOpen
//                         ? "text-[var(--brand-button-primary-bg)]"
//                         : "text-gray-700 hover:text-[var(--brand-button-primary-bg)]"
//                         }`}
//                 >
//                     {filterTitle}
//                     <TbChevronDown
//                         size={16}
//                         className={`ml-2 transition-transform duration-300 ${isFilterOpen ? "rotate-180" : ""
//                             }`}
//                     />
//                 </button>

//                 <div
//                     role="menu"
//                     aria-hidden={!isFilterOpen}
//                     className={`absolute right-0 mt-1 w-64 bg-white border border-gray-200 rounded-md shadow-lg z-20 origin-top-right transition-all duration-200 ${isFilterOpen
//                         ? "opacity-100 scale-100 translate-y-0"
//                         : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
//                         }`}
//                 >
//                     <div className="py-1 text-sm">
//                         <button
//                             type="button"
//                             className={`${baseBtn} ${allSelected ? activeCls : ""}`}
//                             onClick={() => {
//                                 onSelectedFiltersChange([]);
//                                 setIsFilterOpen(false);
//                             }}
//                         >
//                             {allSelected ? (
//                                 <TbCheck size={16} className="mr-2" />
//                             ) : (
//                                 <span className="w-4 mr-2" />
//                             )}
//                             {allLabel}
//                         </button>

//                         {/* ✅ Extra filter group (Dataset type) */}
//                         {showExtraGroup ? (
//                             <>
//                                 <div className="px-4 py-1 text-xs text-gray-500 uppercase">
//                                     {extraFilterGroupLabel}
//                                 </div>

//                                 <button
//                                     type="button"
//                                     className={`${baseBtn} ${extraAllSelected ? activeCls : ""}`}
//                                     onClick={() => onExtraSelectedFiltersChange([])}
//                                 >
//                                     {extraAllSelected ? (
//                                         <TbCheck size={16} className="mr-2" />
//                                     ) : (
//                                         <span className="w-4 mr-2" />
//                                     )}
//                                     {extraAllLabel}
//                                 </button>

//                                 {extraFilters.map((f) => {
//                                     const active = extraSelectedFilters.includes(f.value);
//                                     return (
//                                         <button
//                                             key={f.value}
//                                             type="button"
//                                             className={`${baseBtn} ${active ? activeCls : ""}`}
//                                             onClick={() => toggleExtraFilter(f.value)}
//                                         >
//                                             {active ? (
//                                                 <TbCheck size={16} className="mr-2" />
//                                             ) : (
//                                                 <span className="w-4 mr-2" />
//                                             )}
//                                             {f.label}
//                                         </button>
//                                     );
//                                 })}

//                                 <div className="border-t my-1" />
//                             </>
//                         ) : null}


//                         <div className="border-t my-1" />
//                         <div className="px-4 py-1 text-xs text-gray-500 uppercase">
//                             {filterGroupLabel}
//                         </div>

//                         {filters.map((f) => {
//                             const active = selectedFilters.includes(f.value);
//                             return (
//                                 <button
//                                     key={f.value}
//                                     type="button"
//                                     className={`${baseBtn} ${active ? activeCls : ""}`}
//                                     onClick={() => toggleFilter(f.value)}
//                                 >
//                                     {active ? (
//                                         <TbCheck size={16} className="mr-2" />
//                                     ) : (
//                                         <span className="w-4 mr-2" />
//                                     )}
//                                     {f.label}
//                                 </button>
//                             );
//                         })}
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default SortFilterDropdown;


// SortFilterDropdown.jsx
import React, { useEffect, useRef, useState } from "react";
import { TbChevronDown, TbCheck, TbSearch } from "../icons/Icons.jsx";

const SortFilterDropdown = ({
    sortState,
    onSortChange,
    nameSortLabel = "By name",
    nameSortMode = "name",
    createdAtSortMode = "createdAt",
    filterTitle = "Filter",
    allLabel = "All items",
    filterGroupLabel = "Items",
    filters = [],
    selectedFilters,
    onSelectedFiltersChange,

    // ✅ NEW (optional)
    showSearch = false,
    searchValue = "",
    onSearchChange,
    searchPlaceholder = "Search...",
}) => {
    const [isSortOpen, setIsSortOpen] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const sortDropdownRef = useRef(null);
    const filterDropdownRef = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target)) {
                setIsSortOpen(false);
            }
            if (filterDropdownRef.current && !filterDropdownRef.current.contains(e.target)) {
                setIsFilterOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const isSortActive = (mode, dir) =>
        sortState.mode === mode && sortState.direction === dir;

    const baseBtn =
        "flex items-center w-full text-left px-3 py-1.5 my-0.5  hover:bg-[var(--brand-button-bg-hover-one)] transition-colors duration-150";

    const activeCls =
        "font-medium text-white bg-[var(--brand-button-primary-bg)] hover:bg-[var(--brand-button-bg-hover-two)]";

    const triggerBase =
        "inline-flex items-center px-3 text-sm font-medium transition-all duration-200 ";

    const toggleFilter = (value) => {
        onSelectedFiltersChange((prev) =>
            prev.includes(value)
                ? prev.filter((v) => v !== value)
                : [...prev, value]
        );
    };

    const allSelected = selectedFilters.length === 0;

    return (
        // ✅ changed: justify-between so search can sit left and buttons right
        <div className="flex items-center justify-between gap-3">
            {/* ✅ Search (optional) */}
            {showSearch ? (
                <div className="w-[20%]">
                    <div className="relative">
                        <TbSearch
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            size={16}
                        />
                        <input
                            type="text"
                            value={searchValue}
                            onChange={(e) => onSearchChange?.(e.target.value)}
                            placeholder={searchPlaceholder}
                            className="
          w-full pl-9 pr-3 py-2 text-sm
          bg-white border border-gray-300 rounded-md
          outline-none
          focus:ring-2 focus:ring-blue-100 focus:border-blue-400
        "
                        />
                    </div>
                </div>
            ) : (
                <div />
            )}


            {/* Sort + Filter buttons */}
            <div className="flex justify-end">
                {/* Sort Dropdown */}
                <div className="relative" ref={sortDropdownRef}>
                    <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={isSortOpen}
                        onClick={() => setIsSortOpen((o) => !o)}
                        className={`${triggerBase} ${isSortOpen
                            ? "text-[var(--brand-button-primary-bg)]"
                            : "text-gray-700 hover:text-[var(--brand-button-primary-bg)]"
                            }`}
                    >
                        Sort
                        <TbChevronDown
                            size={16}
                            className={`ml-2 transition-transform duration-300 ${isSortOpen ? "rotate-180" : ""
                                }`}
                        />
                    </button>

                    <div
                        role="menu"
                        aria-hidden={!isSortOpen}
                        className={`absolute right-0 mt-1 w-64 bg-white border border-gray-200 rounded-md shadow-lg z-20 origin-top-right transition-all duration-200 ${isSortOpen
                            ? "opacity-100 scale-100 translate-y-0"
                            : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                            }`}
                    >
                        <div className="py-1 text-sm">
                            <button
                                role="menuitem"
                                className={`${baseBtn} ${sortState.mode === "none" ? activeCls : ""
                                    }`}
                                onClick={() => {
                                    onSortChange({ mode: "none", direction: "asc" });
                                }}
                            >
                                {sortState.mode === "none" ? (
                                    <TbCheck size={16} className="mr-2" />
                                ) : (
                                    <span className="w-4 mr-2" />
                                )}
                                None (original)
                            </button>

                            <div className="border-t my-1" />
                            <div className="px-4 py-1 text-xs text-gray-500 uppercase">
                                {nameSortLabel}
                            </div>

                            <button
                                role="menuitem"
                                className={`${baseBtn} ${isSortActive(nameSortMode, "asc") ? activeCls : ""
                                    }`}
                                onClick={() => {
                                    onSortChange({ mode: nameSortMode, direction: "asc" });
                                }}
                            >
                                {isSortActive(nameSortMode, "asc") ? (
                                    <TbCheck size={16} className="mr-2" />
                                ) : (
                                    <span className="w-4 mr-2" />
                                )}
                                A→Z
                            </button>

                            <button
                                role="menuitem"
                                className={`${baseBtn} ${isSortActive(nameSortMode, "desc") ? activeCls : ""
                                    }`}
                                onClick={() => {
                                    onSortChange({ mode: nameSortMode, direction: "desc" });
                                }}
                            >
                                {isSortActive(nameSortMode, "desc") ? (
                                    <TbCheck size={16} className="mr-2" />
                                ) : (
                                    <span className="w-4 mr-2" />
                                )}
                                Z→A
                            </button>

                            <div className="border-t my-1" />
                            <div className="px-4 py-1 text-xs text-gray-500 uppercase">
                                By Created at
                            </div>

                            <button
                                role="menuitem"
                                className={`${baseBtn} ${isSortActive(createdAtSortMode, "desc") ? activeCls : ""
                                    }`}
                                onClick={() => {
                                    onSortChange({
                                        mode: createdAtSortMode,
                                        direction: "desc",
                                    });
                                }}
                            >
                                {isSortActive(createdAtSortMode, "desc") ? (
                                    <TbCheck size={16} className="mr-2" />
                                ) : (
                                    <span className="w-4 mr-2" />
                                )}
                                Newest → Oldest
                            </button>

                            <button
                                role="menuitem"
                                className={`${baseBtn} ${isSortActive(createdAtSortMode, "asc") ? activeCls : ""
                                    }`}
                                onClick={() => {
                                    onSortChange({ mode: createdAtSortMode, direction: "asc" });
                                }}
                            >
                                {isSortActive(createdAtSortMode, "asc") ? (
                                    <TbCheck size={16} className="mr-2" />
                                ) : (
                                    <span className="w-4 mr-2" />
                                )}
                                Oldest → Newest
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filter Dropdown */}
                <div className="relative" ref={filterDropdownRef}>
                    <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={isFilterOpen}
                        onClick={() => setIsFilterOpen((o) => !o)}
                        className={`${triggerBase} ${isFilterOpen
                            ? "text-[var(--brand-button-primary-bg)]"
                            : "text-gray-700 hover:text-[var(--brand-button-primary-bg)]"
                            }`}
                    >
                        {filterTitle}
                        <TbChevronDown
                            size={16}
                            className={`ml-2 transition-transform duration-300 ${isFilterOpen ? "rotate-180" : ""
                                }`}
                        />
                    </button>

                    <div
                        role="menu"
                        aria-hidden={!isFilterOpen}
                        className={`absolute right-0 mt-1 w-64 bg-white border border-gray-200 rounded-md shadow-lg z-20 origin-top-right transition-all duration-200 ${isFilterOpen
                            ? "opacity-100 scale-100 translate-y-0"
                            : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                            }`}
                    >
                        <div className="py-1 text-sm">
                            <button
                                type="button"
                                className={`${baseBtn} ${allSelected ? activeCls : ""}`}
                                onClick={() => {
                                    onSelectedFiltersChange([]);
                                    setIsFilterOpen(false);
                                }}
                            >
                                {allSelected ? (
                                    <TbCheck size={16} className="mr-2" />
                                ) : (
                                    <span className="w-4 mr-2" />
                                )}
                                {allLabel}
                            </button>

                            <div className="border-t my-1" />
                            <div className="px-4 py-1 text-xs text-gray-500 uppercase">
                                {filterGroupLabel}
                            </div>

                            {filters.map((f) => {
                                const active = selectedFilters.includes(f.value);
                                return (
                                    <button
                                        key={f.value}
                                        type="button"
                                        className={`${baseBtn} ${active ? activeCls : ""}`}
                                        onClick={() => toggleFilter(f.value)}
                                    >
                                        {active ? (
                                            <TbCheck size={16} className="mr-2" />
                                        ) : (
                                            <span className="w-4 mr-2" />
                                        )}
                                        {f.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SortFilterDropdown;
