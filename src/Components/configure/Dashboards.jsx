import { useContext, useEffect, useState } from "react";

/* ───────────── Third-party hooks & utils ───── */
import axios from "axios";
import jwt_decode from "jwt-decode";
import { useDebounce } from "use-debounce";
import * as XLSX from "xlsx";
import MssqlIcon from "../../assets/MsSql.png";
import ExcelIcon from "../../assets/excel.png";
import MySQLIcon from "../../assets/mysqllogo3.png";
import SnowflakeIcon from "../../assets/snowflake.png";
/* ───────────────  Routing & forms ──────────── */
import { useNavigate, useOutletContext } from "react-router-dom";
import Select, { components } from "react-select";

/* ────────────────   MUI / X-DataGrid ───────── */
import MoreVertIcon from "@mui/icons-material/MoreVert";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { styled } from "@mui/material/styles";
import { DataGrid, GridActionsCellItem } from "@mui/x-data-grid";

/* ───────────────────  Icons  ────────────────── */
import { AiOutlineMinusCircle, AiOutlinePlusCircle } from "react-icons/ai";
import { IoIosAdd } from "react-icons/io";
import {
  IoGridOutline,
  IoTrashOutline
} from "react-icons/io5";

import { CiBoxList } from "react-icons/ci";



import {
  IconEdit,
  IconSearch,
  IconSend,
  IconShare,
  IconTable,
  IconTrash
} from "@tabler/icons-react";

/* ─────────────── Project modules ───────────── */
import { useTheme } from "../../ThemeContext.jsx";
import { baseURL } from "../../constants";

/* ───────────────── Assets ───────────────────── */
import domoLogo from "../../assets/domo.png";
import powerbiLogo from "../../assets/powerbi.png";
import tableauLogo from "../../assets/tableau.png";
import { FeatureContext } from "../../context/FeatureContext.jsx";

const StyledDataGrid = styled(DataGrid)({
  "& .MuiDataGrid-columnHeader": {
    backgroundColor: `#f1f5f9`, // Optional: Change column headers background color
    borderBottom: "1px solid #dbeafe", // Added border bottom
  },
  "& .MuiDataGrid-footerContainer": {
    backgroundColor: `#f1f5f9`, // Tailwind CSS bg-grey-50 equivalent
  },
  "& .user-column-bold": {
    fontWeight: "bold",
  },
});

const Dashboards = () => {
  /* ─────────────── Theme & outlet context ─────────────── */
  const { selectedColor } = useTheme();
  const [action, setAction, setReRenderSidebar] = useOutletContext();
  /* ─────────────── User & group selection ─────────────── */
  const [excludeUsers, setExcludeUsers] = useState([]);
  const [excludeUsersOptions, setExcludeUsersOptions] = useState([]);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [userList, setUserList] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [userDetails, setUserDetails] = useState([]);
  const [groupDetails, setGroupDetails] = useState([]);

  /* ─────────────── Dashboard lists & editing ─────────────── */
  const [dashboards, setDashboards] = useState([]);
  const [dashboardList, setDashboardList] = useState([]);
  const [filteredDashboards, setFilteredDashboards] = useState([...dashboards]);
  const [dashboardEditId, setDashboardEditId] = useState("");
  const [dashboardsLoading, setDashboardsLoading] = useState(true);
  const [isDashboardEdit, setIsDashboardEdit] = useState(false);
  const [selectedDashboards, setSelectedDashboards] = useState([]);

  /* Trusted-attribute controls */
  const [trustedAttributeColumnName, setTrustedAttributeColumnName] =
    useState("");
  const [trustedAttributeValue, setTrustedAttributeValue] = useState("Email");
  const [isTrustedChecked, setIsTrustedChecked] = useState(false);
  const [isTableauTrustedChecked, setIsTableauTrustedChecked] = useState(false);

  /* Delete / share modals */
  const [deleteDashboardObj, setDeleteDashboardObj] = useState([]);
  const [deleteModalShow, setDeleteModalShow] = useState(false);
  const [shareModalShow, setShareModalShow] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [show, setShow] = useState(false);

  /* Dashboard meta */
  const [dashboardName, setDashboardName] = useState("");
  const [dashboardEmbedId, setDashboardEmbedId] = useState("");
  const [dashboardRole, setDashboardRole] = useState("");
  const [reportType, setReportType] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("");
  const [isDynamicGroup, setIsDynamicGroup] = useState(false);
  const [isClosedGroup, setIsClosedGroup] = useState(false);

  /* Power BI fields */
  const [powerbiDashboardName, setPowerbiDashboardName] = useState("");
  const [reportId, setReportId] = useState("");
  const [workspaceId, setWorkspaceId] = useState("");

  /* Tableau fields */
  const [tableauDashboardName, setTableauDashboardName] = useState("");
  const [tableauDashboardEmbedLink, setTableauDashboardEmbedLink] =
    useState("");
  const [
    tableauTrustedAttributeColumnName,
    setTableauTrustedAttributeColumnName,
  ] = useState("");
  const [tableauTrustedAttributeValue, setTableauTrustedAttributeValue] =
    useState("");

  /* Import / Excel */
  const [importedData, setImportedData] = useState([]);
  const [excel, setExcel] = useState("");
  const [missingColumns, setMissingColumns] = useState([]);

  /* Feature toggles */
  const [hasDomo, setHasDomo] = useState(false);
  const [hasPowerBI, setHasPowerBI] = useState(false);
  const [hasTableau, setHasTableau] = useState(false);



  /* ─────────────── DB-platform choice ─────────────── */
  const [selectedDbPlatform, setSelectedDbPlatform] = useState("");
  const [isDbPlatformLocked, setIsDbPlatformLocked] = useState(false);



  /* ───────────────File-format picker for Documents (“csv” | “pdf”) ───────────────*/
  const [docFileType, setDocFileType] = useState("");

  /* Prompts & dataset */
  const [datasetId, setDatasetId] = useState("");
  const [queryPrompt, setQueryPrompt] = useState("");
  const [summaryPrompt, setSummaryPrompt] = useState("");
  const [graphPrompt, setGraphPrompt] = useState("");

  /* ─────────────── UI controls ─────────────── */
  const [searchText, setSearchText] = useState("");
  const [viewTab, setViewTab] = useState("grid");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [primaryActiveTab, setPrimaryActiveTab] = useState("Dashboards");
  const [isChecked, setIsChecked] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [currentRow, setCurrentRow] = useState(null);

  const [newUploadData, setNewUploadData] = useState({
    docFileType: "",
    excel: "",
  });
  const [existingDocData, setExistingDocData] = useState({
    selectedDataset: null,
  });

  const [assetsList, setAssetsList] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState(null);

  // Account names (per BI platform)
  const [accountOptions, setAccountOptions] = useState([]); // [{value: <configId>, label: <account name>}]
  const [selectedAccount, setSelectedAccount] = useState(null); // {value, label}


  /* lock all DB selectors if we’re editing and platform is frozen */
  const dbCfgLocked = isDashboardEdit && isDbPlatformLocked;

  /* NEW – lock the data-source pill too */
  // const dsLocked = isDashboardEdit && !!selectedDataSource;

  const dsLocked = isDashboardEdit && isDbPlatformLocked;
  /* NEW – if the asset is a document (Excel / PDF) every DB field is inert */
  /* are we editing a document-based dash? */
  // const docEditLocked = isDashboardEdit && selectedDataSource === 'Documents';

  const [isAiEnabled, setIsAiEnabled] = useState(false);

  /* Validation & errors */
  const [formError, setFormError] = useState({});

  const featureObject = useContext(FeatureContext)


  const datasetsObject = featureObject["AI Chat"];

  const defaultValues = Object.entries(datasetsObject)
    .filter(([_, value]) => value);

  console.log("defaultValues", defaultValues);

  /* ─────────────── Constants ─────────────── */
  // Build tablePlatforms from defaultValues
  const tablePlatforms = defaultValues.map(([key]) => ({
    value: key,
    label: key,
  }));

  // Extract Embed features
  const embedFeatures = featureObject?.Embed || {};

  // Build options dynamically
  const platformOptions = Object.entries(embedFeatures)
    .filter(([_, isEnabled]) => isEnabled) // only true values
    .map(([key]) => ({
      value: key.replace(/\s+/g, ""), // e.g. "Power BI" → "PowerBI"
      label: key,                     // e.g. "Power BI"
    }));




  const rolesMapping = [
    {
      Roles: "",
      Email: "",
    },
  ];
  let flag = 0;

  let history = useNavigate();

  /* ──────────────────────────────  LIFE-CYCLE  ────────────────────────────── */
  useEffect(() => {
    const decodedToken = localStorage.getItem("auth")
      ? jwt_decode(localStorage.getItem("auth"))
      : null;
    flag = decodedToken.platformFlag;
    // platformVisibility(flag);\
    console.log("platformOptions[0].value", platformOptions[0].value)
    setSelectedPlatform(platformOptions[0].value)
    getDashboards();
    getAllUsers();
  }, []);

  /* ──────────────────────────────  DATA FETCH (shared)  ───────────────────── */
  function getAllUsers() {
    axios
      .get(`${baseURL}/getAllUsersByOrgId`)
      .then((response) => {
        const usersData = response.data.users.filter((u) => u.role === 2);
        setUsers(usersData);

        const userOptions = usersData.map((u) => ({
          value: u.id,
          label: `${u.first_name} ${u.last_name}`,
        }));
        setUserList(userOptions);
      })
      .catch(() => { });
  }
  const CustomOption = (props) => {
    const { isSelected, isFocused, data } = props;

    const imageSourceObject = {
      Snowflake: SnowflakeIcon,
      MySQL: MySQLIcon,
      MSSQL: MssqlIcon,
      Excel: ExcelIcon,
    };

    let extraData = "";
    if (selectedDbPlatform === "Snowflake") {
      extraData = `${data.warehouse} • ${data.database} • ${data.schema}`;
    } else if (selectedDbPlatform === "MySQL") {
      extraData = `${data.database}`;
    } else if (selectedDbPlatform === "MSSQL") {
      extraData = `${data.database} • ${data.schema}`;
    } else if (selectedDbPlatform === "Excel") {
      extraData = "";
    }

    return (
      <components.Option {...props}>
        <div
          className={`flex items-center p-2 rounded-lg border transition-all 
          ${isSelected
              ? "bg-blue-50 border-blue-400"
              : "bg-white border-gray-200"
            }
          ${isFocused && !isSelected ? "bg-gray-50 border-gray-300" : ""}
        `}
        >
          {/* Icon */}
          <div className="w-12 h-12 flex items-center justify-center rounded mr-3 bg-gray-100">
            <img
              src={imageSourceObject[selectedDbPlatform]}
              alt={selectedDbPlatform}
              className="w-8 h-8"
            />
          </div>

          {/* Text Section */}
          <div className="flex flex-col text-sm w-full overflow-hidden">
            {/* Main Name */}
            <span
              className={`text-base font-semibold truncate 
              ${isSelected ? "text-blue-700" : "text-gray-900"}
            `}
            >
              {data.label}
            </span>

            {/* Tables */}
            {data.tables?.length > 0 && (
              <span
                className={`truncate text-sm font-medium 
                ${isSelected ? "text-gray-800" : "text-gray-700"}
              `}
              >
                {data.tables.join(", ")}
              </span>
            )}

            {/* Extra info */}
            {extraData && (
              <span
                className={`truncate text-xs 
                ${isSelected ? "text-gray-600" : "text-gray-500"}
              `}
              >
                {extraData}
              </span>
            )}
          </div>
        </div>
      </components.Option>
    );
  };

  const fetchRelatedAssets = async (platform) => {

    const fetchAssetsResult = await axios.post(
      `${baseURL}/getAssetsByDatasource`,
      {
        platform: platform,
      }
    );

    setAssetsList(
      fetchAssetsResult.data.map((row) => {
        const tables = row.metadata.map((metadata) => {
          return metadata.table_name;
        });

        return {
          label: row.name,
          value: row.id,
          warehouse: row.metadata[0].warehouse_name,
          database: row.metadata[0].database_name,
          schema: row.metadata[0].schema_name,
          tables: tables,
        };
      })
    );
  };

  const fetchAccountNames = async (platformFlag) => {
    if (platformFlag === null || platformFlag === undefined) return;

    try {
      const res = await axios.get(`${baseURL}/getAccountNamesByDashboardPlatform`, {
        params: { platform: platformFlag },
      });

      // API returns { clientDetails: rows[0] } in your code. Handle both single & array safely.
      const payload = res?.data?.clientDetails;
      const list = Array.isArray(payload) ? payload : payload ? [payload] : [];

      const opts = list.map((row) => {
        // normalize common id + label fields across tables
        const id =
          row.id ??
          row.client_id ??
          row.config_id ??
          row.powerbi_client_id ??
          row.tableau_client_id;

        const label =
          row.account_name ??
          row.account ??
          row.client_name ??
          row.name ??
          `Account ${id}`;

        return { value: id, label };
      });

      setAccountOptions(opts);
      return opts;
    } catch (e) {
      console.error("Failed to fetch account names:", e);
      setAccountOptions([]);
      return [];
    }
  };


  const handleAssetChange = (option) => {
    setSelectedAsset(option);
  };



  function getDashboards() {
    setDashboardsLoading(true);
    axios
      .get(`${baseURL}/getDashboardsById`)
      .then((response) => {
        // Add a console.log here to see the response
        console.log('API Response:', response.data);
        const dashboards = response.data.dashboards;
        setDashboards(dashboards);
        setFilteredDashboards(dashboards);

        const dashboardOptions = dashboards.map((d) => ({
          value: d.id,
          label: d.dashboard_name,
        }));
        setDashboardList(dashboardOptions);
      })
      .catch((error) => {
        // Add a console.log here to see any errors
        console.log('API Error:', error);
      })
      .finally(() => {
        setDashboardsLoading(false);
      });
  }

  // function platformToFlag(v) {
  //   if (v === "DOMO") return 0;
  //   if (v === "PowerBi") return 1;
  //   if (v === "Tableau") return 2;
  //   return null;
  // }

   function platformToFlag(v) {
    if (!v) return null;
    const key = String(v).replace(/\s+/g, "").toLowerCase(); // e.g. "Power BI" -> "powerbi"
    if (key === "domo") return 0;
    if (key === "powerbi") return 1;
    if (key === "tableau") return 2;
    return null;
  }

  /* ──────────────────────────────  MODAL CONTROL  ─────────────────────────── */
  const handleDashboardModalClose = () => {
    setDashboardName("");
    setDashboardEmbedId("");
    setDatasetId("");
    setQueryPrompt("");
    setSummaryPrompt("");
    setGraphPrompt("");

    setTableauDashboardName("");
    setTableauDashboardEmbedLink("");
    setIsTableauTrustedChecked(false);
    setTableauTrustedAttributeColumnName("");
    setTableauTrustedAttributeValue("");

    setIsTrustedChecked(false);
    setTrustedAttributeColumnName("");
    setTrustedAttributeValue("");
    setExcludeUsers([]);

    setPowerbiDashboardName("");
    setReportId("");
    setWorkspaceId("");
    setDashboardRole("");
    setReportType("");
    setIsDynamicGroup(false);
    setIsClosedGroup(false);

    setDocFileType("");

    setFormError({});
    setShow(false);
    setIsAiEnabled(false);
    setSelectedAsset(null);
    setSelectedDbPlatform("");
    setIsDbPlatformLocked(false);
    setSelectedAccount(null);
    setAccountOptions([]);
  };

  const handleShowModal = (modalId) => setShowModal(modalId);
  const handleCloseModal = () => setShowModal(false);

  /* ──────────────────────────────  SHARING  ───────────────────────────────── */
  const handleRemoveUser = (userId) => {
    if (!userId) return;
    axios
      .delete(`${baseURL}/unshareDashboard/${deleteDashboardObj.id}/${userId}`)
      .then(() => {
        axios.post(`${baseURL}/logAdminEvent`, {
          eventType: "dashboard unshared",
          info: `dashboardId = ${deleteDashboardObj.id}, user = ${userId}`,
        });
        getDashboards();
        handleShareDashboardClick(deleteDashboardObj.id);
      });
  };

  const handleRemoveGroup = (groupObject) => {
    if (!groupObject) return;
    axios
      .delete(
        `${baseURL}/unshareDashboardFromGroup/${deleteDashboardObj.id}/${groupObject.id}`
      )
      .then(() => {
        axios.post(`${baseURL}/logAdminEvent`, {
          eventType: "dashboard unshared from group",
          info: `dashboardId = ${deleteDashboardObj.id}, groupId = ${groupObject.id}`,
        });
        getDashboards();
        handleShareDashboardClick(deleteDashboardObj.id);
      });
  };

  const handleShare = (selectedUsers) => {
    if (!selectedUsers) return;
    axios
      .post(`${baseURL}/shareDashboard`, {
        dashboardId: deleteDashboardObj.id,
        users: [{ id: selectedUsers.id }],
      })
      .then(() => {
        axios.post(`${baseURL}/logAdminEvent`, {
          eventType: "dashboard shared",
          info: `dashboardId = ${deleteDashboardObj.id}, user = ${selectedUsers.id}`,
        });
        getDashboards();
        handleShareDashboardClick(deleteDashboardObj.id);
      });
  };

  const handleGroupShare = (selectedGroup) => {
    if (!selectedGroup) return;
    axios
      .post(`${baseURL}/shareDashboardToGroup`, {
        dashboardId: deleteDashboardObj.id,
        groupId: selectedGroup.id,
      })
      .then(() => {
        axios.post(`${baseURL}/logAdminEvent`, {
          eventType: "dashboard shared to group",
          info: `dashboardId = ${deleteDashboardObj.id}, groupId = ${selectedGroup.id}`,
        });
        getDashboards();
        handleShareDashboardClick(deleteDashboardObj.id);
      });
  };

  const handleShareCancel = () => {
    const newUserList = users.map((user) => ({
      value: user.id,
      label: `${user.first_name} ${user.last_name}`,
    }));
    setUserList(newUserList);
    setDeleteDashboardObj({});
    setSelectedUsers([]);
    setShareModalShow(false);
  };

  /* ──────────────────────────────  DELETE  ───────────────────────────────── */
  const deleteDashboard = (rowId, dashboardName) => {
    axios
      .delete(`${baseURL}/deleteDashboard/${rowId}`)
      .then(() => {
        axios.post(`${baseURL}/logAdminEvent`, {
          eventType: "dashboard deleted",
          info: `dashboardName = ${dashboardName}`,
        });
        setFormError({});
        getDashboards();
        setDeleteModalShow(false);
        setDeleteDashboardObj({});
        setAction({ action: "Dashboard Deleted", value: dashboardEmbedId });
      })
      .catch((error) => {
        const err = { deleteDashboard: error };
        setFormError(err);
      });
  };

  const handleBulkDelete = (itemsToDelete) => {
    axios
      .post(`${baseURL}/deleteDashboardsInBulk`, {
        idsToDelete: itemsToDelete,
      })
      .then(() => {
        getDashboards();
        handleCloseModal();
      });
  };

  /* ──────────────────────────────  PAYLOAD UTIL  ─────────────────────────── */

  function buildDbPayload() {
    // 0. AI disabled → explicitly empty platform and empty assets
    if (!isAiEnabled) {
      return { databasePlatform: "", assetIds: [] };
    }

    const platform = selectedDbPlatform;

    return {
      databasePlatform: platform,
      assetId: selectedAsset.value,
    };
  }

  function saveDashboardInfo() {
    const err = {};

    if (!dashboardName) err.dashboardName = "Dashboard Name is mandatory";
    if (!selectedAccount) err.selectedAccount = "Account is mandatory";

    if (!dashboardEmbedId)
      err.dashboardEmbedId = "Dashboard Embed Id is mandatory";
    if (isAiEnabled && !selectedDbPlatform) {
      console.log("in selectedDbPlatform error")
      err.selectedDbPlatform = "Datasource is mandatory"
    }
    if (isAiEnabled && selectedDbPlatform && !selectedAsset) {
      err.selectedAsset = "Asset is mandatory"
    }

    if (Object.keys(err).length) {
      console.log("setting error", err)
      setFormError(err);
      return;
    }

    /* ─────────────── Snowflake/MySQL/MSSQL (and existing assets) ─────────────── */
    if (isTrustedChecked) {
      // 🔸 now also send AI flags + DB payload
      if (dashboardName && dashboardEmbedId && trustedAttributeColumnName) {
        setFormError({});
        axios
          .post(`${baseURL}/saveDashboardDetailsWithAttributes`, {
            dashboardName,
            dashboardEmbedId,
            trustedAttributeColumnName,
            trustedAttributeValue: trustedAttributeValue?.length
              ? trustedAttributeValue
              : "Email",
            excludeUsers,
            datasetId,
            ai_is_enabled: isAiEnabled ? 1 : 0,
            ...buildDbPayload(),
            configId: selectedAccount?.value,
          })
          .then((response) => {
            if (response.data.message === "Dashboard already exixts") {
              alert("Dashboard with same Embed Id already exists.");
            } else {
              const insertId = response.data.insertId;
              axios.post(`${baseURL}/logAdminEvent`, {
                eventType: "dashboard saved",
                info: `dashboardId = ${insertId}`,
              });
              setAction({ action: "Dashboard Added", value: dashboardEmbedId });
              getDashboards();
              handleDashboardModalClose();
              setReRenderSidebar((prev) => !prev);
            }
          })
          .catch(console.error);
      } else {
        const err = {};
        if (!dashboardName) err.dashboardName = "Dashboard Name is mandatory";
        if (!dashboardEmbedId)
          err.dashboardEmbedId = "Dashboard Embed Id is mandatory";
        if (!trustedAttributeColumnName)
          err.trustedAttributeColumnName =
            "Trusted Attribute Column Name is mandatory";
        setFormError(err);
      }
    } else {
      // …unchanged non-trusted branch…
      if (dashboardName && dashboardEmbedId) {
        setFormError({});
        axios
          .post(`${baseURL}/saveDashboardDetails`, {
            dashboardName,
            dashboardEmbedId,
            ai_is_enabled: isAiEnabled ? 1 : 0,
            ...buildDbPayload(), // { databasePlatform : datasource , assetIds: [] }
            configId: selectedAccount?.value,
          })
          .then((response) => {
            if (response.data.message === "Dashboard already exixts") {
              alert("Dashboard with same Embed Id already exists.");
            } else {
              const insertId1 = response.data.insertId;
              axios.post(`${baseURL}/logAdminEvent`, {
                eventType: "dashboard saved",
                info: `dashboardId = ${insertId1}`,
              });
              setAction({ action: "Dashboard Added", value: dashboardEmbedId });
              getDashboards();
              handleDashboardModalClose();
            }
          })
          .catch(console.error);
      } else {
        const err = {};
        if (!dashboardName) err.dashboardName = "Dashboard Name is mandatory";
        if (!dashboardEmbedId)
          err.dashboardEmbedId = "Dashboard Embed Id is mandatory";
        setFormError(err);
      }
    }
  }

  const updateDashboard = () => {
    const err = {};
    if (isAiEnabled && !selectedDbPlatform) {
      console.log("in selectedDbPlatform error")
      err.selectedDbPlatform = "Datasource is mandatory"
    }
    if (isTrustedChecked && !trustedAttributeColumnName)
      err.trustedAttributeColumnName =
        "Trusted Attribute Column Name is mandatory";
    if (isAiEnabled && selectedDbPlatform && !selectedAsset) {
      console.log("in selectedAsset error")
      err.selectedAsset = "Asset is mandatory"
    }

    if (Object.keys(err).length) {
      console.log("setting error", err)
      setFormError(err);
      return;
    }
    if (!selectedAccount) err.selectedAccount = "Account is mandatory";

    if (
      dashboardName &&
      dashboardEmbedId &&
      (!isTrustedChecked || trustedAttributeColumnName)
    ) {
      setFormError({});
      axios
        .put(`${baseURL}/editDashboard/${dashboardEditId}`, {
          dashboardName,
          dashboardEmbedId,
          isTrustedChecked,
          datasetId,
          ai_is_enabled: isAiEnabled ? 1 : 0,
          ...buildDbPayload(),
          trustedAttributeColumnName: isTrustedChecked
            ? trustedAttributeColumnName
            : null,
          trustedAttributeValue: isTrustedChecked
            ? trustedAttributeValue || "Email"
            : null,
          excludeUsers,
          configId: selectedAccount?.value,
        })
        .then((res) => {
          if (res.data.message === "Dashboard already exists") {
            alert("Dashboard with same Embed Id already exists.");
          } else {
            handleDashboardModalClose();
            getDashboards();
            setReRenderSidebar((v) => !v);
            axios.post(`${baseURL}/logAdminEvent`, {
              eventType: "dashboard updated",
              info: `dashboardId = ${dashboardEditId}`,
            });
            setAction({ action: "Dashboard Edited", value: dashboardEmbedId });
          }
        });
    }
  };


  /* ──────────────────────────────  TABLEAU CRUD  ─────────────────────────── */
  const saveTableauDashboardInfo = () => {

    const err = {};
    if (!tableauDashboardName)
      err.tableauDashboardName = "Dashboard Name is mandatory";
    if (!tableauDashboardEmbedLink)
      err.tableauDashboardEmbedLink = "Dashboard Embed Link is mandatory";

    if (isAiEnabled && !selectedDbPlatform) {
      console.log("in selectedDbPlatform error")
      err.selectedDbPlatform = "Datasource is mandatory"
    }
    if (isAiEnabled && selectedDbPlatform && !selectedAsset) {
      console.log("in selectedAsset error")
      err.selectedAsset = "Asset is mandatory"
    }
    if (Object.keys(err).length) {
      console.log("setting error", err)
      setFormError(err);
      return;
    }


    /* ─────────── Attribute / Non-attribute paths ─────────── */
    if (isTableauTrustedChecked) {
      if (
        tableauDashboardName &&
        tableauDashboardEmbedLink &&
        tableauTrustedAttributeColumnName
      ) {
        setFormError({});
        axios
          .post(`${baseURL}/saveTableauDashboardDetailsWithAttributes`, {
            dashboardName: tableauDashboardName,
            dashboardEmbedLink: tableauDashboardEmbedLink,
            trustedAttributeColumnName: tableauTrustedAttributeColumnName,
            trustedAttributeValue: tableauTrustedAttributeValue || "Email",
            ai_is_enabled: isAiEnabled ? 1 : 0,
            ...buildDbPayload(),
            configId: selectedAccount?.value,
          })
          .then(handleTableauSaveResponse)
          .catch(console.error);
      } else {
        const err = {};
        if (!tableauDashboardName)
          err.tableauDashboardName = "Dashboard Name is mandatory";
        if (!tableauDashboardEmbedLink)
          err.tableauDashboardEmbedLink = "Dashboard Embed Link is mandatory";
        if (!tableauTrustedAttributeColumnName)
          err.tableauTrustedAttributeColumnName =
            "Trusted Attribute Column Name is mandatory";
        if (!selectedAccount) err.selectedAccount = "Account is mandatory";
        setFormError(err);
      }
    } else {
      if (tableauDashboardName && tableauDashboardEmbedLink) {
        setFormError({});
        axios
          .post(`${baseURL}/saveTableauDashboardDetails`, {
            dashboardName: tableauDashboardName,
            dashboardEmbedLink: tableauDashboardEmbedLink,
            ai_is_enabled: isAiEnabled ? 1 : 0,
            ...buildDbPayload(),
            configId: selectedAccount?.value,
          })
          .then(handleTableauSaveResponse)
          .catch(console.error);
      } else {
        const err = {};
        if (!tableauDashboardName)
          err.tableauDashboardName = "Dashboard Name is mandatory";
        if (!tableauDashboardEmbedLink)
          err.tableauDashboardEmbedLink = "Dashboard Embed Link is mandatory";
        setFormError(err);
      }
    }

    /* helper */
    function handleTableauSaveResponse(response) {
      if (response.data.message === "Dashboard already exixts") {
        alert("Dashboard with same Embed Id already exists.");
        return;
      }
      const insertId = response.data.insertId;
      axios.post(`${baseURL}/logAdminEvent`, {
        eventType: "dashboard saved",
        info: `dashboardId = ${insertId}`,
      });
      setAction({ action: "Dashboard Added", value: dashboardEmbedId });
      getDashboards();
      handleDashboardModalClose();
    }
  };

  const updateTableauDashboard = () => {
    const err = {};
    if (isAiEnabled && !selectedDbPlatform) {
      console.log("in selectedDbPlatform error")
      err.selectedDbPlatform = "Datasource is mandatory"
    }
    if (isAiEnabled && selectedDbPlatform && !selectedAsset) {
      console.log("in selectedAsset error")
      err.selectedAsset = "Asset is mandatory"
    }
    if (Object.keys(err).length) {
      console.log("setting error", err)
      setFormError(err);
      return;
    }
    if (
      tableauDashboardName &&
      tableauDashboardEmbedLink &&
      (!isTableauTrustedChecked || tableauTrustedAttributeColumnName)
    ) {
      setFormError({});
      axios
        .put(`${baseURL}/editTableauDashboard/${dashboardEditId}`, {
          dashboardName: tableauDashboardName,
          dashboardEmbedLink: tableauDashboardEmbedLink,
          isTrustedChecked: isTableauTrustedChecked,
          trustedAttributeColumnName: isTableauTrustedChecked
            ? tableauTrustedAttributeColumnName
            : null,
          trustedAttributeValue: isTableauTrustedChecked
            ? tableauTrustedAttributeValue || "Email"
            : null,
          ai_is_enabled: isAiEnabled ? 1 : 0,
          ...buildDbPayload(),
          configId: selectedAccount?.value,
        })
        .then((res) => {
          if (res.data.message === "Dashboard already exists") {
            alert("Dashboard with same Embed Id already exists.");
          } else {
            handleDashboardModalClose();
            getDashboards();
            axios.post(`${baseURL}/logAdminEvent`, {
              eventType: "dashboard updated",
              info: `dashboardId = ${dashboardEditId}`,
            });
            setAction({ action: "Dashboard Edited", value: dashboardEmbedId });
          }
        });
    } else {
      const err = {};
      if (!tableauDashboardName)
        err.tableauDashboardName = "Dashboard Name is mandatory";
      if (!tableauDashboardEmbedLink)
        err.tableauDashboardEmbedLink = "Dashboard Embed Link is mandatory";
      if (!tableauTrustedAttributeColumnName)
        err.tableauTrustedAttributeColumnName =
          "Trusted Attribute Column Name is mandatory";
      setFormError(err);
    }
  };

  /* ──────────────────────────────  POWER BI CRUD  ────────────────────────── */
  function savePowerbiDashboardInfo() {
    if (!reportType) {
      setFormError({ groupType: "Type Selection is mandatory" });
      return;
    }
    const err = {};
    if (isAiEnabled && !selectedDbPlatform) {
      console.log("in selectedDbPlatform error")
      err.selectedDbPlatform = "Datasource is mandatory"
    }
    if (isAiEnabled && selectedDbPlatform && !selectedAsset) {
      console.log("in selectedAsset error")
      err.selectedAsset = "Asset is mandatory"
    }
    if (Object.keys(err).length) {
      console.log("setting error", err)
      setFormError(err);
      return;
    }

    /* ---------- CLOSED-GROUP (single role) ---------- */
    if (reportType === "ClosedGroup") {
      if (powerbiDashboardName && reportId && workspaceId && dashboardRole) {
        setFormError({});

        /* ---- JSON branch (Snowflake / MySQL) ---- */
        axios
          .post(`${baseURL}/savePowerbiDashboardDetailsWithSingleRole`, {
            dashboardName: powerbiDashboardName,
            reportId,
            workspaceId,
            dashboardRole,
            ai_is_enabled: isAiEnabled ? 1 : 0,
            ...buildDbPayload(),
            configId: selectedAccount?.value,
          })
          .then(handlePbSave)
          .catch(console.error);
      } else {
        const err = {};
        if (!powerbiDashboardName)
          err.powerbiDashboardName = "Dashboard Name is mandatory";
        if (!reportId) err.reportId = "Report Id is mandatory";
        if (!workspaceId) err.workspaceId = "Workspace Id is mandatory";
        if (!dashboardRole) err.dashboardRole = "Role is mandatory";
        if (!selectedAccount) err.selectedAccount = "Account is mandatory";
        setFormError(err);
      }
    } else if (reportType === "DynamicGroup") {
      /* ---------- DYNAMIC-GROUP ---------- */
      if (powerbiDashboardName && reportId && workspaceId) {
        setFormError({});

        if (!excel) {
          setFormError({ FileNotFound: "Please select a file." });
          return;
        }
        if (importedData.length && missingColumns.length) {
          setFormError({ InvalidData: "Invalid Data" });
          return;
        }

        const formData = new FormData();
        formData.append("excel", excel);
        const jsonData = {
          dashboardName: powerbiDashboardName,
          reportId,
          workspaceId,
          ai_is_enabled: isAiEnabled ? 1 : 0,
          ...buildDbPayload(),
          configId: selectedAccount?.value,
        };
        formData.append("jsonData", JSON.stringify(jsonData));

        axios
          .post(
            `${baseURL}/savePowerbiDashboardDetailsWithDynamicRole`,
            formData,
            {}
          )
          .then(() => {
            getDashboards();
            handleDashboardModalClose();
            setImportedData([]);
            setExcel("");
          });
      } else {
        const err = {};
        if (!powerbiDashboardName)
          err.powerbiDashboardName = "Dashboard Name is mandatory";
        if (!reportId) err.reportId = "Report Id is mandatory";
        if (!workspaceId) err.workspaceId = "Workspace Id is mandatory";
        if (!selectedAccount) err.selectedAccount = "Account is mandatory";

        setFormError(err);
      }
    }

    /* helper */
    function handlePbSave(response) {
      if (response.data.message === "Dashboard already exixts") {
        alert("Dashboard with same Embed Id already exists.");
        return;
      }
      const insertId = response.data.insertId;
      axios.post(`${baseURL}/logAdminEvent`, {
        eventType: "dashboard saved",
        info: `dashboardId = ${insertId}`,
      });
      setAction({ action: "Dashboard Added", value: dashboardEmbedId });
      getDashboards();
      handleDashboardModalClose();
      setReRenderSidebar((v) => !v);
    }
  }

  const updatePowerbiDashboard = () => {
    const err = {};
    if (isAiEnabled && !selectedDbPlatform) {
      console.log("in selectedDbPlatform error")
      err.selectedDbPlatform = "Datasource is mandatory"
    }
    if (isAiEnabled && selectedDbPlatform && !selectedAsset) {
      console.log("in selectedAsset error")
      err.selectedAsset = "Asset is mandatory"
    }

    if (Object.keys(err).length) {
      console.log("setting error", err)
      setFormError(err);
      return;
    }


    /* ---------- CLOSED-GROUP ---------- */
    if (isClosedGroup) {
      if (powerbiDashboardName && reportId && workspaceId && dashboardRole) {
        setFormError({});
        axios
          .put(`${baseURL}/editPowerbiDashboard/${dashboardEditId}`, {
            powerbiDashboardName,
            reportId,
            workspaceId,
            dashboardRole,
            ai_is_enabled: isAiEnabled ? 1 : 0,
            ...buildDbPayload(),
            configId: selectedAccount?.value,
          })
          .then(handlePbUpdate);
      } else {
        const err = {};
        if (!powerbiDashboardName)
          err.powerbiDashboardName = "Dashboard Name is mandatory";
        if (!reportId) err.reportId = "Report Id is mandatory";
        if (!workspaceId) err.workspaceId = "Workspace Id is mandatory";
        if (!dashboardRole) err.dashboardRole = "Role is mandatory";
        if (!selectedAccount) err.selectedAccount = "Account is mandatory";
        setFormError(err);
      }
    } else if (isDynamicGroup) {
      /* ---------- DYNAMIC-GROUP ---------- */
      if (powerbiDashboardName && reportId && workspaceId) {
        setFormError({});
        const formData = new FormData();

        if (importedData.length && !missingColumns.length)
          formData.append("excel", excel);

        const jsonData = {
          dashboardName: powerbiDashboardName,
          reportId,
          workspaceId,
          ai_is_enabled: isAiEnabled ? 1 : 0,
          ...buildDbPayload(),
        };
        formData.append("jsonData", JSON.stringify(jsonData));

        axios
          .put(
            `${baseURL}/updatePowerbiDashboardDetailsWithDynamicRole/${dashboardEditId}`,
            formData,
            {}
          )
          .then(() => {
            getDashboards();
            handleDashboardModalClose();
            setImportedData([]);
            setExcel("");
          });
      } else {
        const err = {};
        if (!powerbiDashboardName)
          err.powerbiDashboardName = "Dashboard Name is mandatory";
        if (!reportId) err.reportId = "Report Id is mandatory";
        if (!workspaceId) err.workspaceId = "Workspace Id is mandatory";
        if (!selectedAccount) err.selectedAccount = "Account is mandatory";

        setFormError(err);
      }
    }

    /* helper */
    function handlePbUpdate(res) {
      if (res.data.message === "Dashboard already exists") {
        alert("Dashboard with same Embed Id already exists.");
        return;
      }
      handleDashboardModalClose();
      getDashboards();
      axios.post(`${baseURL}/logAdminEvent`, {
        eventType: "dashboard updated",
        info: `dashboardId = ${dashboardEditId}`,
      });
      setAction({ action: "Dashboard Edited", value: dashboardEmbedId });
    }
  };

  /* ──────────────────────────────  EDIT DASHBOARD  ───────────────────────────────── */

  const editDashboard = async (dashboard) => {

    /* 1. RESET */
    setSelectedDbPlatform("");
    setIsDbPlatformLocked(false);

    /* 2. META */
    const { data } = await axios.get(
      `${baseURL}/getDatasetInfoById/${dashboard.id}`
    );
    console.log("data", data)

    setSelectedAccount({ value: data.account_id, label: data.account_name }); // label will be set later
    /* 3. AI FLAG */
    const aiFlag = data.is_ai_enabled;
    setIsAiEnabled(aiFlag);

    /* common toggles */
    setIsDashboardEdit(true);
    setDashboardEditId(dashboard.id);



    /* ───────── DOMO ───────── */
    if (dashboard.dashboard_platform_flag === 0) {
      /* trusted-attribute */
      if (dashboard.trusted_attribute === 1) {
        const res = await axios.get(
          `${baseURL}/getDashboardInfoById/${dashboard.id}`
        );
        const filter = JSON.parse(res.data.dashboard[0]?.filter_info || "[]");
        if (filter[0]) {
          setTrustedAttributeColumnName(filter[0].column);
          setTrustedAttributeValue(filter[0].values[0]);
        }
        setExcludeUsers(res.data.exclude_users ?? []);
      }

      /* AI */
      if (aiFlag) {
        setSelectedDbPlatform(data.selectedDbPlatform)
        setSelectedAsset(data.selectedAsset)
        fetchRelatedAssets(data.selectedDbPlatform);
      }

      /* core DOMO */
      setDashboardName(dashboard.dashboard_name);
      setDashboardEmbedId(dashboard.dashboard_embed_id);
      setIsTrustedChecked(dashboard.trusted_attribute === 1);
      setSelectedPlatform("DOMO");
      // fetchAccountNames(0);
      {
        const opts = await fetchAccountNames(0);
        const match = opts.find(o => String(o.value) === String(dashboard.config_id));
        if (match) setSelectedAccount(match);
      }
    } else if (dashboard.dashboard_platform_flag === 1) {
      /* ───────── POWER BI ───────── */
      if (aiFlag) {
        setSelectedDbPlatform(data.selectedDbPlatform)
        setSelectedAsset(data.selectedAsset)
        fetchRelatedAssets(data.selectedDbPlatform);
      } else {
        unlockAi();
      }

      /* single/dynamic role */
      if (dashboard.trusted_attribute === 1) {
        setIsDynamicGroup(true);
        setIsClosedGroup(false);
      } else {
        setIsClosedGroup(true);
        setIsDynamicGroup(false);
        setDashboardRole(dashboard.single_role);
      }

      /* core PBI */
      setPowerbiDashboardName(dashboard.dashboard_name);
      setReportId(dashboard.dashboard_embed_id);
      setWorkspaceId(dashboard.workspace_id);
      setSelectedPlatform("PowerBi");
      // fetchAccountNames(1);
      {
        const opts = await fetchAccountNames(1);
        const match = opts.find(o => String(o.value) === String(dashboard.config_id));
        if (match) setSelectedAccount(match);
      }
    } else if (dashboard.dashboard_platform_flag === 2) {
      /* ───────── TABLEAU ───────── */
      /* trusted-attribute */
      if (dashboard.trusted_attribute === 1) {
        const res = await axios.get(
          `${baseURL}/getTableauDashboardInfoById/${dashboard.id}`
        );
        const fi = JSON.parse(res.data.dashboard[0]?.filter_info || "[]");
        if (fi[0]) {
          setTableauTrustedAttributeColumnName(fi[0].column);
          setTableauTrustedAttributeValue(fi[0].values[0]);
        }
        setExcludeUsers(res.data.exclude_users ?? []);
      }

      if (aiFlag) {
        setSelectedDbPlatform(data.selectedDbPlatform)
        setSelectedAsset(data.selectedAsset)
        fetchRelatedAssets(data.selectedDbPlatform);
        // setIsDbPlatformLocked(true);
      } else {
        unlockAi();
      }

      /* core Tableau */
      setTableauDashboardName(dashboard.dashboard_name);
      setTableauDashboardEmbedLink(dashboard.dashboard_embed_id);
      setIsTableauTrustedChecked(dashboard.trusted_attribute === 1);
      setSelectedPlatform("Tableau");
      // fetchAccountNames(2);
      {
        const opts = await fetchAccountNames(2);
        const match = opts.find(o => String(o.value) === String(dashboard.config_id));
        if (match) setSelectedAccount(match);
      }
    }

    /* show modal */
    handleShow();

    function unlockAi() {
      setSelectedDbPlatform("");
      setIsDbPlatformLocked(false);
    }
  };

  // ──────────────────────────────  DOWNLOAD ROLES EXCEL  ──────────────────────────

  const downloadPowerbiRoles = async (dashId, filename = "roles.xlsx") => {
    if (!dashId) return;
    try {
      const res = await axios.get(`${baseURL}/exportPowerbiRoles/${dashId}`, {
        responseType: "blob",
      });
      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Download roles mapping failed:", e);
      alert(
        e?.response?.data?.message ||
        "Failed to download roles mapping for this dashboard."
      );
    }
  };


  /* ──────────────────────────────  FIELD SETTERS  ─────────────────────────── */
  function handleChangeDashboardName(e) {
    setDashboardName(e.target.value);
  }
  function handleChangeDashboardEmbedId(e) {
    setDashboardEmbedId(e.target.value);
  }

  const handleExcludeUsersSelect = (v) => setExcludeUsers(v);

  const handleChangePowerbiValues = (e) => {
    const { id, value } = e.target;
    if (id === "powerbiDashboardName") setPowerbiDashboardName(value);
    else if (id === "reportId") setReportId(value);
    else if (id === "workspaceId") setWorkspaceId(value);
    else if (id === "dashboardRole") setDashboardRole(value);
  };

  const handleChangeTableauValues = (e) => {
    const { id, value } = e.target;
    if (id === "tableauDashboardName") setTableauDashboardName(value);
    else if (id === "tableauDashboardEmbedLink")
      setTableauDashboardEmbedLink(value);
  };

  const handleReportTypeChange = (e) => setReportType(e.target.value);

  const handlePlatformChange = (input) => {
    let value;

    // Check if input is from React Select (object with value property)
    if (input && typeof input === "object" && "value" in input) {
      value = input.value;
    }
    // Check if input is from native select (event object with target)
    else if (input && input.target) {
      value = input.target.value;
    }
    // Handle null/undefined cases
    else {
      value = "";
    }

    setSelectedPlatform(value);
    setSelectedAccount(null);
  };

  // When the modal is open and platform changes, load accounts and clear selection
  useEffect(() => {
    if (!show) return; // only when the add/edit modal is visible
    const flag = platformToFlag(selectedPlatform);
    if (flag !== null) {
      // fetchAccountNames(flag);
      // setSelectedAccount(null);
      fetchAccountNames(flag);
    }
  }, [show, selectedPlatform]);


  /* ──────────────────────────────  EXCEL HELPERS  ─────────────────────────── */
  const handleExport = (e) => {
    e.preventDefault();
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rolesMapping);
    XLSX.utils.book_append_sheet(wb, ws, "Bulk Import Template");
    XLSX.writeFile(wb, "Roles_Mapping.xlsx");
  };

  const readExcel = (file) => {
    const promise = new Promise((resolve, reject) => {
      const fileReader = new FileReader();
      fileReader.readAsArrayBuffer(file);

      fileReader.onload = (e) => {
        const bufferArray = e.target.result;
        const wb = XLSX.read(bufferArray, { type: "buffer" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws);
        resolve(data);
      };
      fileReader.onerror = reject;
    });

    promise.then((data) => {
      setImportedData(data);
      setExcel(file);
    });
  };

  /* ──────────────────────────────  NAV / UI  ─────────────────────────────── */
  const viewDashboard = (dashboardId, dashboardPlatform) => {
    history(`/dashboard/view-dashboard/${dashboardId}/${dashboardPlatform}`);
  };

  const handleShow = () => setShow(true);
  const handleShareDashboardClick = (id) => {
    axios
      .get(`${baseURL}/getUsersAssignedToDashboard/${id}`)
      .then((response) => {
        setUserDetails(response.data.userDetails);
        setGroupDetails(response.data.groups);
        const foundDashboard = dashboards.find((d) => d.id === id);
        setDeleteDashboardObj(foundDashboard);
        setShareModalShow(true);
      });
  };

  const handleViewClick = (tabName) => setViewTab(tabName);

  const handleCheckboxChange = (dashboardId) => {
    setSelectedDashboards((prev) =>
      prev.includes(dashboardId)
        ? prev.filter((id) => id !== dashboardId)
        : [...prev, dashboardId]
    );
    setIsChecked(!isChecked);
  };

  const handleOpenMenu = (e, row) => {
    setAnchorEl(e.currentTarget);
    setCurrentRow(row);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setCurrentRow(null);
  };

  function resetAiFields() {
    /* wipe DB-config */
    setSelectedDbPlatform("");

    setDocFileType("");
    setExcel("");

    /* wipe prompts */
    setQueryPrompt("");
    setSummaryPrompt("");
    setGraphPrompt("");
  }

  /* ──────────────────────────────  DATAGRID  ─────────────────────────────── */
  const dashboardColumns = [
    {
      field: "number",
      headerName: "ID",
      width: 70,
      align: "center",
      headerAlign: "center",
      resizable: false,
    },
    {
      field: "dashboard_platform_flag",
      headerName: "Platform",
      width: 100,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <img
          className="w-7 h-7 my-2 mx-auto"
          src={
            params.value === 1
              ? powerbiLogo
              : params.value === 0
                ? domoLogo
                : params.value === 2
                  ? tableauLogo
                  : ""
          }
          alt="dashboard_platform_flag"
        />
      ),
      resizable: false,
    },
    {
      field: "dashboard_name",
      headerName: "Dashboard Name",
      flex: 1,
      minWidth: 200,
      resizable: false,
    },
    {
      field: "dashboardOwner",
      headerName: "Dashboard Owner",
      flex: 1,
      minWidth: 100,
      resizable: false,
    },
    {
      field: "users",
      headerName: "Users",
      width: 150,
      align: "center",
      headerAlign: "center",
      resizable: false,
    },
    {
      field: "date",
      headerName: "Date",
      width: 150,
      align: "center",
      headerAlign: "center",
      resizable: false,
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 100,
      align: "center",
      headerAlign: "center",
      sortable: false,
      renderCell: (params) => (
        <>
          <GridActionsCellItem
            icon={<MoreVertIcon />}
            label="Options"
            onClick={(e) => handleOpenMenu(e, params.row)}
          />
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl) && currentRow?.id === params.row.id}
            onClose={handleCloseMenu}
          >
            <MenuItem
              onClick={() =>
                viewDashboard(params.row.id, params.row.dashboard_platform_flag)
              }
            >
              View
            </MenuItem>
            <MenuItem onClick={() => handleShareDashboardClick(params.row.id)}>
              Share
            </MenuItem>
            <MenuItem onClick={() => editDashboard(params.row)}>Edit</MenuItem>
            <MenuItem
              onClick={() => {
                setDeleteDashboardObj(params.row);
                setDeleteModalShow(true);
              }}
            >
              Delete
            </MenuItem>
          </Menu>
        </>
      ),
      resizable: false,
    },
  ];

  const dashboardRows =
    filteredDashboards &&
    filteredDashboards
      .sort((a, b) =>
        a.dashboard_name < b.dashboard_name
          ? -1
          : a.dashboard_name > b.dashboard_name
            ? 1
            : 0
      )
      .map((dashboard, index) => ({
        id: dashboard.id,
        number: index + 1,
        dashboard_name: dashboard.dashboard_name,
        dashboardOwner: `${dashboard.first_name} ${dashboard.last_name}`,
        dashboard_platform_flag: dashboard.dashboard_platform_flag,
        date: dashboard.created_on.split("T")[0] || "N/A",
        users: dashboard.count == null ? 0 : dashboard.count,
        dashboard_embed_id: dashboard.dashboard_embed_id,
        workspace_id: dashboard.workspace_id,
        single_role: dashboard.single_role,
        trusted_attribute: dashboard.trusted_attribute,
        admin_id: dashboard.admin_id,
      }));

  /* ──────────────────────────────  BULLET TEXTAREA  ───────────────────────── */
  const BULLET = "• ";

  function useBulletTextarea(value, setValue) {
    const handleFocus = (e) => {
      if (value.trim() === "") {
        setValue(BULLET);
        requestAnimationFrame(() => {
          const pos = BULLET.length;
          e.target.selectionStart = e.target.selectionEnd = pos;
        });
      }
    };

    const handleKeyDown = (e) => {
      if (e.key !== "Enter") return;

      e.preventDefault();
      const el = e.target;
      const text = value;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const linePos = text.lastIndexOf("\n", start - 1) + 1;
      const isEmpty = text.slice(linePos, start).trim() === BULLET.trim();

      const insert = isEmpty ? "\n" : `\n${BULLET}`;
      const nextVal = text.slice(0, start) + insert + text.slice(end);
      setValue(nextVal);

      const caret = start + insert.length;
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = caret;
      });
    };

    return { handleFocus, handleKeyDown };
  }

  const { handleFocus: qFocus, handleKeyDown: qKey } = useBulletTextarea(
    queryPrompt,
    setQueryPrompt
  );
  const { handleFocus: sFocus, handleKeyDown: sKey } = useBulletTextarea(
    summaryPrompt,
    setSummaryPrompt
  );
  const { handleFocus: gFocus, handleKeyDown: gKey } = useBulletTextarea(
    graphPrompt,
    setGraphPrompt
  );

  const handleSearchChange = (e) => setSearchText(e.target.value);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Helper function to capitalize the first letter of each word
  const capitalizeDashboardName = (name) => {
    if (!name || typeof name !== "string") return "";

    return name
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const EnableAI = () => {
    return (
      <>
        {/* ──────────── Database / Dataset Configuration SECTION ──────────── */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
          {/* Header */}
          <div className="bg-gray-50 p-4 rounded-t-lg text-black">
            <div className="flex items-center">
              <h3 className="text-lg font-medium">Connect Data Asset</h3>
            </div>
            <p className="text-sm text-gray-700">
              Link data asset to enable EMBED AI interactions.
            </p>
          </div>

          {/* ───────────── Pickers & Forms ───────────── */}
          <div className="p-6 space-y-6">
            {/* ───────────── Data-source & platform pickers ───────────── */}
            <div className="space-y-6">
              {/* Platform selector */}
              <div>
                <label className="text-gray-700 font-medium block mb-2">
                  Select Datasource <span className="text-red-500">*</span>
                </label>

                <Select
                  id="dbPlatformSelect"
                  options={tablePlatforms}
                  value={
                    tablePlatforms.find(
                      (p) => p.value === selectedDbPlatform
                    ) || null
                  }
                  onChange={(opt) => {
                    const platform = opt?.value || "";
                    setSelectedDbPlatform(platform);
                    fetchRelatedAssets(platform);
                    setSelectedAsset(null);
                  }}
                  isDisabled={dbCfgLocked || dsLocked}
                  placeholder="Choose a datasource"
                  className="react-select-container w-full"
                  classNamePrefix="react-select"
                />
                <p className="text-red-500 text-xs mt-1">
                  {formError.selectedDbPlatform}
                </p>
              </div>
            </div>
            {selectedDbPlatform && (
              <div className="mt-6 space-y-4">
                {/* radio buttons */}
                <div className="flex items-center space-x-6">
                  <span className="ml-2 text-sm text-gray-700">
                    Select from configured assets
                  </span>
                </div>
                <Select
                  id="assetSelect"
                  options={assetsList} // { value , lable , extra information }
                  value={selectedAsset}
                  onChange={handleAssetChange}
                  components={{ Option: CustomOption }}
                  placeholder="Select an Asset"
                />
                <p className="text-red-500 text-xs mt-1">
                  {console.log("formError", formError)}
                  {formError.selectedAsset}
                </p>
              </div>
            )}
          </div>
        </div>
      </>
    );
  };
  return (
    <>
      {/* ----------------  primaryActiveTab === 'Dashboards' START ----------------*/}

      {primaryActiveTab === "Dashboards" && (
        <div className="mt-3 flex justify-between items-center border-b border-gray-200">
          {/* Search Bar */}
          <div className="flex items-center space-x-1 rounded-md text-sm transition border border-gray-200 bg-white shadow-sm mb-3">
            <div className="flex items-center space-x-1 pl-3 pr-2 py-2 text-gray-700">
              <IconSearch size={16} />
              <input
                type="text"
                value={searchText}
                onChange={handleSearchChange}
                placeholder="Search dashboards..."
                className="text-sm focus:outline-none bg-transparent border-0 w-40"
              />
            </div>
            {searchText.length > 0 && (
              <button
                className={`px-3 py-2 text-gray-800 hover:text-${selectedColor}-600 border-l`}
              >
                <IconSend className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center space-x-4 mb-3">
            {selectedDashboards.length > 0 && (
              <button
                type="button"
                onClick={handleBulkDelete}
                className="inline-flex justify-center items-center rounded bg-red-500 px-3 py-2 text-xs font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              >
                <IoTrashOutline className="w-5 h-5 mr-1" />
                <span className="text-sm">Delete Selected</span>
              </button>
            )}

            <div className="flex items-center p-1 space-x-1 text-sm text-gray-600 bg-gray-500/5 rounded-xl">
              <button
                role="tab"
                type="button"
                className={`flex items-center h-8 px-3 font-medium rounded-lg outline-none focus:ring-2 focus:ring-transparent focus:ring-inset ${viewTab === "grid"
                  ? `text-${selectedColor}-500 shadow bg-white`
                  : "hover:text-gray-800"
                  }`}
                aria-selected={viewTab === "grid"}
                onClick={() => handleViewClick("grid")}
              >
                <IoGridOutline className="w-5 h-5" />
              </button>

              <button
                role="tab"
                type="button"
                className={`flex items-center h-8 px-3 font-medium rounded-lg outline-none focus:ring-2 focus:ring-transparent focus:ring-inset ${viewTab === "tabular"
                  ? `text-${selectedColor}-500 shadow bg-white`
                  : "hover:text-gray-800"
                  }`}
                aria-selected={viewTab === "tabular"}
                onClick={() => handleViewClick("tabular")}
              >
                <CiBoxList className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white shadow-sm`}
              onClick={() => {
                handleDashboardModalClose(); // ← clear all the old bits
                setIsDashboardEdit(false); // add-mode
                setTrustedAttributeValue("Email");
                handleShow();
              }}
            >
              <IoIosAdd className="w-5 h-5" />
              <span className="text-sm">Add Dashboard</span>
            </button>
          </div>
        </div>
      )}

      {/* Grid View - only visible when activeTab === 'dashboard' and viewTab === 'grid' */}
      {primaryActiveTab === "Dashboards" &&
        activeTab === "dashboard" &&
        viewTab === "grid" && (
          <div className="flex-1 overflow-y-auto py-4 ">
            {/* ---- simple skeleton while loading ---- */}
            {dashboardsLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 4xl:grid-cols-6 gap-5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden"
                  >
                    <div className="bg-gray-50 p-3 border-b">
                      <div className="h-6 w-24 bg-gray-200 animate-pulse rounded" />
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="h-5 w-3/4 bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 w-1/2 bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 w-2/3 bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 w-1/3 bg-gray-200 animate-pulse rounded" />
                    </div>
                    <div className="bg-gray-50 px-3 py-2.5 border-t">
                      <div className="h-8 w-20 bg-gray-200 animate-pulse rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {/* Assets Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 4xl:grid-cols-6 gap-5">
              {/* {filteredDashboards && */}
              {!dashboardsLoading && filteredDashboards &&
                filteredDashboards
                  .sort((a, b) => {
                    if (a.dashboard_name < b.dashboard_name) return -1;
                    if (a.dashboard_name > b.dashboard_name) return 1;
                    return 0;
                  })
                  .map((dashboard, index) => (
                    <div
                      key={index}
                      className="bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group"
                    >
                      {/* Header */}
                      <div className="bg-gray-50 p-3 border-b flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="bg-white p-1.5 border border-gray-200 rounded-md flex items-center justify-center w-9 h-9 shadow-sm">
                            <img
                              src={
                                dashboard.dashboard_platform_flag === 1
                                  ? powerbiLogo
                                  : dashboard.dashboard_platform_flag === 0
                                    ? domoLogo
                                    : dashboard.dashboard_platform_flag === 2
                                      ? tableauLogo
                                      : ""
                              }
                              alt={
                                dashboard.dashboard_platform_flag === 1
                                  ? "PowerBI"
                                  : dashboard.dashboard_platform_flag === 0
                                    ? "DOMO"
                                    : dashboard.dashboard_platform_flag === 2
                                      ? "Tableau"
                                      : "Dashboard"
                              }
                              className="w-6 h-6 object-contain"
                            />
                          </div>
                          <div>
                            <h3 className="font-medium text-sm text-gray-800">
                              {dashboard.dashboard_platform_flag === 1
                                ? "PowerBI"
                                : dashboard.dashboard_platform_flag === 0
                                  ? "DOMO"
                                  : dashboard.dashboard_platform_flag === 2
                                    ? "Tableau"
                                    : "Unknown Platform"}
                            </h3>
                            <p className="text-xs text-gray-500">Dashboard</p>
                          </div>
                        </div>
                      </div>

                      {/* Main content */}
                      <div className="p-4 flex-grow bg-white">
                        <div className="mb-4 w-11/12">
                          <h4
                            className={`font-bold bg-transparent text-${selectedColor}-500  mb-1 break-words whitespace-normal`}
                          >
                            {capitalizeDashboardName(dashboard.dashboard_name)}
                          </h4>
                          <div className="h-[2px] w-20 bg-gray-200 mb-3"></div>
                        </div>

                        <p className="text-sm font-semibold text-gray-700 mb-2">
                          Owned by:{" "}
                          <span className="text-gray-500 font-normal">
                            {dashboard.first_name + " " + dashboard.last_name}
                          </span>
                        </p>
                        <p className="text-sm font-semibold text-gray-700 mb-2">
                          Shared:{" "}
                          <span className="text-gray-500 font-normal">
                            {dashboard.count == null ? 0 : dashboard.count}{" "}
                            {dashboard.count === 1 ? "user" : "users"}
                          </span>
                        </p>

                        <p className="text-sm font-semibold text-gray-700 mb-2">
                          Date:{" "}
                          <span className="text-gray-500 font-normal">
                            {formatDate(dashboard.created_on)}
                          </span>
                        </p>
                      </div>

                      {/* Footer */}
                      <div className="bg-gray-50 px-3 py-2.5 border-t mt-auto">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-1.5">
                            <button
                              className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                              title="Share"
                              onClick={() =>
                                handleShareDashboardClick(dashboard.id)
                              }
                            >
                              <IconShare size={17} />
                            </button>

                            {/* Edit: only for Snowflake / MySQL */}

                            <button
                              className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                              title="Edit"
                              onClick={() => editDashboard(dashboard)}
                            >
                              <IconEdit size={17} />
                            </button>

                            <button
                              className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                              title="Delete"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteDashboardObj(dashboard); // <-- use the dashboard in scope
                                setDeleteModalShow(true);
                              }}
                            >
                              <IconTrash size={17} />
                            </button>
                          </div>

                          <div
                            className={`p-[2px] rounded-full bg-${selectedColor}-600`}
                          >
                            <button
                              className={`bg-white text-gray-800 flex items-center gap-1.5 px-6 py-1.5 text-sm transition-all duration-200 font-medium rounded-full`}
                              onClick={() =>
                                viewDashboard(
                                  dashboard.id,
                                  dashboard.dashboard_platform_flag
                                )
                              }
                            >
                              <span>View</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
            </div>

            {/* If no assets in the array */}
            {/* {filteredDashboards.length === 0 && ( */}
            {!dashboardsLoading && filteredDashboards.length === 0 && (
              <div className="flex flex-col items-center justify-center p-10 bg-gray-50 rounded-lg mt-4 border border-dashed border-gray-300">
                <div className="text-gray-400 mb-4">
                  <IconTable size={48} />
                </div>
                <h3 className="text-gray-600 font-medium mb-2">
                  No assets found
                </h3>
              </div>
            )}
          </div>
        )}

      {/* Tabular View - only visible when activeTab === 'dashboard' and viewTab === 'tabular' */}
      {primaryActiveTab === "Dashboards" &&
        activeTab === "dashboard" &&
        viewTab === "tabular" && (
          <div className="mt-4" style={{ height: "auto", width: "100%" }}>
            <StyledDataGrid
              rows={dashboardRows}
              columns={dashboardColumns}
              loading={dashboardsLoading}
              rowHeight={45}
              columnHeaderHeight={50}
              initialState={{
                pagination: { paginationModel: { pageSize: 10 } },
              }}
              pageSizeOptions={[10, 25, 50]}
              autoHeight
              // checkboxSelection
              disableSelectionOnClick
              disableRowSelectionOnClick
            // onRowSelectionModelChange={(newSelectionModel) => {
            //   // Update the selectedDashboards state
            //   setSelectedDashboards(newSelectionModel);
            // }}
            // selectionModel={selectedDashboards}
            />
          </div>
        )}

      {show && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
          <div className="bg-white rounded shadow-xl w-2/3 2xl:w-5/12 max-h-[80vh] overflow-y-auto transition-transform transform duration-300">
            <div className="px-6 py-4 flex justify-between items-center border-b">
              <h3 className="text-lg font-semibold text-gray-800">
                Save Dashboard Info
              </h3>
              <button
                className="text-gray-400 hover:text-gray-500"
                onClick={handleDashboardModalClose}
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
            <div className="px-6 py-4 pb-[60px]">
              <form className="space-y-6">
                {!isDashboardEdit && (
                  <div className="shadow-sm border border-gray-100 rounded-t-lg">
                    {/* Header Section - Gray Background */}
                    <div className="bg-gray-50 p-4 rounded-t-lg text-black border-b border-gray-100">
                      <div className="flex items-center">
                        <h3 className="text-lg font-medium">
                          Select a platform
                        </h3>
                      </div>
                    </div>

                    {/* Body Section - White Background */}
                    <div className="bg-white p-6 rounded-b-lg">
                      <div className="grid grid-cols-1 gap-6">
                        <div>
                          <label
                            htmlFor="platformSelect"
                            className="text-gray-700"
                          >
                            Select Platform
                          </label>
                          <div className="mt-2">
                            <Select
                              id="platformSelect"
                              options={platformOptions}
                              value={
                                platformOptions.find(
                                  (option) => option.value === selectedPlatform
                                ) || null
                              }
                              onChange={handlePlatformChange}
                              placeholder="Select a platform"
                              isSearchable={false}
                              className="react-select-container"
                              classNamePrefix="react-select"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPlatform === "DOMO" && (
                  <div className="space-y-8">
                    {/* Dashboard Information Section */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                      {/* Header */}
                      <div className="bg-gray-50 p-4 rounded-t-lg text-black">
                        <div className="flex items-center">
                          <h3 className="text-lg font-medium">
                            Connect Your Dashboard
                          </h3>
                        </div>
                        <p className="text-sm text-gray-700">
                          Enter the dashboard details to connect with your
                          dashboard.
                        </p>
                      </div>

                      <div className="p-6 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Account selector (DOMO) */}
                          <div>
                            <label className="text-gray-700 font-medium">
                              Account <span className="text-red-500">*</span>
                            </label>
                            <Select
                              id="domoAccountSelect"
                              options={accountOptions}
                              value={selectedAccount}
                              onChange={(opt) => setSelectedAccount(opt)}
                              placeholder="Select an account"
                              className="react-select-container mt-2"
                              classNamePrefix="react-select"
                              isClearable
                            />
                            <p className="text-red-500 text-xs mt-1">
                              {formError.selectedAccount}
                            </p>
                          </div>

                          <div>
                            <label
                              className="text-gray-700 font-medium"
                              htmlFor="dashboardName"
                            >
                              Dashboard Name{" "}
                              <span className="text-red-500 font-bold">*</span>
                            </label>
                            <input
                              type="text"
                              name="dashboardName"
                              id="dashboardName"
                              value={dashboardName}
                              onChange={handleChangeDashboardName}
                              className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border 
              border-gray-200 rounded focus:border-${selectedColor}-400 
              focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                              placeholder="Enter dashboard name"
                            />
                            <p className="text-red-500 text-xs mt-1">
                              {formError.dashboardName}
                            </p>
                          </div>

                          <div>
                            <label
                              className="text-gray-700 font-medium"
                              htmlFor="embedId"
                            >
                              Embed ID{" "}
                              <span className="text-red-500 font-bold">*</span>
                            </label>
                            <input
                              type="text"
                              name="embedId"
                              id="embedId"
                              value={dashboardEmbedId}
                              onChange={handleChangeDashboardEmbedId}
                              className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border 
              border-gray-200 rounded focus:border-${selectedColor}-400 
              focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                              placeholder="Enter embed ID"
                            />
                            <p className="text-red-500 text-xs mt-1">
                              {formError.dashboardEmbedId}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Trusted Attribute Section */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                          <h3 className="text-lg font-medium text-gray-700">
                            Trusted Attribute Filtering
                          </h3>
                        </div>

                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="trustedAttribute"
                            checked={isTrustedChecked}
                            onChange={() =>
                              setIsTrustedChecked((prev) => !prev)
                            }
                            className="h-5 w-5 text-blue-500 border-gray-300 rounded focus:ring-blue-400"
                          />
                          <label
                            htmlFor="trustedAttribute"
                            className="ml-2 block text-sm font-medium text-gray-700"
                          >
                            Enable filtering
                          </label>
                        </div>
                      </div>

                      {isTrustedChecked && (
                        <div className="space-y-6 mt-4 animate-fadeIn">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <label
                                className="text-gray-700 font-medium"
                                htmlFor="trustedAttributeColumnName"
                              >
                                Filter By Column{" "}
                                <span className="text-red-500 font-bold">
                                  *
                                </span>
                              </label>
                              <input
                                type="text"
                                name="trustedAttributeColumnName"
                                id="trustedAttributeColumnName"
                                value={trustedAttributeColumnName}
                                onChange={(e) =>
                                  setTrustedAttributeColumnName(e.target.value)
                                }
                                className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border 
                  border-gray-200 rounded focus:border-${selectedColor}-400 
                  focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                                placeholder="Enter column name"
                              />
                              <p className="text-red-500 text-xs mt-1">
                                {formError.trustedAttributeColumnName}
                              </p>
                            </div>

                            <div>
                              <label
                                className="text-gray-700 font-medium"
                                htmlFor="trustedAttributeValue"
                              >
                                Trusted Attribute{" "}
                                <span className="text-red-500 font-bold">
                                  *
                                </span>
                              </label>
                              <select
                                id="trustedAttributeValue"
                                value={trustedAttributeValue}
                                onChange={(e) =>
                                  setTrustedAttributeValue(e.target.value)
                                }
                                className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border 
                  border-gray-200 rounded focus:border-${selectedColor}-400 
                  focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                              >
                                <option value="">Select an attribute</option>
                                <option value="email">Email</option>
                                <option value="job_title">Job Title</option>
                                <option value="department">Department</option>
                                <option value="location">Location</option>
                              </select>
                              <p className="text-red-500 text-xs mt-1">
                                {formError.trustedAttributeValue}
                              </p>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between">
                              <label className="text-gray-700 font-medium">
                                Exclude Users
                              </label>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                {excludeUsers.length} selected
                              </span>
                            </div>
                            <Select
                              className="mt-2 block w-full"
                              closeMenuOnSelect={false}
                              onChange={handleExcludeUsersSelect}
                              isMulti
                              options={userList}
                              value={excludeUsers}
                              placeholder="Select users to exclude"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* ─────────── Enable Embed AI ─────────── */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100 mb-8 relative">
                      <div className="flex items-center justify-between p-4">
                        <h3 className="text-lg font-medium text-gray-700">
                          Enable Embed AI
                        </h3>

                        {/* <input
                                                    type="checkbox"
                                                    className="h-5 w-5 text-blue-500 border-gray-300 rounded focus:ring-blue-400"

                                                /> */}
                        <input
                          type="checkbox"
                          checked={isAiEnabled}
                          onChange={(e) => {
                            const on = e.target.checked;
                            setIsAiEnabled(on);
                            if (!on) resetAiFields(); // wipe when turned OFF
                          }}
                          className="absolute left-1/2 -translate-x-1/2 w-full h-full peer appearance-none rounded-md"
                        />
                        <span
                          className="w-10 h-5 flex items-center flex-shrink-0 ml-2 p-0.5 bg-gray-300 rounded-full duration-300 ease-in-out
         peer-checked:bg-blue-400 after:w-4 after:h-4 after:bg-white after:rounded-full after:shadow-md
         after:duration-300 peer-checked:after:translate-x-5 cursor-pointer after:content-[''] after:inline-block"
                        ></span>
                      </div>
                    </div>

                    {isAiEnabled && <EnableAI />}
                  </div>
                )}

                {selectedPlatform === "PowerBi" && (
                  <>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                      {/* Header */}
                      <div className="bg-gray-50 p-4 rounded-t-lg text-black">
                        <div className="flex items-center">
                          <h3 className="text-lg font-medium">
                            Connect Your Dashboard
                          </h3>
                        </div>
                        <p className="text-sm text-gray-700">
                          Enter the dashboard details to connect with your
                          dashboard.
                        </p>
                      </div>

                      <div className="p-6 space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                          {/* Account selector (Power BI) */}
                          <div>
                            <label className="text-gray-700 font-medium">
                              Account <span className="text-red-500">*</span>
                            </label>
                            <Select
                              id="pbiAccountSelect"
                              options={accountOptions}
                              value={selectedAccount}
                              onChange={(opt) => setSelectedAccount(opt)}
                              placeholder="Select an account"
                              className="react-select-container mt-2"
                              classNamePrefix="react-select"
                              isClearable
                            />
                            <p className="text-red-500 text-xs mt-1">
                              {formError.selectedAccount}
                            </p>
                          </div>

                          <div>
                            <label
                              htmlFor="powerbiDashboardName"
                              className="text-gray-700 "
                            >
                              Dashboard Name{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="powerbiDashboardName"
                              id="powerbiDashboardName"
                              value={powerbiDashboardName}
                              onChange={handleChangePowerbiValues}
                              className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                              placeholder="Dashboard Name"
                            />
                            <p className="text-red-500 text-xs mt-1">
                              {formError.powerbiDashboardName}
                            </p>
                          </div>
                          <div>
                            <label
                              htmlFor="reportId"
                              className="text-gray-700 "
                            >
                              Report Id <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="reportId"
                              id="reportId"
                              value={reportId}
                              onChange={handleChangePowerbiValues}
                              className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                              placeholder="Report Id"
                            />
                            <p className="text-red-500 text-xs mt-1">
                              {formError.reportId}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="workspaceId"
                              className="text-gray-700 "
                            >
                              Workspace Id{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="workspaceId"
                              id="workspaceId"
                              value={workspaceId}
                              onChange={handleChangePowerbiValues}
                              className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                              placeholder="Workspace Id"
                            />
                            <p className="text-red-500 text-xs mt-1">
                              {formError.workspaceId}
                            </p>
                          </div>
                          <div>
                            <label className="text-gray-700 ">
                              Type <span className="text-red-500">*</span>
                            </label>
                            <div className="flex items-center space-x-4 mt-4">
                              <div className="flex items-center">
                                <input
                                  type="radio"
                                  id="groupTypeClosedGroup"
                                  name="groupType"
                                  value="ClosedGroup"
                                  checked={isClosedGroup}
                                  onChange={(e) => {
                                    setIsDynamicGroup(false);
                                    setIsClosedGroup(true);
                                    handleReportTypeChange(e);
                                  }}
                                  className="h-4 w-4 text-blue-500 border-gray-300"
                                  disabled={isDashboardEdit && isDynamicGroup}
                                />
                                <label
                                  htmlFor="groupTypeClosedGroup"
                                  className="ml-2 block text-sm text-gray-700"
                                >
                                  Single Role
                                </label>
                              </div>
                              <div className="flex items-center">
                                <input
                                  type="radio"
                                  id="groupTypeDynamicGroup"
                                  name="groupType"
                                  value="DynamicGroup"
                                  checked={isDynamicGroup}
                                  onChange={(e) => {
                                    setIsDynamicGroup(true);
                                    setIsClosedGroup(false);
                                    handleReportTypeChange(e);
                                  }}
                                  className="h-4 w-4 text-blue-500 border-gray-300"
                                  disabled={isDashboardEdit && isClosedGroup}
                                />
                                <label
                                  htmlFor="groupTypeDynamicGroup"
                                  className="ml-2 block text-sm text-gray-700"
                                >
                                  Dynamic Role
                                </label>
                              </div>
                            </div>
                            <p className="text-red-500 text-xs mt-1">
                              {formError.groupType}
                            </p>
                          </div>
                        </div>

                        {isClosedGroup && (
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="dashboardRole"
                                className="text-gray-700 "
                              >
                                Input Role{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="text"
                                name="dashboardRole"
                                id="dashboardRole"
                                value={dashboardRole}
                                onChange={handleChangePowerbiValues}
                                className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                                placeholder="Role"
                              />
                              <p className="text-red-500 text-xs mt-1">
                                {formError.dashboardRole}
                              </p>
                            </div>
                          </div>
                        )}

                        {isDynamicGroup && (
                          <>
                            {/* {isDashboardEdit && (
                              <div className="mb-4">
                                <label className="text-gray-700 ">
                                  Roles Mapping Already Saved. Upload again to
                                  Re-map the roles
                                  <span className="text-red-500">*</span>
                                </label>
                              </div>
                            )} */}

                            {isDashboardEdit && (
                              <div className="mb-4">
                                <span className="text-gray-700">
                                  Roles Mapping Already Saved. Upload again to re-map the roles.
                                </span>
                                <div className="mt-2">
                                  <span className="text-gray-600 text-sm">
                                    To see the mapped data,{" "}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        downloadPowerbiRoles(
                                          dashboardEditId,
                                          `${powerbiDashboardName || "roles"}.xlsx`
                                        )
                                      }
                                      className={`text-${selectedColor}-600 hover:text-${selectedColor}-700 underline font-medium`}
                                    >
                                      click here
                                    </button>
                                  </span>
                                </div>
                              </div>
                            )}
                            <div className="px-2 py-2 w-2/3">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Download Template
                                </label>
                                <button
                                  className={`bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white font-medium py-2 px-4 rounded text-sm`}
                                  onClick={(e) => handleExport(e)}
                                >
                                  Download
                                </button>
                                <p className="text-sm text-gray-600 mt-4 italic">
                                  Note: Please download the template and do not
                                  remove the first entry in the Excel sheet.
                                  Removing it may result in incorrect data
                                  import.
                                </p>
                              </div>
                              <div className="mb-4 mt-5">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Upload an Excel Sheet
                                </label>
                                <div
                                  className={`mt-1 flex justify-between items-center px-4 py-2 bg-${selectedColor}-50 rounded-md`}
                                >
                                  <span className="text-sm text-gray-500">
                                    {excel ? excel.name : "No file chosen"}
                                  </span>
                                  <label
                                    className={`cursor-pointer bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white font-medium py-1 px-3 rounded text-sm`}
                                  >
                                    Choose file
                                    <input
                                      type="file"
                                      className="hidden"
                                      name="bulkImport"
                                      id="bulkImport"
                                      onChange={(e) =>
                                        readExcel(e.target.files[0])
                                      }
                                      accept=".xlsx,.xls"
                                    />
                                  </label>
                                </div>
                                <p className="text-red-500 text-xs mt-1">
                                  {formError.FileNotFound}
                                </p>
                                {formError.InvalidData && (
                                  <>
                                    <p className="text-red-500 text-xs mt-1">
                                      Kindly check if the below mentioned
                                      columns are null.
                                    </p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {missingColumns.map((column, index) => (
                                        <span
                                          key={index}
                                          className="px-2 py-1 text-xs font-medium text-white bg-red-500 rounded-full"
                                        >
                                          {column}
                                        </span>
                                      ))}
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* ─────────── Enable Embed AI ─────────── */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100 mb-8 relative">
                      <div className="flex items-center justify-between p-4">
                        <h3 className="text-lg font-medium text-gray-700">
                          Enable Embed AI
                        </h3>

                        {/* <input
                                                    type="checkbox"
                                                    className="h-5 w-5 text-blue-500 border-gray-300 rounded focus:ring-blue-400"

                                                /> */}
                        <input
                          type="checkbox"
                          checked={isAiEnabled}
                          onChange={(e) => {
                            const on = e.target.checked;
                            setIsAiEnabled(on);
                            if (!on) resetAiFields(); // wipe when turned OFF
                          }}
                          className="absolute left-1/2 -translate-x-1/2 w-full h-full peer appearance-none rounded-md"
                        />
                        <span
                          className="w-10 h-5 flex items-center flex-shrink-0 ml-2 p-0.5 bg-gray-300 rounded-full duration-300 ease-in-out
         peer-checked:bg-blue-400 after:w-4 after:h-4 after:bg-white after:rounded-full after:shadow-md
         after:duration-300 peer-checked:after:translate-x-5 cursor-pointer after:content-[''] after:inline-block"
                        ></span>
                      </div>
                    </div>

                    {isAiEnabled && <EnableAI />}
                  </>
                )}

                {selectedPlatform === "Tableau" && (
                  <>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                      {/* Header */}
                      <div className="bg-gray-50 p-4 rounded-t-lg text-black">
                        <div className="flex items-center">
                          <h3 className="text-lg font-medium">
                            Connect Your Dashboard
                          </h3>
                        </div>
                        <p className="text-sm text-gray-700">
                          Enter the dashboard details to connect with your
                          dashboard.
                        </p>
                      </div>

                      <div className="p-6 space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                          {/* Account selector (Power BI) */}
                          <div>
                            <label className="text-gray-700 font-medium">
                              Account <span className="text-red-500">*</span>
                            </label>
                            <Select
                              id="pbiAccountSelect"
                              options={accountOptions}
                              value={selectedAccount}
                              onChange={(opt) => setSelectedAccount(opt)}
                              placeholder="Select an account"
                              className="react-select-container mt-2"
                              classNamePrefix="react-select"
                              isClearable
                            />
                            <p className="text-red-500 text-xs mt-1">
                              {formError.selectedAccount}
                            </p>
                          </div>

                          <div>
                            <label
                              htmlFor="tableauDashboardName"
                              className="text-gray-700 "
                            >
                              Dashboard Name{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="tableauDashboardName"
                              id="tableauDashboardName"
                              value={tableauDashboardName}
                              onChange={handleChangeTableauValues}
                              className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                              placeholder="Dashboard Name"
                            />
                            <p className="text-red-500 text-xs mt-1">
                              {formError.tableauDashboardName}
                            </p>
                          </div>
                          <div>
                            <label
                              htmlFor="tableauDashboardEmbedLink"
                              className="text-gray-700 "
                            >
                              Embed Link <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="embedLink"
                              id="tableauDashboardEmbedLink"
                              value={tableauDashboardEmbedLink}
                              onChange={handleChangeTableauValues}
                              className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                              placeholder="Embed Link"
                            />
                            <p className="text-red-500 text-xs mt-1">
                              {formError.tableauDashboardEmbedLink}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                          <h3 className="text-lg font-medium text-gray-700">
                            Trusted Attribute Filtering
                          </h3>
                        </div>

                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="tableauTrustedAttribute"
                            checked={isTableauTrustedChecked}
                            onChange={() =>
                              setIsTableauTrustedChecked((prev) => !prev)
                            }
                            className="h-5 w-5 text-blue-500 border-gray-300 rounded focus:ring-blue-400"
                          />
                          <label
                            htmlFor="trustedAttribute"
                            className="ml-2 block text-sm font-medium text-gray-700"
                          >
                            Enable filtering
                          </label>
                        </div>
                      </div>

                      {isTableauTrustedChecked && (
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="trustedAttributeColumnName"
                              className="text-gray-700 "
                            >
                              Filter By <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="trustedAttributeColumnName"
                              id="trustedAttributeColumnName"
                              value={tableauTrustedAttributeColumnName}
                              onChange={(e) =>
                                setTableauTrustedAttributeColumnName(
                                  e.target.value
                                )
                              }
                              className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                              placeholder="Enter Column Name..."
                            />
                            <p className="text-red-500 text-xs mt-1">
                              {formError.tableauTrustedAttributeColumnName}
                            </p>
                          </div>
                          <div>
                            <label
                              htmlFor="trustedAttributeValue"
                              className="text-gray-700 "
                            >
                              Trusted Attribute{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <select
                              id="trustedAttributeValue"
                              value={tableauTrustedAttributeValue}
                              onChange={(e) =>
                                setTableauTrustedAttributeValue(e.target.value)
                              }
                              className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                            >
                              <option value="email">Email</option>
                              <option value="job_title">Job Title</option>
                              <option value="department">Department</option>
                              <option value="location">Location</option>
                            </select>
                            <p className="text-red-500 text-xs mt-1">
                              {formError.tableauTrustedAttributeValue}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* ─────────── Enable Embed AI ─────────── */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100 mb-8 relative">
                      <div className="flex items-center justify-between p-4">
                        <h3 className="text-lg font-medium text-gray-700">
                          Enable Embed AI
                        </h3>

                        <input
                          type="checkbox"
                          checked={isAiEnabled}
                          onChange={(e) => {
                            const on = e.target.checked;
                            setIsAiEnabled(on);
                            if (!on) resetAiFields(); // wipe when turned OFF
                          }}
                          className="absolute left-1/2 -translate-x-1/2 w-full h-full peer appearance-none rounded-md"
                        />
                        <span
                          className="w-10 h-5 flex items-center flex-shrink-0 ml-2 p-0.5 bg-gray-300 rounded-full duration-300 ease-in-out
         peer-checked:bg-blue-400 after:w-4 after:h-4 after:bg-white after:rounded-full after:shadow-md
         after:duration-300 peer-checked:after:translate-x-5 cursor-pointer after:content-[''] after:inline-block"
                        ></span>
                      </div>
                    </div>

                    {isAiEnabled && <EnableAI />}
                  </>
                )}
              </form>
            </div>
            <div className="flex justify-end px-6 py-4 border-t mt-4 gap-4">
              <button
                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                onClick={handleDashboardModalClose}
              >
                Cancel
              </button>
              <button
                className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                onClick={() => {
                  if (selectedPlatform === "DOMO") {
                    isDashboardEdit ? updateDashboard() : saveDashboardInfo();
                  } else if (selectedPlatform === "PowerBi") {
                    isDashboardEdit
                      ? updatePowerbiDashboard()
                      : savePowerbiDashboardInfo();
                  } else if (selectedPlatform === "Tableau") {
                    isDashboardEdit
                      ? updateTableauDashboard()
                      : saveTableauDashboardInfo();
                  }
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Share Modal */}
      {shareModalShow && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
          <div className="bg-white rounded shadow-xl w-2/3 2xl:w-5/12 max-h-[80vh] transition-transform transform duration-300 flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 flex justify-between items-center border-b sticky top-0 bg-white z-10">
              <h2 className="text-lg font-semibold text-gray-800">
                Share {deleteDashboardObj?.dashboard_name}
              </h2>
              <button
                className="text-gray-400 hover:text-gray-500"
                onClick={() => handleShareCancel()}
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            {/* Search Input */}
            <div className="px-6 py-4 border-b sticky top-[48px] bg-white z-10">
              <input
                type="text"
                name="searchUsers"
                onChange={(e) => setUserSearch(e.target.value)}
                value={userSearch}
                className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                placeholder="Filter By Name..."
                id="searchUsers"
              />
            </div>

            {/* Scrollable Content */}
            <div className="p-4 overflow-y-auto max-h-[calc(80vh-144px)]">
              <form className="space-y-4">
                <div>
                  <div className="text-gray-700  mb-2">Shared with</div>
                  <ul className="space-y-2">
                    {userDetails
                      .filter(
                        (x) =>
                          x.filter_id != null &&
                          x.first_name
                            .toLowerCase()
                            .includes(userSearch.toLowerCase())
                      )
                      .map((user, index) => (
                        <li
                          key={index}
                          className="flex justify-between items-start p-2 border rounded"
                        >
                          <div className="mx-2">
                            <p className="text-sm font-semibold mb-1">
                              {user.first_name + " " + user.last_name}
                            </p>
                            <p className="text-xs text-gray-600">
                              {user.work_email}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="text-red-500 hover:text-red-700 my-2 mx-2"
                            onClick={() => handleRemoveUser(user.id)}
                          >
                            <AiOutlineMinusCircle size={20} />
                          </button>
                        </li>
                      ))}
                    {groupDetails
                      .filter(
                        (x) =>
                          x.dashboard_info_id != null &&
                          x.name
                            .toLowerCase()
                            .includes(userSearch.toLowerCase())
                      )
                      .map((group, index) => (
                        <li
                          key={index}
                          className="flex justify-between items-start p-2 border rounded"
                        >
                          <div className="mx-2">
                            <p className="text-sm font-semibold mb-1">
                              {group.name}
                            </p>
                            <p className="text-xs text-gray-600">Group</p>
                          </div>
                          <button
                            type="button"
                            className="text-red-500 hover:text-red-700 my-2 mx-2"
                            onClick={() => handleRemoveGroup(group)}
                          >
                            <AiOutlineMinusCircle size={20} />
                          </button>
                        </li>
                      ))}
                    {!userDetails.filter(
                      (x) =>
                        x.filter_id != null &&
                        x.first_name
                          .toLowerCase()
                          .includes(userSearch.toLowerCase())
                    ).length &&
                      !groupDetails.filter(
                        (g) =>
                          g.dashboard_info_id != null &&
                          g.name
                            .toLowerCase()
                            .includes(userSearch.toLowerCase())
                      ).length && (
                        <li className="p-2 border rounded text-gray-600">
                          No users found
                        </li>
                      )}
                  </ul>
                </div>

                <div>
                  <div className="text-gray-700  mb-2">
                    Share with Additional People/Groups
                  </div>
                  <ul className="space-y-2">
                    {userDetails
                      .filter(
                        (x) =>
                          x.filter_id == null &&
                          x.first_name
                            .toLowerCase()
                            .includes(userSearch.toLowerCase())
                      )
                      .map((user, index) => (
                        <li
                          key={index}
                          className="flex justify-between items-start p-2 border rounded"
                        >
                          <div className="mx-2">
                            <p className="text-sm font-semibold mb-1">
                              {user.first_name + " " + user.last_name}
                            </p>
                            <p className="text-xs text-gray-600">
                              {user.work_email}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="text-blue-500 hover:text-blue-700 my-2 mx-2"
                            onClick={() => handleShare(user)}
                          >
                            <AiOutlinePlusCircle size={20} />
                          </button>
                        </li>
                      ))}
                    {groupDetails
                      .filter(
                        (g) =>
                          g.dashboard_info_id == null &&
                          g.name
                            .toLowerCase()
                            .includes(userSearch.toLowerCase())
                      )
                      .map((group, index) => (
                        <li
                          key={index}
                          className="flex justify-between items-start p-2 border rounded"
                        >
                          <div className="mx-2">
                            <p className="text-sm font-semibold mb-1">
                              {group.name}
                            </p>
                            <p className="text-xs text-gray-600">Group</p>
                          </div>
                          <button
                            type="button"
                            className="text-blue-500 hover:text-blue-700 my-2 mx-2"
                            onClick={() => handleGroupShare(group)}
                          >
                            <AiOutlinePlusCircle size={20} />
                          </button>
                        </li>
                      ))}
                    {!userDetails.filter(
                      (x) =>
                        x.filter_id == null &&
                        x.first_name
                          .toLowerCase()
                          .includes(userSearch.toLowerCase())
                    ).length &&
                      !groupDetails.filter(
                        (g) =>
                          g.dashboard_info_id == null &&
                          g.name
                            .toLowerCase()
                            .includes(userSearch.toLowerCase())
                      ).length && (
                        <li className="p-2 border rounded text-gray-600">
                          No users found
                        </li>
                      )}
                  </ul>
                </div>
              </form>
            </div>

            {/* Footer */}
            <div className="flex justify-end border-t border-gray-200 p-4 sticky bottom-0 bg-white z-10">
              <button
                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                onClick={() => handleShareCancel()}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}

      {deleteModalShow && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300 z-50">
          <div className="bg-white rounded-lg shadow-xl w-1/2 2xl:w-1/3 transition-transform transform duration-300">
            <div className="px-6 py-4 flex justify-between items-center border-b">
              <h3 className="text-lg font-semibold text-gray-800">
                Delete Dashboard
              </h3>
              <button
                className="text-gray-400 hover:text-gray-500"
                onClick={() => {
                  setDeleteModalShow(false);
                  setDeleteDashboardObj(null);
                }}
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
            <div className="px-6 py-4">
              <p className="text-center text-gray-700 text-sm">
                Are you sure you want to delete{" "}
                {deleteDashboardObj
                  ? `"${deleteDashboardObj.dashboard_name}"`
                  : ""}{" "}
                dashboard?
              </p>
            </div>
            <div className="px-6 py-4 border-t flex justify-end space-x-5">
              <button
                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                onClick={() => {
                  setDeleteModalShow(false);
                  setDeleteDashboardObj(null);
                }}
              >
                Cancel
              </button>

              <button
                className="inline-flex justify-center items-center rounded bg-red-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 cursor-pointer"
                onClick={() =>
                  deleteDashboard(
                    deleteDashboardObj.id,
                    deleteDashboardObj.dashboard_name
                  )
                }
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Dashboards;
