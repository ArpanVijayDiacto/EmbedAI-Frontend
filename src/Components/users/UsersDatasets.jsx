


import React, { useEffect, useMemo, useState } from 'react';

/* ───────────────  Icons/Images  ─────────────── */
import SnowflakeIcon from '../../assets/snowflake.png';
import MySQLIcon from '../../assets/mysqllogo3.png';
import MssqlIcon from '../../assets/MsSql.png';
import ExcelIcon from '../../assets/excel.png';
import DatabaseIcon from '../../assets/database-icon.jpg';

import { IconSearch, IconSend, IconTable } from '@tabler/icons-react';

/* ───────────── Third-party hooks & utils ───── */
import { useDebounce } from 'use-debounce';
import axios from 'axios';
import { useSnackbar } from 'notistack';

/* ───────────────  Routing & forms ──────────── */
import { useNavigate, useOutletContext } from 'react-router-dom';
import Select from 'react-select';

/* ─────────────── Project modules ───────────── */
import { useTheme } from '../../ThemeContext.jsx';
import { baseURL } from '../../constants';

/* =========================================================
   UsersDatasets (role === 2)
   - Fetch assets (incl. combined) from /getAssetsById
   - Normalise into a unified card model
   - Search + platform filter + pagination
   - Show combined-badge styling
   - Interact button (only action)
   ========================================================= */
const UsersDatasets = () => {
  const { selectedColor } = useTheme();
  // outlet context exists in Dashboard layout; we don't use it but keep read to avoid errors if parent provides it
  try { useOutletContext(); } catch { /* noop if not inside an Outlet */ }
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  /* ─────────────── UI state ─────────────── */
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText] = useDebounce(searchText, 300);
  const [primaryActiveTab] = useState('Datasets');
  const [activeTab] = useState('datasets');

  /* main asset list after normalisation */
  const [databaseAssets, setDatabaseAssets] = useState([]);

  /* ─────────────── platform filter ─────────────── */
  const platformIcon = (p) => {
    switch (p) {
      case 'Snowflake': return SnowflakeIcon;
      case 'MySQL': return MySQLIcon;
      case 'MSSQL': return MssqlIcon;
      case 'Excel': return ExcelIcon;
      default: return DatabaseIcon;
    }
  };

  const withIcon = (value, text, iconSrc) => ({
    value,
    label: (
      <span className="inline-flex items-center gap-2">
        <img src={iconSrc} alt={text} className="w-4 h-4 object-contain" />
        <span>{text}</span>
      </span>
    ),
    _text: text,
  });

  const platformFilterOptions = [
    withIcon('ALL', 'All platforms', DatabaseIcon),
    withIcon('Snowflake', 'Snowflake', SnowflakeIcon),
    withIcon('MySQL', 'MySQL', MySQLIcon),
    withIcon('MSSQL', 'MSSQL', MssqlIcon),
    withIcon('Excel', 'Excel', ExcelIcon),
  ];

  const [platformFilter, setPlatformFilter] = useState(platformFilterOptions[0]);

  /* ─────────────── Helpers for normalisation ─────────────── */

  const normalizePlatform = (p) => {
    const s = String(p || '').trim().toLowerCase();
    if (s === 'snowflake') return 'Snowflake';
    if (s === 'mysql') return 'MySQL';
    if (s === 'mssql' || s === 'sqlserver' || s === 'ms-sql') return 'MSSQL';
    if (s === 'excel' || s === 'xlsx' || s === 'csv') return 'Excel';
    return 'Unknown';
  };

  const toArray = (v) =>
    Array.isArray(v)
      ? v
      : typeof v === 'string'
        ? (() => { try { return JSON.parse(v || '[]'); } catch { return []; } })()
        : v == null
          ? []
          : [v];

  /** Shape rows from backend into a single card model for the grid */
  const normalise = (rows) =>
    (rows || []).map((a) => {
      const isCombined = a.combined_asset_id != null;

      // prefer assets.id (UUID) for single; combined id for parents
      const backendId = a.id ?? a.asset_id ?? a.asset_uuid ?? a.dbId;
      const dbId = isCombined ? (a.combined_asset_id ?? backendId) : backendId;
      const memberIds = isCombined ? toArray(a.member_asset_ids) : [backendId];

      const platform = normalizePlatform(
        a.database_type ||
        a.platform ||
        (a.warehouse_name && 'snowflake') ||
        (a.host && 'mysql') ||
        (a.server_name && 'mssql') ||
        (a.s3_key && 'excel')
      );

      return {
        id: isCombined ? `combo_${dbId}` : String(dbId), // React key
        dbId,                                            // assets.id (single/combined)
        assetId: a.asset_uuid ?? backendId,              // canonical id used elsewhere if needed
        assetUuids: [a.asset_uuid ?? backendId],
        memberAssetIds: memberIds,
        combinedAssetId: isCombined ? dbId : null,
        isCombined,

        platform,
        icon: platformIcon(platform),

        assetType: a.asset_type,                         // 'single' | 'combined'
        name: a.name ?? a.table_name ?? a.s3_key ?? '',  // friendly name
        tableName: a.table_name ?? null,
        createdAt: a.created_at,

        // platform specifics (optional)
        warehouse: a.warehouse_name ?? null,
        database: a.database_name ?? null,
        schema: a.schema_name ?? null,
        tableDescription: a.table_description ?? null,
        account: a.account_id ?? null,
        username: a.username ?? null,
        host: a.host ?? a.server_name ?? null,
        s3_key: a.s3_key ?? null,
      };
    });

  /* ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
     Fetch assets for role 2
     ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ */
  useEffect(() => {
    fetchUserAssets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchUserAssets = async () => {
    try {
      // unified role-2 endpoint (returns arrays per platform; includes combined)
      const { data } = await axios.get(`${baseURL}/getAssetsById`);
      const {
        snowflakeAssets = [],
        mysqlAssets = [],
        mssqlAssets = [],
        excelAssets = [],
      } = data || {};

      const raw = [
        ...snowflakeAssets,
        ...mysqlAssets,
        ...mssqlAssets,
        ...excelAssets,
      ];

      const normalized = normalise(raw);
      setDatabaseAssets(normalized);
    } catch (err) {
      console.error('Error fetching user assets:', err);
      enqueueSnackbar('Failed to fetch user assets', { variant: 'error' });
    }
  };

  /* ─────────────── search + platform filter ─────────────── */
  const currentAssets = useMemo(() => {
    let list = databaseAssets;

    if (platformFilter?.value && platformFilter.value !== 'ALL') {
      list = list.filter((a) => a.platform === platformFilter.value);
    }

    const q = debouncedSearchText.trim().toLowerCase();
    if (q) {
      list = list.filter((asset) =>
        (asset.name || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [databaseAssets, platformFilter, debouncedSearchText]);

  /* ─────────────── pagination ─────────────── */
  const PAGE_SIZE = 15;
  const [page, setPage] = useState(1);

  const total = currentAssets.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [debouncedSearchText, platformFilter]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pagedAssets = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return currentAssets.slice(start, start + PAGE_SIZE);
  }, [currentAssets, page]);

  const showingFrom = total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const showingTo = Math.min(total, page * PAGE_SIZE);

  const goToPage = (p) => setPage(Math.min(Math.max(1, p), totalPages));
  const goPrev = () => goToPage(page - 1);
  const goNext = () => goToPage(page + 1);

  const pageButtons = useMemo(() => {
    const out = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) out.push(i);
      return out;
    }
    out.push(1);
    if (page > 3) out.push('…');
    const start = Math.max(2, page - 1);
    const stop = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= stop; i++) out.push(i);
    if (page < totalPages - 2) out.push('…');
    out.push(totalPages);
    return out;
  }, [page, totalPages]);

  /* ─────────────── handlers/formatters ─────────────── */
  const handleSearchChange = (e) => setSearchText(e.target.value);

  const handleToggleInteract = (asset) => {
    // keep full asset payload for /interact
    navigate('/dashboard/interact', { state: { asset } });
  };

  const removeExtensionAndTruncate = (filename) => {
    if (!filename) return '';
    const lastDotIndex = filename.lastIndexOf('.');
    let baseName = lastDotIndex > 0 ? filename.slice(0, lastDotIndex) : filename;
    const maxLength = 50;
    if (baseName.length > maxLength) return baseName.slice(0, maxLength) + '...';
    return baseName;
  };

  const truncateString = (str, max = 20) => {
    if (!str) return '';
    return str.length > max ? str.slice(0, max) + '...' : str;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  /* ─────────────────────────────── render ─────────────────────────────── */
  return (
    <>
      {/* ─────────────── Header (search + filter) ─────────────── */}
      {primaryActiveTab === 'Datasets' && (
        <div className="mt-3 flex justify-between items-center border-b border-gray-200">
          {/* Search */}
          <div className="flex items-center space-x-1 rounded-md text-sm transition border border-gray-200 bg-white shadow-sm mb-3">
            <div className="flex items-center space-x-1 pl-3 pr-2 py-2 text-gray-700">
              <IconSearch size={16} />
              <input
                type="text"
                value={searchText}
                onChange={handleSearchChange}
                placeholder="Search datasets..."
                className="text-sm focus:outline-none bg-transparent border-0 w-40"
              />
            </div>
            {searchText.length > 0 && (
              <button className={`px-3 py-2 text-gray-800 hover:text-${selectedColor}-600 border-l`}>
                <IconSend className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Platform filter */}
          <div className="w-56 mb-3">
            <Select
              options={platformFilterOptions}
              value={platformFilter}
              onChange={(opt) => setPlatformFilter(opt)}
              className="react-select-container"
              classNamePrefix="react-select"
              placeholder="Filter by platform…"
              isClearable={false}
            />
          </div>
        </div>
      )}

      {/* ─────────────── Grid ─────────────── */}
      {primaryActiveTab === 'Datasets' && activeTab === 'datasets' && (
        <>
          <div className="flex-1 overflow-y-auto py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 4xl:grid-cols-6 gap-5">
              {pagedAssets.map((asset) => (
                <div
                  key={asset.id}
                  className={`relative bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group
                    border ${asset.isCombined ? 'border-amber-300 ring-1 ring-amber-200' : 'border-gray-100'}`}
                >
                  {/* Header */}
                  <div className={`${asset.isCombined ? 'bg-amber-50' : 'bg-gray-50'} p-3 border-b flex items-center justify-between`}>
                    <div className="flex items-center space-x-3">
                      <div className="bg-white p-1.5 border border-gray-200 rounded-md flex items-center justify-center w-9 h-9 shadow-sm">
                        <img src={asset.icon} alt={asset.platform} className="w-6 h-6 object-contain" />
                      </div>
                      <div>
                        <h3 className="font-medium text-sm text-gray-800">{asset.platform}</h3>
                        <p className="text-xs text-gray-500">Database</p>
                      </div>
                    </div>

                    {/* Combined badge */}
                    {asset.isCombined && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-700 border border-amber-200"
                        title="This dataset is a combined asset"
                      >
                        Combined • {asset.memberAssetIds?.length ?? 0} Tables
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-4 flex-grow bg-white">
                    <div className="mb-4 w-11/12">
                      <h4 className={`font-bold bg-transparent text-${selectedColor}-500 mb-1 break-words whitespace-normal`}>
                        {removeExtensionAndTruncate(asset.name)}
                      </h4>
                      <div className="h-px w-16 bg-gray-200 mb-3"></div>
                    </div>

                    {asset.platform === 'Excel' ? (
                      <p className="text-sm text-gray-700 mb-2">
                        Date: <span className="text-gray-500 font-normal">{formatDate(asset.createdAt)}</span>
                      </p>
                    ) : (
                      <>
                        {asset.database && (
                          <p className="text-sm font-semibold text-gray-700 mb-2">
                            Database:{' '}
                            <span className="text-gray-500 font-normal">
                              {truncateString(asset.database)}
                            </span>
                          </p>
                        )}
                        {/* Show schema for Snowflake (optional) */}
                        {asset.platform === 'Snowflake' && asset.schema && (
                          <p className="text-sm font-semibold text-gray-700 mb-2">
                            Schema:{' '}
                            <span className="text-gray-500 font-normal">
                              {asset.schema}
                            </span>
                          </p>
                        )}
                        <p className="text-sm font-semibold text-gray-700 mb-2">
                          Date:{' '}
                          <span className="text-gray-500 font-normal">
                            {formatDate(asset.createdAt)}
                          </span>
                        </p>
                      </>
                    )}
                  </div>

                  {/* Footer (only Interact) */}
                  <div className="bg-gray-50 px-3 py-2.5 border-t mt-auto">
                    <div className="flex justify-end items-center">
                      <div className={`p-[2px] rounded-full bg-${selectedColor}-600`}>
                        <button
                          className="bg-white text-gray-800 flex items-center gap-1.5 px-6 py-1.5 text-md transition-all duration-200 font-medium rounded-full"
                          onClick={() => handleToggleInteract(asset)}
                        >
                          <span>Interact</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty state */}
            {pagedAssets.length === 0 && currentAssets.length === 0 && (
              <div className="flex flex-col items-center justify-center p-10 bg-gray-50 rounded-lg mt-4 border border-dashed border-gray-300">
                <div className="text-gray-400 mb-4">
                  <IconTable size={48} />
                </div>
                <h3 className="text-gray-600 font-medium mb-2">No assets found</h3>
              </div>
            )}
          </div>

          {/* Pagination */}
          {total > 0 && (
            <div className="mt-8 border-t border-gray-200 bg-white px-4 py-3">
              <div className="flex items-center justify-between">
                {/* Mobile */}
                <div className="flex flex-1 justify-between sm:hidden">
                  <button
                    onClick={goPrev}
                    disabled={page === 1}
                    className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={goNext}
                    disabled={page === totalPages}
                    className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>

                {/* Desktop */}
                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      Showing <span className="font-medium">{showingFrom}</span> to{' '}
                      <span className="font-medium">{showingTo}</span> of{' '}
                      <span className="font-medium">{total}</span> results
                    </p>
                  </div>
                  <div>
                    <nav aria-label="Pagination" className="isolate inline-flex -space-x-px rounded-md shadow-sm">
                      <button
                        onClick={goPrev}
                        disabled={page === 1}
                        className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-gray-300 ring-inset hover:bg-gray-50 focus:z-20 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span className="sr-only">Previous</span>
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                        </svg>
                      </button>

                      {pageButtons.map((btn, idx) =>
                        btn === '…' ? (
                          <span
                            key={`ellipsis-${idx}`}
                            className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-300 ring-inset"
                          >
                            …
                          </span>
                        ) : (
                          <button
                            key={btn}
                            onClick={() => goToPage(btn)}
                            className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold focus:z-20 ${btn === page
                                ? 'z-10 bg-indigo-600 text-white'
                                : 'text-gray-900 ring-1 ring-gray-300 ring-inset hover:bg-gray-50'
                              }`}
                          >
                            {btn}
                          </button>
                        )
                      )}

                      <button
                        onClick={goNext}
                        disabled={page === totalPages}
                        className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-gray-300 ring-inset hover:bg-gray-50 focus:z-20 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span className="sr-only">Next</span>
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                        </svg>
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
};

export default UsersDatasets;
