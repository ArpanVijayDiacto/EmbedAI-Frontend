

import React, { useState, useEffect, useContext } from "react";
import PowerBi from "../../assets/powerbi.png";
import tableau from "../../assets/tableau.png";
import Domo from "../../assets/domo.png";
import Snowflake from "../../assets/snowflake.png";
import MySQL from "../../assets/mysqllogo3.png";
import MsSQL from "../../assets/MsSql.png";
import Lakehouse from "../../assets/lakehouse.png";
import Excel from "../../assets/excel.png";
import { FiEdit, FiPlus, FiShare2, FiTrash2, FiEye } from "react-icons/fi";
import { GrConfigure } from "react-icons/gr";
import ConfigureWrench from "../../assets/Configure.png";
import { useCookies } from "react-cookie";
import jwt_decode from "jwt-decode";
import axios from "axios";
import { baseURL } from "../../constants.js";
import { HiOutlineEye, HiOutlineEyeOff } from "react-icons/hi";
import toast, { Toaster } from "react-hot-toast";
import { useTheme } from "../../ThemeContext.jsx"; // Import useTheme
import { BiNetworkChart } from "react-icons/bi";
import { TbDatabase } from "react-icons/tb";
import { FeatureContext } from "../../context/FeatureContext.jsx";
import Select from "react-select";
import DeleteConfigs from "./DeleteConfigs.jsx";


const Configure = () => {
    const { selectedColor } = useTheme();

    // -------------OLD VERSION FUNCTIONS AND STATES-------------------------
    const [editMode, setEditMode] = useState(false);
    const [saveUpdate, setSaveUpdate] = useState(false);
    const [savePowerbiUpdate, setSavePowerbiUpdate] = useState(false);
    const [saveTableauUpdate, setSaveTableauUpdate] = useState(false);
    const [orgUrl, setOrgURL] = useState("");
    const [clientId, setClientId] = useState("");
    const [clientSecret, setClientSecret] = useState("");
    const [powerbiClientId, setPowerbiClientId] = useState("");
    const [powerbiClientSecret, setPowerbiClientSecret] = useState("");
    const [powerbiTenantId, setPowerbiTenantId] = useState("");
    const [tableauClientId, setTableauClientId] = useState("");
    const [tableauSecretId, setTableauSecretId] = useState("");
    const [tableauSecretValue, setTableauSecretValue] = useState("");
    const [tableauUsername, setTableauUsername] = useState("");
    const [cookies, setCookie] = useCookies(["auth"]);
    const [formError, setFormError] = useState({});
    const [clientIdVisibility, setClientIdVisibility] = useState(false);
    const [clientSecretVisibility, setClientSecretVisibility] = useState(false);
    const [powerbiClientIdVisibility, setPowerbiClientIdVisibility] =
        useState(false);
    const [powerbiClientSecretVisibility, setPowerbiClientSecretVisibility] =
        useState(false);
    const [tenantIdVisibility, setTenantIdVisibility] = useState(false);
    const [tableauSecretIdVisibility, setTableauSecretIdVisibility] =
        useState(false);
    const [tableauClientIdVisibility, setTableauClientIdVisibility] =
        useState(false);
    const [tableauSecretValueVisibility, setTableauSecretValueVisibility] =
        useState(false);
    const [adminUsernameVisibility, setAdminUsernameVisibility] = useState(false);
    const [hasDomo, setHasDomo] = useState(false);
    const [hasTableau, setHasTableau] = useState(false);
    const [hasPowerBI, setHasPowerBI] = useState(false);

    /* ─── SNOWFLAKE-ONLY STATE START ──────────────────────── */
    const [saveSnowflakeUpdate, setSaveSnowflakeUpdate] = useState(false);
    const [snowUsername, setSnowUsername] = useState("");
    const [snowPassword, setSnowPassword] = useState("");
    const [snowAccountId, setSnowAccountId] = useState("");
    const [snowConfigId, setSnowConfigId] = useState(null); // returned id for PUT
    const [snowUsernameVisibility, setSnowUsernameVisibility] = useState(false);
    const [snowPasswordVisibility, setSnowPasswordVisibility] = useState(false);
    const [snowAccountIdVisibility, setSnowAccountIdVisibility] = useState(false);
    /* ─── SNOWFLAKE-ONLY STATE END ────────────────────────── */

    /* ─── MYSQL-ONLY STATE START ──────────────────────── */
    const [saveMysqlUpdate, setSaveMysqlUpdate] = useState(false);
    const [mysqlUsername, setMysqlUsername] = useState("");
    const [mysqlPassword, setMysqlPassword] = useState("");
    const [mysqlHost, setMysqlHost] = useState("");
    const [mysqlConfigId, setMysqlConfigId] = useState(null); // returned id for PUT

    const [mysqlUsernameVisibility, setMysqlUsernameVisibility] = useState(false);
    const [mysqlPasswordVisibility, setMysqlPasswordVisibility] = useState(false);
    const [mysqlHostVisibility, setMysqlHostVisibility] = useState(false);
    /* ─── MYSQL-ONLY STATE END ────────────────────────── */

    /* ─── MSSQL-ONLY STATE START ──────────────────────── */
    const [saveMssqlUpdate, setSaveMssqlUpdate] = useState(false);
    const [mssqlUsername, setMssqlUsername] = useState("");
    const [mssqlPassword, setMssqlPassword] = useState("");
    const [mssqlServer, setMssqlServer] = useState(""); // server_name
    const [mssqlConfigId, setMssqlConfigId] = useState(null);

    const [mssqlUsernameVisibility, setMssqlUsernameVisibility] = useState(false);
    const [mssqlPasswordVisibility, setMssqlPasswordVisibility] = useState(false);
    const [mssqlServerVisibility, setMssqlServerVisibility] = useState(false);
    /* ─── MSSQL-ONLY STATE END ────────────────────────── */

    /* ─── LAKEHOUSE-ONLY STATE START ──────────────────────── */
    const [saveLakehouseUpdate, setSaveLakehouseUpdate] = useState(false);
    const [lhAzureClientId, setLhAzureClientId] = useState("");
    const [lhAzureClientSecret, setLhAzureClientSecret] = useState("");
    // const [lhAzureTenantId, setLhAzureTenantId] = useState("");
    const [lhSqlServer, setLhSqlServer] = useState("");
    const [lhSqlDatabase, setLhSqlDatabase] = useState("");
    const [lhConfigId, setLhConfigId] = useState(null);

    const [lhAzureClientIdVisibility, setLhAzureClientIdVisibility] =
        useState(false);
    const [lhAzureClientSecretVisibility, setLhAzureClientSecretVisibility] =
        useState(false);
    // const [lhAzureTenantIdVisibility, setLhAzureTenantIdVisibility] =
    //   useState(false);
    const [lhSqlServerVisibility, setLhSqlServerVisibility] = useState(false);
    const [lhSqlDatabaseVisibility, setLhSqlDatabaseVisibility] = useState(false);
    /* ─── LAKEHOUSE-ONLY STATE END ────────────────────────── */

    const featureObject = useContext(FeatureContext);

    const [hasSnowflake, setHasSnowflake] = useState(false);
    // const [platformFlag, setPlatformFlag] = useState(null);

    let decoded = {};

    const primaryTabMapping = {
        Embed: "BiPlatforms",
        "AI Chat": "Databases",
    };

    const primaryTabReverseMapping = {
        BiPlatforms: "Embed",
        Databases: "AI Chat",
    };

    const [primaryActiveTab, setPrimaryActiveTab] = useState(null);

    const [activeTab, setActiveTab] = useState(null);

    const [draft, setDraft] = useState({
        DOMO: { clientId: "", clientSecret: "", accountName: "" },
        PowerBi: { clientId: "", clientSecret: "", tenantId: "", accountName: "" },
        Tableau: { clientId: "", secretId: "", secretValue: "", username: "", accountName: "" },
        Snowflake: { username: "", password: "", accountId: "" },
        MySQL: { username: "", password: "", host: "" },
        MSSQL: { username: "", password: "", server: "" },
        Lakehouse: { azureClientId: "", azureClientSecret: "", sqlServer: "", sqlDatabase: "" },
    });


    // Created-on timestamps per connector
    const [domoCreatedOn, setDomoCreatedOn] = useState(null);
    const [powerbiCreatedOn, setPowerbiCreatedOn] = useState(null);
    const [tableauCreatedOn, setTableauCreatedOn] = useState(null);



    // If you also want it for datasets, add these too:
    const [snowflakeCreatedOn, setSnowflakeCreatedOn] = useState(null);
    const [mysqlCreatedOn, setMysqlCreatedOn] = useState(null);
    const [mssqlCreatedOn, setMssqlCreatedOn] = useState(null);
    const [lakehouseCreatedOn, setLakehouseCreatedOn] = useState(null);


    /* Multiple-config lists per platform */
    const [domoConfigs, setDomoConfigs] = useState([]);         // [{id, account_name, created_on, ...}]
    const [powerbiConfigs, setPowerbiConfigs] = useState([]);   // same
    const [tableauConfigs, setTableauConfigs] = useState([]);

    const [snowflakeConfigs, setSnowflakeConfigs] = useState([]); // [{id, username, account_id, created_at, ...}]
    const [mysqlConfigs, setMysqlConfigs] = useState([]);
    const [mssqlConfigs, setMssqlConfigs] = useState([]);
    const [lakehouseConfigs, setLakehouseConfigs] = useState([]);

    /* configId of the item currently being edited (set in openEditModal) */
    const [domoConfigId, setDomoConfigId] = useState(null);
    const [powerbiConfigId, setPowerbiConfigId] = useState(null);
    const [tableauConfigId, setTableauConfigId] = useState(null);
    // DB configId states already exist (snowConfigId, mysqlConfigId, mssqlConfigId, lhConfigId)

    // ---- Delete modal wiring ----
    const [deleteModal, setDeleteModal] = useState({
        open: false,
        kind: null,       // 'BI' | 'DB'
        platform: null,   // platform name
        configId: null,
    });

    const openDeleteModal = (kind, platform, id) => {
        setDeleteModal({ open: true, kind, platform, configId: id });
    };

    const closeDeleteModal = () => {
        setDeleteModal({ open: false, kind: null, platform: null, configId: null });
    };

    useEffect(() => {
        const [initialPrimaryActiveTab, valueObject] = Object.entries(
            featureObject
        ).filter(([_, value]) => value)[0];
        const [initialActiveTab, value] = Object.entries(valueObject).filter(
            ([key, value]) => value
        )[0];
        setPrimaryActiveTab(primaryTabMapping[initialPrimaryActiveTab]);
        setActiveTab(initialActiveTab);
        platformVisibility(initialActiveTab);
    }, []);
    // useEffect(() => {
    //   const decodedToken = localStorage.getItem("auth")
    //     ? jwt_decode(localStorage.getItem("auth"))
    //     : null;
    //   const flag = decodedToken.platformFlag;
    //   console.log("initialActiveTab", initialActiveTab);
    // }, []);

    const handleTabClick = (tabName) => {
        // console.log("secondary tab name", tabName);
        setActiveTab(tabName);
        setEditMode(false);

        if (primaryActiveTab === "Databases") {
            if (tabName === "Snowflake") getSnowflakeConfig();
            else if (tabName === "MySQL") getMysqlConfig();
            else if (tabName === "MSSQL") getMssqlConfig();
            else if (tabName === "Lakehouse") getLakehouseConfig();
        }

        if (primaryActiveTab === "BiPlatforms") {
            if (tabName === "DOMO") getClientInfoById();
            else if (tabName === "PowerBi") getPowerBiClientInfoById();
            else if (tabName === "Tableau") getTableauClientInfoById();
        }
    };
    const handlePrimaryTabClick = (tabName) => {
        setPrimaryActiveTab(tabName);
        setEditMode(false);
        const [activeTab, value] = Object.entries(
            featureObject[primaryTabReverseMapping[tabName]]
        ).filter(([key, value]) => value)[0];
        // choose default secondary tab for each primary tab
        if (tabName === "BiPlatforms") {
            //set the active based on what are available in featureObject
            setActiveTab(activeTab); // or first visible BI tab if you prefer
            if (activeTab === "DOMO") getClientInfoById();
            else if (activeTab === "PowerBi") getPowerBiClientInfoById();
            else if (activeTab === "Tableau") getTableauClientInfoById();
        } else if (tabName === "Databases") {
            setActiveTab(activeTab);
            if (activeTab === "Snowflake") getSnowflakeConfig();
            else if (activeTab === "MySQL") getMysqlConfig();
            else if (activeTab === "MSSQL") getMssqlConfig();
        }
    };



    const [isConfiguring, setIsConfiguring] = useState(false);

    // Which type of user sees which platforms

    function platformVisibility(activeTab) {
        if (activeTab === "PowerBi") {
            getPowerBiClientInfoById();
        } else if (activeTab === "DOMO") {
            getClientInfoById();
        } else if (activeTab === "Tableau") {
            getTableauClientInfoById();
        }
        if (activeTab === "Snowflake") {
            getSnowflakeConfig();
        } else if (activeTab === "MySQL") {
            getMysqlConfig();
        } else if (activeTab === "MSSQL") {
            getMssqlConfig();
        } else if (activeTab === "Lakehouse") {
            getLakehouseConfig();
        }
    }




    const getSnowflakeConfig = () => {
        const token = jwt_decode(cookies.auth);
        axios
            .get(`${baseURL}/getSnowflakeConfigById`, {
                data: { userDetails: { adminId: token.adminId } }, // keep as-is per your API
            })
            .then((res) => {
                const list = res.data?.snowflakeConfig ?? [];
                setSnowflakeConfigs(list);
                if (!list.length) {
                    setSaveSnowflakeUpdate(true);
                    setSnowflakeCreatedOn(null);
                } else {
                    // Keep single-state defaults for backwards compatibility
                    const cfg = list[0];
                    setSnowUsername(cfg.username || "");
                    setSnowPassword(cfg.password || "");
                    setSnowAccountId(cfg.account_id || "");
                    setSnowConfigId(cfg.id || null);
                    setSnowflakeCreatedOn(cfg.created_at || null);
                }
            })
            .catch((err) => {
                if (err.response?.status === 404) setSaveSnowflakeUpdate(true);
                else console.error(err);
            });
    };


    const saveSnowflakeCredentials = () => {
        const sfDraft = draft.Snowflake ?? {};
        const { username: sUser, password: sPass, accountId: sAcc } = sfDraft;

        if (!sUser || !sPass || !sAcc) {
            const err = {};
            if (!sUser) err.snowUsername = "Username is mandatory";
            if (!sPass) err.snowPassword = "Password is mandatory";
            if (!sAcc) err.snowAccountId = "Account ID is mandatory";
            setFormError(err);
            return;
        }

        setFormError({});
        const token = jwt_decode(cookies.auth);
        const body = {
            userDetails: {
                adminId: token.adminId,
                organisationId: token.organisationId,
            },
            username: sUser,
            password: sPass,
            accountId: sAcc,
            configId: snowConfigId,
        };

        const isNew = saveSnowflakeUpdate || isConfiguring;
        const request = isNew
            ? axios.post(`${baseURL}/saveSnowflakeConfiguration`, body)
            : axios.put(`${baseURL}/updateSnowflakeConfiguration`, body);

        request
            .then(() => {
                toast.success(isNew ? "Credentials Added Successfully" : "Credentials Updated Successfully");
                setEditMode(false);
                setIsConfiguring(false);
                setSaveSnowflakeUpdate(false);
                setSnowUsernameVisibility(false);
                setSnowPasswordVisibility(false);
                setSnowAccountIdVisibility(false);
                getSnowflakeConfig();
                closeModal();
            })
            .catch((error) => {
                if (error.response?.status === 409) {
                    setFormError({ duplicateSnowflakeData: error.response.data.error });
                } else toast.error("Something went wrong, please try again later");
            });
    };



    /* ─── SNOWFLAKE-ONLY END ────────────────────────── */

    /* ─── MYSQL-ONLY: GET ---------------------------------------------------- */

    const getMysqlConfig = () => {
        const token = jwt_decode(cookies.auth);
        axios
            .get(`${baseURL}/getMysqlConfigById`, {
                data: { userDetails: { userId: token.adminId } }, // keep your current shape
            })
            .then((res) => {
                const list = res.data?.mysqlConfig ?? [];
                setMysqlConfigs(list);
                if (!list.length) {
                    setSaveMysqlUpdate(true);
                    setMysqlCreatedOn(null);
                } else {
                    const cfg = list[0];
                    setMysqlUsername(cfg.username || "");
                    setMysqlPassword(cfg.password || "");
                    setMysqlHost(cfg.host || "");
                    setMysqlConfigId(cfg.id || null);
                    setMysqlCreatedOn(cfg.created_at || cfg.created_on || null);
                }
            })
            .catch((err) => {
                if (err.response?.status === 404) setSaveMysqlUpdate(true);
                else console.error(err);
            });
    };


    const saveMysqlCredentials = () => {
        const myDraft = draft.MySQL ?? {};
        const { username: mUser, password: mPass, host: mHost } = myDraft;

        if (!mUser || !mPass || !mHost) {
            const err = {};
            if (!mUser) err.mysqlUsername = "Username is mandatory";
            if (!mPass) err.mysqlPassword = "Password is mandatory";
            if (!mHost) err.mysqlHost = "Host is mandatory";
            setFormError(err);
            return;
        }

        setFormError({});

        const body = {
            username: mUser,
            password: mPass,
            host: mHost,
            configId: mysqlConfigId,
        };

        const isNew = saveMysqlUpdate || isConfiguring;
        const request = isNew
            ? axios.post(`${baseURL}/saveMysqlConfiguration`, body)
            : axios.put(`${baseURL}/updateMysqlConfiguration`, body);

        request
            .then(() => {
                toast.success(isNew ? "Credentials Added Successfully" : "Credentials Updated Successfully");
                setEditMode(false);
                setIsConfiguring(false);
                setSaveMysqlUpdate(false);
                setMysqlUsernameVisibility(false);
                setMysqlPasswordVisibility(false);
                setMysqlHostVisibility(false);
                getMysqlConfig();
                closeModal();
            })
            .catch((error) => {
                if (error.response?.status === 409) {
                    setFormError({ duplicateMysqlData: error.response.data.error });
                } else toast.error("Something went wrong, please try again later");
            });
    };


   
    const getMssqlConfig = () => {
        const token = jwt_decode(cookies.auth);
        axios
            .get(`${baseURL}/getMssqlConfigById`, {
                data: { userDetails: { adminId: token.adminId } },
            })
            .then((res) => {
                const list = res.data?.mssqlConfig ?? [];
                setMssqlConfigs(list);
                if (!list.length) {
                    setSaveMssqlUpdate(true);
                    setMssqlCreatedOn(null);
                } else {
                    const cfg = list[0];
                    setMssqlUsername(cfg.username || "");
                    setMssqlPassword(cfg.password || "");
                    setMssqlServer(cfg.server_name || "");
                    setMssqlConfigId(cfg.id || null);
                    setMssqlCreatedOn(cfg.created_at || null);
                }
            })
            .catch((err) => {
                if (err.response?.status === 404) setSaveMssqlUpdate(true);
                else console.error(err);
            });
    };


    const saveMssqlCredentials = () => {
        const msDraft = draft.MSSQL ?? {};
        const { username: msUser, password: msPass, server: msServer } = msDraft;

        if (!msUser || !msPass || !msServer) {
            const err = {};
            if (!msUser) err.mssqlUsername = "Username is mandatory";
            if (!msPass) err.mssqlPassword = "Password is mandatory";
            if (!msServer) err.mssqlServer = "Server name is mandatory";
            setFormError(err);
            return;
        }

        setFormError({});
        const token = jwt_decode(cookies.auth);

        const body = {
            userDetails: {
                adminId: token.adminId,
                organisationId: token.organisationId,
            },
            username: msUser,
            password: msPass,
            serverName: msServer,
            configId: mssqlConfigId,
        };

        const isNew = saveMssqlUpdate || isConfiguring;
        const request = isNew
            ? axios.post(`${baseURL}/saveMssqlConfiguration`, body)
            : axios.put(`${baseURL}/updateMssqlConfiguration`, body);

        request
            .then(() => {
                toast.success(isNew ? "Credentials Added Successfully" : "Credentials Updated Successfully");
                setEditMode(false);
                setIsConfiguring(false);
                setSaveMssqlUpdate(false);
                setMssqlUsernameVisibility(false);
                setMssqlPasswordVisibility(false);
                setMssqlServerVisibility(false);
                getMssqlConfig();
                closeModal();
            })
            .catch((error) => {
                if (error.response?.status === 409) {
                    setFormError({ duplicateMssqlData: error.response.data.error });
                } else toast.error("Something went wrong, please try again later");
            });
    };



    /* ─── LAKEHOUSE-ONLY START ──────────────────────── */


    const getLakehouseConfig = () => {
        const token = jwt_decode(cookies.auth);
        axios
            .get(`${baseURL}/getLakehouseConfigById`, {
                data: { userDetails: { adminId: token.adminId } },
            })
            .then((res) => {
                const list = res.data?.lakehouseConfig ?? [];
                setLakehouseConfigs(list);
                if (!list.length) {
                    setSaveLakehouseUpdate(true);
                    setLakehouseCreatedOn(null);
                } else {
                    const cfg = list[0];
                    setLhAzureClientId(cfg.azure_client_id || "");
                    setLhAzureClientSecret(cfg.azure_client_secret || "");
                    setLhSqlServer(cfg.sql_server || "");
                    setLhSqlDatabase(cfg.sql_database || "");
                    setLhConfigId(cfg.id || null);
                    setLakehouseCreatedOn(cfg.created_at || cfg.created_on || null);
                }
            })
            .catch((err) => {
                if (err.response?.status === 404) setSaveLakehouseUpdate(true);
                else console.error(err);
            });
    };


    const saveLakehouseCredentials = () => {
        const lhDraft = draft.Lakehouse ?? {};
        const {
            azureClientId: aId,
            azureClientSecret: aSecret,
            sqlServer: sServer,
            sqlDatabase: sDb
        } = lhDraft;

        if (!aId || !aSecret || !sServer || !sDb) {
            const err = {};
            if (!aId) err.lhAzureClientId = "Azure Client ID is mandatory";
            if (!aSecret) err.lhAzureClientSecret = "Azure Client Secret is mandatory";
            if (!sServer) err.lhSqlServer = "SQL Server is mandatory";
            if (!sDb) err.lhSqlDatabase = "SQL Database is mandatory";
            setFormError(err);
            return;
        }

        setFormError({});
        const token = jwt_decode(cookies.auth);
        const body = {
            userDetails: {
                adminId: token.adminId,
                organisationId: token.organisationId,
            },
            azure_client_id: aId,
            azure_client_secret: aSecret,
            sql_server: sServer,
            sql_database: sDb,
            configId: lhConfigId,
        };

        const isNew = saveLakehouseUpdate || isConfiguring;
        const request = isNew
            ? axios.post(`${baseURL}/saveLakehouseConfiguration`, body)
            : axios.put(`${baseURL}/updateLakehouseConfiguration`, body);

        request
            .then(() => {
                toast.success(isNew ? "Credentials Added Successfully" : "Credentials Updated Successfully");
                setEditMode(false);
                setIsConfiguring(false);
                setSaveLakehouseUpdate(false);
                setLhAzureClientIdVisibility(false);
                setLhAzureClientSecretVisibility(false);
                setLhSqlServerVisibility(false);
                setLhSqlDatabaseVisibility(false);
                getLakehouseConfig();
                closeModal();
            })
            .catch((error) => {
                if (error.response?.status === 409) {
                    setFormError({ duplicateLakehouseData: error.response.data.error });
                } else toast.error("Something went wrong, please try again later");
            });
    };



    const formatCreatedOn = (d) =>
        d ? new Date(d).toLocaleDateString(undefined, { month: "short", day: "2-digit", year: "numeric" }) : "";


    // Functions to GET credentials for all the different Platforms


    function getClientInfoById() {
        axios.get(`${baseURL}/getClientInfoById`, {})
            .then(function (response) {
                // Expecting array now at response.data.clientDetails (fallback to [])
                const list = response.data?.clientDetails ?? [];
                setDomoConfigs(list); // keep raw items; render-time will read fields
                if (list.length === 0) {
                    setEditMode(true);
                    setSaveUpdate(true);
                    setDomoAccountName("");
                    setDomoCreatedOn(null);
                    return;
                }

                // Keep last-known single states for backwards compatibility in other spots
                const first = list[0];
                decoded = jwt_decode(cookies.auth);
                setOrgURL(decoded.companyName || "");
                setClientId(first.admin_client_id || "");
                setClientSecret(first.admin_client_secret || "");
                setDomoAccountName(first.account_name || "");
                setDomoCreatedOn(first.created_on || null);
            })
            .catch(function (error) {
                console.log(error);
            });
    }

    function getPowerBiClientInfoById() {
        axios.get(`${baseURL}/getPowerBiClientInfoById`, {})
            .then(function (response) {
                const list = response.data?.clientDetails ?? [];
                setPowerbiConfigs(list);
                if (list.length === 0) {
                    setSavePowerbiUpdate(true);
                    setPowerbiAccountName("");
                    setPowerbiCreatedOn(null);
                    return;
                }
                const first = list[0];
                decoded = jwt_decode(cookies.auth);
                setOrgURL(decoded.companyName || "");
                setPowerbiClientId(first.admin_client_id || "");
                setPowerbiClientSecret(first.admin_client_secret || "");
                setPowerbiTenantId(first.admin_tenant_id || "");
                setPowerbiAccountName(first.account_name || "");
                setPowerbiCreatedOn(first.created_on || null);
            })
            .catch(function (error) { /* noop */ });
    }

    function getTableauClientInfoById() {
        axios.get(`${baseURL}/getTableauClientInfoById`, {})
            .then(function (response) {
                const list = response.data?.clientDetails ?? [];
                setTableauConfigs(list);
                if (list.length === 0) {
                    setSaveTableauUpdate(true);
                    setTableauAccountName("");
                    setTableauCreatedOn(null);
                    return;
                }
                const first = list[0];
                decoded = jwt_decode(cookies.auth);
                setOrgURL(decoded.companyName || "");
                setTableauClientId(first.app_client_id || "");
                setTableauSecretId(first.app_secret_id || "");
                setTableauSecretValue(first.app_secret_value || "");
                setTableauUsername(first.admin_username || "");
                setTableauAccountName(first.account_name || "");
                setTableauCreatedOn(first.created_on || null);
            })
            .catch(function (error) { /* noop */ });
    }



    function saveCredentials() {
        const domoDraft = draft.DOMO ?? {};
        const { clientId: dClientId, clientSecret: dClientSecret } = domoDraft;

        if (dClientId && dClientSecret && domoAccountName) {
            setFormError({});

            const isNewCredential = saveUpdate || isConfiguring;
            const body = {
                adminClientId: dClientId,
                adminClientSecret: dClientSecret,
                accountName: domoAccountName,
                configId: domoConfigId, // <-- required for PUT
            };


            const axiosRequest = isNewCredential
                ? axios.post(`${baseURL}/saveClientConfiguration`, body)
                : axios.put(`${baseURL}/updateClientConfiguration`, body);

            axiosRequest
                .then(function () {
                    setEditMode(false);
                    setIsConfiguring(false);
                    setSaveUpdate(false);
                    setClientIdVisibility(false);
                    setClientSecretVisibility(false);

                    axios.post(`${baseURL}/logAdminEvent`, {
                        eventType: "client secrets saved",
                        info: "",
                    });

                    toast.success(isNewCredential ? "Credentials Added Successfully" : "Credentials Updated Successfully");
                    closeModal();
                    getClientInfoById(); // Refresh data after save
                })
                .catch((error) => {
                    if (error.response && error.response.data === "Duplicate Entry") {
                        setFormError({ duplicateClientData: "Provided client details already exist." });
                    } else {
                        toast.error("Something went Wrong, Please try again later");
                    }
                });
        } else {
            const err = {};
            if (!dClientId) err.clientId = "Client ID is mandatory";
            if (!dClientSecret) err.clientSecret = "Client Secret is mandatory";
            if (!domoAccountName) err.accountName = "Account name is mandatory";
            setFormError(err);
        }
    }


    function savePowerbiCredentials() {
        const pbDraft = draft.PowerBi ?? {};
        const { clientId: pClientId, clientSecret: pClientSecret, tenantId: pTenantId } = pbDraft;

        if (pClientId && pClientSecret && pTenantId && powerbiAccountName) {
            setFormError({});

            const isNewCredential = savePowerbiUpdate || isConfiguring;
            const body = {
                adminClientId: pClientId,
                adminClientSecret: pClientSecret,
                adminTenantId: pTenantId,
                accountName: powerbiAccountName,
                configId: powerbiConfigId, // <-- required for PUT
            };

            const axiosRequest = isNewCredential
                ? axios.post(`${baseURL}/savePowerbiClientConfiguration`, body)
                : axios.put(`${baseURL}/updatePowerbiClientConfiguration`, body);

            axiosRequest
                .then(function () {
                    setEditMode(false);
                    setIsConfiguring(false);
                    setSavePowerbiUpdate(false);
                    setPowerbiClientIdVisibility(false);
                    setPowerbiClientSecretVisibility(false);
                    setTenantIdVisibility(false);

                    axios.post(`${baseURL}/logAdminEvent`, {
                        eventType: "PowerBi client secrets saved",
                        info: "",
                    });

                    toast.success(isNewCredential ? "Credentials Added Successfully" : "Credentials Updated Successfully");
                    closeModal();
                    getPowerBiClientInfoById(); // Refresh data after save
                })
                .catch((error) => {
                    if (error.response && error.response.data === "Duplicate Entry") {
                        setFormError({ duplicateClientData: "Provided client details already exist." });
                    } else {
                        toast.error("Something went Wrong, Please try again later");
                    }
                });
        } else {
            const err = {};
            if (!pClientId) err.powerbiClientId = "App Client ID is mandatory";
            if (!pClientSecret) err.powerbiClientSecret = "App Client Secret is mandatory";
            if (!pTenantId) err.powerbiTenantId = "Tenant ID is mandatory";
            if (!powerbiAccountName) err.accountName = "Account name is mandatory";
            setFormError(err);
        }
    }

    function saveTableauCredentials() {
        const tbDraft = draft.Tableau ?? {};
        const {
            clientId: tClientId,
            secretId: tSecretId,
            secretValue: tSecretValue,
            username: tUsername,

        } = tbDraft;

        if (tClientId && tSecretId && tSecretValue && tUsername && tableauAccountName) {
            setFormError({});

            const isNewCredential = saveTableauUpdate || isConfiguring;
            const body = {
                appClientId: tClientId,
                appSecretId: tSecretId,
                appSecretValue: tSecretValue,
                adminUsername: tUsername,
                accountName: tableauAccountName,
                configId: tableauConfigId, // <-- required for PUT
            };

            const axiosRequest = isNewCredential
                ? axios.post(`${baseURL}/saveTableauClientConfiguration`, body)
                : axios.put(`${baseURL}/updateTableauClientConfiguration`, body);

            axiosRequest
                .then(function () {
                    setEditMode(false);
                    setIsConfiguring(false);
                    setSaveTableauUpdate(false);
                    setTableauClientIdVisibility(false);
                    setTableauSecretIdVisibility(false);
                    setTableauSecretValueVisibility(false);
                    setAdminUsernameVisibility(false);

                    axios.post(`${baseURL}/logAdminEvent`, {
                        eventType: "Tableau client secrets saved",
                        info: "",
                    });

                    toast.success(isNewCredential ? "Credentials Added Successfully" : "Credentials Updated Successfully");
                    closeModal();
                    getTableauClientInfoById(); // Refresh data after save
                })
                .catch((error) => {
                    if (error.response && error.response.data === "Duplicate Entry") {
                        setFormError({ duplicateClientData: "Provided client details already exist." });
                    } else {
                        toast.error("Something went Wrong, Please try again later");
                    }
                });
        } else {
            const err = {};
            if (!tClientId) err.tableauClientId = "App Client ID is mandatory";
            if (!tSecretId) err.tableauSecretId = "App Secret ID is mandatory";
            if (!tSecretValue) err.tableauSecretValue = "App Secret Value is mandatory";
            if (!tUsername) err.tableauUsername = "Username is mandatory";
            if (!tableauAccountName) err.accountName = "Account name is mandatory";
            setFormError(err);
        }
    }



    const handleToggleVisibility = (event) => {
        // const button = event.currentTarget;
        // const visibilityType = button.dataset.visibilityType;
        const visibilityType = event.currentTarget.dataset.visibilityType;
        // const type = event.dataset.visibilityType;

        switch (visibilityType) {
            case "clientId":
                setClientIdVisibility((prev) => !prev);
                break;
            case "clientSecret":
                setClientSecretVisibility((prev) => !prev);
                break;
            case "powerbiClientId":
                setPowerbiClientIdVisibility((prev) => !prev);
                break;
            case "powerbiClientSecret":
                setPowerbiClientSecretVisibility((prev) => !prev);
                break;
            case "tenantId":
                setTenantIdVisibility((prev) => !prev);
                break;
            case "tableauSecretId":
                setTableauSecretIdVisibility((prev) => !prev);
                break;
            case "tableauClientId":
                setTableauClientIdVisibility((prev) => !prev);
                break;
            case "tableauSecretValue":
                setTableauSecretValueVisibility((prev) => !prev);
                break;
            case "adminUsername":
                setAdminUsernameVisibility((prev) => !prev);
                break;
            default:
                console.warn("Unknown visibility type:", visibilityType);
                break;
            /* ─── SNOWFLAKE ─── */
            case "snowUsername":
                setSnowUsernameVisibility((prev) => !prev);
                break;
            case "snowPassword":
                setSnowPasswordVisibility((prev) => !prev);
                break;
            case "snowAccountId":
                setSnowAccountIdVisibility((prev) => !prev);
                break;
            case "mysqlUsername":
                setMysqlUsernameVisibility((v) => !v);
                break;
            case "mysqlPassword":
                setMysqlPasswordVisibility((v) => !v);
                break;
            case "mysqlHost":
                setMysqlHostVisibility((v) => !v);
                break;
            case "mssqlUsername":
                setMssqlUsernameVisibility((v) => !v);
                break;
            case "mssqlPassword":
                setMssqlPasswordVisibility((v) => !v);
                break;
            case "mssqlServer":
                setMssqlServerVisibility((v) => !v);
                break;
            case "lhAzureClientId":
                setLhAzureClientIdVisibility((v) => !v);
                break;
            case "lhAzureClientSecret":
                setLhAzureClientSecretVisibility((v) => !v);
                break;
            // case "lhAzureTenantId":
            //   setLhAzureTenantIdVisibility((v) => !v);
            //   break;
            case "lhSqlServer":
                setLhSqlServerVisibility((v) => !v);
                break;
            case "lhSqlDatabase":
                setLhSqlDatabaseVisibility((v) => !v);
                break;
        }
    };

    // ---------------- NEW FLOW STATES / HELPERS --------------------

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState("add"); // 'add' | 'edit'
    const [modalSelectedPlatform, setModalSelectedPlatform] = useState(null);

    // BI-only new input: Account Name (UI-only, not persisted by APIs)
    const [domoAccountName, setDomoAccountName] = useState("");
    const [powerbiAccountName, setPowerbiAccountName] = useState("");
    const [tableauAccountName, setTableauAccountName] = useState("");



    const hasDomoCreds = domoConfigs.length > 0;
    const hasPowerBiCreds = powerbiConfigs.length > 0;
    const hasTableauCreds = tableauConfigs.length > 0;

    const hasSnowflakeCreds = snowflakeConfigs.length > 0;
    const hasMysqlCreds = mysqlConfigs.length > 0;
    const hasMssqlCreds = mssqlConfigs.length > 0;
    const hasLakehouseCreds = lakehouseConfigs.length > 0;


    // React-Select options based on active primary tab
    const biOptions = [
        featureObject?.["Embed"]?.["DOMO"] && { value: "DOMO", label: "DOMO" },
        featureObject?.["Embed"]?.["PowerBi"] && { value: "PowerBi", label: "Power BI" },
        featureObject?.["Embed"]?.["Tableau"] && { value: "Tableau", label: "Tableau" },
    ].filter(Boolean);

    const dbOptions = [
        featureObject?.["AI Chat"]?.["Snowflake"] && { value: "Snowflake", label: "Snowflake" },
        featureObject?.["AI Chat"]?.["MySQL"] && { value: "MySQL", label: "MySQL" },
        featureObject?.["AI Chat"]?.["MSSQL"] && { value: "MSSQL", label: "MSSQL" },
        featureObject?.["AI Chat"]?.["Lakehouse"] && { value: "Lakehouse", label: "Lakehouse" },
        // Excel is info-only in your current UI, skipping for modal inputs
    ].filter(Boolean);

    const openAddModal = () => {
        setModalMode("add");
        setIsConfiguring(true);
        setEditMode(true);
        setModalSelectedPlatform(null); // force user to pick
        // reset drafts only (do NOT touch real connector states!)
        setDraft({
            DOMO: { clientId: "", clientSecret: "", accountName: "" },
            PowerBi: { clientId: "", clientSecret: "", tenantId: "", accountName: "" },
            Tableau: { clientId: "", secretId: "", secretValue: "", username: "", accountName: "" },
            Snowflake: { username: "", password: "", accountId: "" },
            MySQL: { username: "", password: "", host: "" },
            MSSQL: { username: "", password: "", server: "" },
            Lakehouse: { azureClientId: "", azureClientSecret: "", sqlServer: "", sqlDatabase: "" },
        });
        // 🔹 Clear BI account-names so they never prefill
        setDomoAccountName("");
        setPowerbiAccountName("");
        setTableauAccountName("");
        setIsModalOpen(true);
    };


    const openEditModal = (platform, cfg = null) => {
        setModalMode("edit");
        setIsConfiguring(false);
        setEditMode(true);
        setModalSelectedPlatform(platform);

        setDraft(prev => {
            const next = { ...prev };
            if (platform === "DOMO") {
                if (cfg) {
                    setDomoConfigId(cfg.id || null);
                    setDomoAccountName(cfg.account_name || "");
                    next.DOMO = {
                        clientId: cfg.admin_client_id || "",
                        clientSecret: cfg.admin_client_secret || "",
                        accountName: cfg.account_name || "",
                    };
                } else {
                    next.DOMO = { clientId, clientSecret, accountName: domoAccountName || "" };
                }
            } else if (platform === "PowerBi") {
                if (cfg) {
                    setPowerbiConfigId(cfg.id || null);
                    setPowerbiAccountName(cfg.account_name || "");
                    next.PowerBi = {
                        clientId: cfg.admin_client_id || "",
                        clientSecret: cfg.admin_client_secret || "",
                        tenantId: cfg.admin_tenant_id || "",
                        accountName: cfg.account_name || "",
                    };
                } else {
                    next.PowerBi = {
                        clientId: powerbiClientId,
                        clientSecret: powerbiClientSecret,
                        tenantId: powerbiTenantId,
                        accountName: powerbiAccountName || "",
                    };
                }
            } else if (platform === "Tableau") {
                if (cfg) {
                    setTableauConfigId(cfg.id || null);
                    setTableauAccountName(cfg.account_name || "");
                    next.Tableau = {
                        clientId: cfg.app_client_id || "",
                        secretId: cfg.app_secret_id || "",
                        secretValue: cfg.app_secret_value || "",
                        username: cfg.admin_username || "",
                        accountName: cfg.account_name || "",
                    };
                } else {
                    next.Tableau = {
                        clientId: tableauClientId,
                        secretId: tableauSecretId,
                        secretValue: tableauSecretValue,
                        username: tableauUsername,
                        accountName: tableauAccountName || "",
                    };
                }
            } else if (platform === "Snowflake") {
                if (cfg) setSnowConfigId(cfg.id || null);
                next.Snowflake = { username: cfg ? cfg.username : snowUsername, password: cfg ? cfg.password : snowPassword, accountId: cfg ? cfg.account_id : snowAccountId };
            } else if (platform === "MySQL") {
                if (cfg) setMysqlConfigId(cfg.id || null);
                next.MySQL = { username: cfg ? cfg.username : mysqlUsername, password: cfg ? cfg.password : mysqlPassword, host: cfg ? cfg.host : mysqlHost };
            } else if (platform === "MSSQL") {
                if (cfg) setMssqlConfigId(cfg.id || null);
                next.MSSQL = { username: cfg ? cfg.username : mssqlUsername, password: cfg ? cfg.password : mssqlPassword, server: cfg ? cfg.server_name : mssqlServer };
            } else if (platform === "Lakehouse") {
                if (cfg) setLhConfigId(cfg.id || null);
                next.Lakehouse = {
                    azureClientId: cfg ? cfg.azure_client_id : lhAzureClientId,
                    azureClientSecret: cfg ? cfg.azure_client_secret : lhAzureClientSecret,
                    sqlServer: cfg ? cfg.sql_server : lhSqlServer,
                    sqlDatabase: cfg ? cfg.sql_database : lhSqlDatabase,
                };
            }
            return next;
        });

        setIsModalOpen(true);
    };



 
    const closeModal = () => {
        setIsModalOpen(false);
        setEditMode(false);
        setIsConfiguring(false);
        setFormError({});

        // Reset all visibility states
        setClientIdVisibility(false);
        setClientSecretVisibility(false);
        setPowerbiClientIdVisibility(false);
        setPowerbiClientSecretVisibility(false);
        setTenantIdVisibility(false);
        setTableauSecretIdVisibility(false);
        setTableauClientIdVisibility(false);
        setTableauSecretValueVisibility(false);
        setAdminUsernameVisibility(false);
        setSnowUsernameVisibility(false);
        setSnowPasswordVisibility(false);
        setSnowAccountIdVisibility(false);
        setMysqlUsernameVisibility(false);
        setMysqlPasswordVisibility(false);
        setMysqlHostVisibility(false);
        setMssqlUsernameVisibility(false);
        setMssqlPasswordVisibility(false);
        setMssqlServerVisibility(false);
        setLhAzureClientIdVisibility(false);
        setLhAzureClientSecretVisibility(false);
        setLhSqlServerVisibility(false);
        setLhSqlDatabaseVisibility(false);
    };


    // Save dispatcher from modal based on selected platform and current primary tab
    const handleModalSave = () => {
        if (primaryActiveTab === "BiPlatforms") {
            if (modalSelectedPlatform === "DOMO") return saveCredentials();
            if (modalSelectedPlatform === "PowerBi") return savePowerbiCredentials();
            if (modalSelectedPlatform === "Tableau") return saveTableauCredentials();
        } else if (primaryActiveTab === "Databases") {
            if (modalSelectedPlatform === "Snowflake") return saveSnowflakeCredentials();
            if (modalSelectedPlatform === "MySQL") return saveMysqlCredentials();
            if (modalSelectedPlatform === "MSSQL") return saveMssqlCredentials();
            if (modalSelectedPlatform === "Lakehouse") return saveLakehouseCredentials();
        }
    };

    // Renders platform logo for cards
    const platformLogo = (name) => {
        switch (name) {
            case "DOMO":
                return Domo;
            case "PowerBi":
                return PowerBi;
            case "Tableau":
                return tableau;
            case "Snowflake":
                return Snowflake;
            case "MySQL":
                return MySQL;
            case "MSSQL":
                return MsSQL;
            case "Lakehouse":
                return Lakehouse;
            case "Excel":
                return Excel;
            default:
                return ConfigureWrench;
        }
    };

    // Card helpers
    const CardShell = ({ platform, category, title, subtitle, children, onEdit, onDelete }) => (
        <div className="relative bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group border border-gray-100">
            <div className="bg-gray-50 p-3 border-b flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <div className="bg-white p-1.5 border border-gray-200 rounded-md flex items-center justify-center w-9 h-9 shadow-sm">
                        <img src={platformLogo(platform)} alt={platform} className="w-6 h-6 object-contain" />
                    </div>
                    <div>
                        <h3 className="font-medium text-sm text-gray-800">{platform}</h3>
                        <p className="text-xs text-gray-500">{category}</p>
                    </div>
                </div>
            </div>

            <div className="p-4 flex-grow bg-white">
                {title && (
                    <div className="mb-4 w-11/12">
                        <h4 className={`font-bold bg-transparent text-${selectedColor}-500 mb-1 break-words whitespace-normal`}>
                            {title}
                        </h4>
                        <div className="h-px w-16 bg-gray-200 mb-3" />
                    </div>
                )}
                {subtitle}
                {children}
            </div>

            <div className="bg-gray-50 px-3 py-2.5 border-t mt-auto">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                        <button
                            onClick={onDelete}
                            className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                            title="Delete"
                        >
                            <FiTrash2 size={17} />
                        </button>

                        <button
                            onClick={onEdit}
                            className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                            title="View"
                        >
                            <FiEye size={17} />
                        </button>

                    </div>

                    <div className={`p-[2px] rounded-full bg-${selectedColor}-600`}>
                        <button
                            onClick={onEdit}
                            className="bg-white text-gray-800 flex items-center gap-1.5 px-6 py-1.5 text-md transition-all duration-200 font-medium rounded-full"
                        >
                            <span>Edit</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    // -------------NEW VERSION FUNCTIONS AND STATES-------------------------

    return (
        <>

            {primaryActiveTab && activeTab && (
                <div className="py-8 px-10">
                    <label className="px-3 text-2xl text-gray-900 capitalize font-medium">
                        Configure Details
                    </label>

                    <div className="flex items-center justify-between mt-4">
                        {/* Left tab group */}
                        <div className="flex space-x-2">
                            <div className="flex space-x-1 bg-gray-100 p-1 rounded-md">
                                {featureObject["Embed"] && (
                                    <button
                                        onClick={() => handlePrimaryTabClick("BiPlatforms")}
                                        className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition ${primaryActiveTab === "BiPlatforms"
                                            ? `bg-white text-${selectedColor}-600 font-semibold shadow`
                                            : "text-gray-700 hover:bg-white"
                                            }`}
                                    >
                                        <BiNetworkChart size={16} />
                                        <span>Bi Platforms</span>
                                    </button>
                                )}
                                {featureObject["AI Chat"] && (
                                    <button
                                        onClick={() => handlePrimaryTabClick("Databases")}
                                        className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition ${primaryActiveTab === "Databases"
                                            ? `bg-white text-${selectedColor}-600 font-semibold shadow`
                                            : "text-gray-700 hover:bg-white"
                                            }`}
                                    >
                                        <TbDatabase size={16} />
                                        <span>Databases</span>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Right: Add Credentials button (replaces Edit) */}
                        <button
                            type="button"
                            className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-3 py-2 leading-5 font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                            onClick={openAddModal}
                        >
                            <FiPlus className="w-4 h-4 mx-1" />
                            <span className="text-sm">Add Credentials</span>
                        </button>
                    </div>

                    {/* Secondary Tabs */}
                    {featureObject["Embed"] && primaryActiveTab === "BiPlatforms" && (
                        <div className="mt-8 flex justify-between items-center border-b border-gray-200">
                            <div className="flex overflow-x-auto overflow-y-hidden whitespace-nowrap">
                                {featureObject["Embed"]["DOMO"] && (
                                    <button
                                        className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "DOMO"
                                            ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                            : "text-gray-700 border-b-2 border-transparent"
                                            } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                        onClick={() => handleTabClick("DOMO")}
                                    >
                                        <img
                                            src={Domo}
                                            alt="Domo"
                                            className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
                                        />
                                        <span className="mx-1 text-sm sm:text-base font-medium">
                                            DOMO
                                        </span>
                                    </button>
                                )}
                                {featureObject["Embed"]["PowerBi"] && (
                                    <button
                                        className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "PowerBi"
                                            ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                            : "text-gray-700 border-b-2 border-transparent"
                                            } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                        onClick={() => handleTabClick("PowerBi")}
                                    >
                                        <img
                                            src={PowerBi}
                                            alt="PowerBi"
                                            className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
                                        />
                                        <span className="mx-1 text-sm sm:text-base font-medium">
                                            Power BI
                                        </span>
                                    </button>
                                )}

                                {featureObject["Embed"]["Tableau"] && (
                                    <button
                                        className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "Tableau"
                                            ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                            : "text-gray-700 border-b-2 border-transparent"
                                            } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                        onClick={() => handleTabClick("Tableau")}
                                    >
                                        <img
                                            src={tableau}
                                            alt="Tableau"
                                            className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
                                        />
                                        <span className="mx-1 text-sm sm:text-base font-medium">
                                            Tableau
                                        </span>
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                    {featureObject["AI Chat"] && primaryActiveTab === "Databases" && (
                        <>
                            <div className="mt-8 flex justify-between items-center border-b border-gray-200">
                                <div className="flex overflow-x-auto overflow-y-hidden whitespace-nowrap">
                                    {featureObject["AI Chat"]["Snowflake"] && (
                                        <button
                                            className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "Snowflake"
                                                ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                                : "text-gray-700 border-b-2 border-transparent"
                                                } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                            onClick={() => handleTabClick("Snowflake")}
                                        >
                                            <img
                                                src={Snowflake}
                                                alt="Snowflake"
                                                className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
                                            />
                                            <span className="mx-1 text-sm sm:text-base font-medium">
                                                Snowflake
                                            </span>
                                        </button>
                                    )}
                                    {featureObject["AI Chat"]["MySQL"] && (
                                        <button
                                            className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "MySQL"
                                                ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                                : "text-gray-700 border-b-2 border-transparent"
                                                } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                            onClick={() => handleTabClick("MySQL")}
                                        >
                                            <img
                                                src={MySQL}
                                                alt="MySQL"
                                                className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
                                            />
                                            <span className="mx-1 text-sm sm:text-base font-medium">
                                                MySQL
                                            </span>
                                        </button>
                                    )}
                                    {featureObject["AI Chat"]["MSSQL"] && (
                                        <button
                                            className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "MSSQL"
                                                ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                                : "text-gray-700 border-b-2 border-transparent"
                                                } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                            onClick={() => handleTabClick("MSSQL")}
                                        >
                                            <img
                                                src={MsSQL}
                                                alt="MSSQL"
                                                className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
                                            />
                                            <span className="mx-1 text-sm sm:text-base font-medium">
                                                MsSQL
                                            </span>
                                        </button>
                                    )}
                                    {featureObject["AI Chat"]["Lakehouse"] && (
                                        <button
                                            className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "Lakehouse"
                                                ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                                : "text-gray-700 border-b-2 border-transparent"
                                                } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                            onClick={() => handleTabClick("Lakehouse")}
                                        >
                                            <img
                                                src={Lakehouse}
                                                alt="Lakehouse"
                                                className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
                                            />
                                            <span className="mx-1 text-sm sm:text-base font-medium">
                                                Lakehouse
                                            </span>
                                        </button>
                                    )}
                                    {featureObject["AI Chat"]["Excel"] && (
                                        <button
                                            className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "Excel"
                                                ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                                : "text-gray-700 border-b-2 border-transparent"
                                                } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                            onClick={() => handleTabClick("Excel")}
                                        >
                                            <img
                                                src={Excel}
                                                alt="Excel"
                                                className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
                                            />
                                            <span className="mx-1 text-sm sm:text-base font-medium">
                                                Excel
                                            </span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </>
                    )}

                    {/* ---------- CONTENT AREA (CARDS GRID) ------------- */}
                    <div className="flex-1 overflow-y-auto py-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 4xl:grid-cols-6 gap-5">
                            {/* BI CARDS */}
                            {primaryActiveTab === "BiPlatforms" && (
                                <>
                                    {activeTab === "DOMO" && featureObject["Embed"]?.["DOMO"] && (
                                        /* DOMO */
                                        hasDomoCreds ? (
                                            domoConfigs.map((cfg) => (
                                                <CardShell
                                                    key={cfg.id}
                                                    platform="DOMO"
                                                    category="BI Platform"
                                                    subtitle={
                                                        <p className="text-sm text-gray-700 mb-2">
                                                            Account Name:{" "}
                                                            <span className="text-gray-500 font-normal">
                                                                {cfg.account_name || "—"}
                                                            </span>
                                                        </p>
                                                    }
                                                    onEdit={() => openEditModal("DOMO", cfg)}
                                                    // onDelete={() => deleteDomoConfig(cfg.id)}
                                                    onDelete={() => openDeleteModal('BI', 'DOMO', cfg.id)}

                                                >
                                                    <p className="text-sm text-gray-700 mb-2">
                                                        Created on:{" "}
                                                        <span className="text-gray-500 font-normal">
                                                            {formatCreatedOn(cfg.created_on)}
                                                        </span>
                                                    </p>
                                                </CardShell>
                                            ))

                                        ) : (
                                            // keep your tile when not configured
                                            <div className="bg-white rounded-2xl shadow-lg py-6 px-8 col-span-full">
                                                <div>
                                                    <img
                                                        src={ConfigureWrench}
                                                        alt="wrench"
                                                        className="w-16 h-16"
                                                    />
                                                </div>
                                                <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                                    Configure DOMO credentials to get started
                                                </h2>
                                                <div className="flex flex-row justify-between mt-3">
                                                    <div className="flex flex-col text-gray-600 text-sm gap-2">
                                                        <p>Get started by configuring the tool.</p>
                                                        <p>
                                                            This will allow you to fully utilize all the
                                                            features of the dashboard.
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                                        onClick={() => {
                                                            setClientId("");
                                                            setClientSecret("");
                                                            openAddModal();
                                                            setModalSelectedPlatform("DOMO");
                                                        }}
                                                    >
                                                        <GrConfigure className="w-4 h-4 mr-2" />
                                                        <span className="text-sm">Configure</span>
                                                    </button>
                                                </div>
                                            </div>
                                        )
                                    )}
                                    {activeTab === "PowerBi" && featureObject["Embed"]?.["PowerBi"] && (
                                        hasPowerBiCreds ? (
                                            powerbiConfigs.map((cfg) => (
                                                <CardShell
                                                    key={cfg.id}
                                                    platform="PowerBi"
                                                    category="BI Platform"
                                                    subtitle={
                                                        <p className="text-sm text-gray-700 mb-2">
                                                            Account Name:{" "}
                                                            <span className="text-gray-500 font-normal">
                                                                {cfg.account_name || "—"}
                                                            </span>
                                                        </p>
                                                    }
                                                    onEdit={() => openEditModal("PowerBi", cfg)}
                                                    // onDelete={() => deletePowerbiConfig(cfg.id)}
                                                    onDelete={() => openDeleteModal('BI', 'PowerBi', cfg.id)}


                                                >
                                                    <p className="text-sm text-gray-700 mb-2">
                                                        Created on:{" "}
                                                        <span className="text-gray-500 font-normal">
                                                            {formatCreatedOn(cfg.created_on)}
                                                        </span>
                                                    </p>
                                                </CardShell>
                                            ))
                                        ) : (
                                            <div className="bg-white rounded-2xl shadow-lg py-6 px-8 col-span-full">
                                                <div>
                                                    <img
                                                        src={ConfigureWrench}
                                                        alt="wrench"
                                                        className="w-16 h-16"
                                                    />
                                                </div>
                                                <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                                    Configure Power BI credentials to get started
                                                </h2>
                                                <div className="flex flex-row justify-between mt-3">
                                                    <div className="flex flex-col text-gray-600 text-sm gap-2">
                                                        <p>Get started by configuring the tool.</p>
                                                        <p>
                                                            This will allow you to fully utilize all the
                                                            features of the dashboard.
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                                        onClick={() => {
                                                            setPowerbiClientId("");
                                                            setPowerbiClientSecret("");
                                                            setPowerbiTenantId("");
                                                            openAddModal();
                                                            setModalSelectedPlatform("PowerBi");
                                                        }}
                                                    >
                                                        <GrConfigure className="w-4 h-4 mr-2" />
                                                        <span className="text-sm">Configure</span>
                                                    </button>
                                                </div>
                                            </div>
                                        )
                                    )}

                                    {/* Tableau */}
                                    {activeTab === "Tableau" && featureObject["Embed"]?.["Tableau"] && (
                                        hasTableauCreds ? (
                                            tableauConfigs.map((cfg) => (
                                                <CardShell
                                                    key={cfg.id}
                                                    platform="Tableau"
                                                    category="BI Platform"
                                                    subtitle={
                                                        <p className="text-sm text-gray-700 mb-2">
                                                            Account Name:{" "}
                                                            <span className="text-gray-500 font-normal">
                                                                {cfg.account_name || "—"}
                                                            </span>
                                                        </p>
                                                    }
                                                    onEdit={() => openEditModal("Tableau", cfg)}
                                                    // onDelete={() => deleteTableauConfig(cfg.id)}
                                                    onDelete={() => openDeleteModal('BI', 'Tableau', cfg.id)}

                                                >
                                                    <p className="text-sm text-gray-700 mb-2">
                                                        Created on:{" "}
                                                        <span className="text-gray-500 font-normal">
                                                            {formatCreatedOn(cfg.created_on)}
                                                        </span>
                                                    </p>
                                                </CardShell>
                                            ))
                                        ) : (
                                            <div className="bg-white rounded-2xl shadow-lg py-6 px-8 col-span-full">
                                                <div>
                                                    <img
                                                        src={ConfigureWrench}
                                                        alt="wrench"
                                                        className="w-16 h-16"
                                                    />
                                                </div>
                                                <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                                    Configure Tableau credentials to get started
                                                </h2>
                                                <div className="flex flex-row justify-between mt-3">
                                                    <div className="flex flex-col text-gray-600 text-sm gap-2">
                                                        <p>Get started by configuring the tool.</p>
                                                        <p>
                                                            This will allow you to fully utilize all the
                                                            features of the dashboard.
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                                        onClick={() => {
                                                            setTableauClientId("");
                                                            setTableauSecretId("");
                                                            setTableauSecretValue("");
                                                            setTableauUsername("");
                                                            openAddModal();
                                                            setModalSelectedPlatform("Tableau");
                                                        }}
                                                    >
                                                        <GrConfigure className="w-4 h-4 mr-2" />
                                                        <span className="text-sm">Configure</span>
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                </>
                            )}

                            {/* DB CARDS */}
                            {/* DB CARDS */}
                            {primaryActiveTab === "Databases" && (
                                <>
                                    {/* Excel info tile (unchanged) */}
                                    {activeTab === "Excel" && (
                                        <div className="bg-white rounded-2xl shadow-lg py-6 px-8 col-span-full">
                                            <div>
                                                <img
                                                    src={ConfigureWrench}
                                                    alt="wrench"
                                                    className="w-16 h-16"
                                                />
                                            </div>
                                            <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                                Your organization has excel access
                                            </h2>
                                            <div className="flex flex-row justify-between mt-3">
                                                <div className="flex flex-col text-gray-600 text-sm gap-2">
                                                    <p>Upload your excel files in the datasets section.</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Snowflake */}
                                    {activeTab === "Snowflake" && featureObject["AI Chat"]?.["Snowflake"] && (
                                        hasSnowflakeCreds ? (
                                            snowflakeConfigs.map((cfg) => (
                                                <CardShell
                                                    key={cfg.id}
                                                    platform="Snowflake"
                                                    category="Database"
                                                    onEdit={() => openEditModal("Snowflake", cfg)}
                                                    // onDelete={() => deleteSnowflakeConfig(cfg.id)}
                                                    onDelete={() => openDeleteModal('DB', 'Snowflake', cfg.id)}

                                                >
                                                    <p className="text-sm font-semibold text-gray-700 mb-1">
                                                        Username: <span className="text-gray-500 font-normal">{cfg.username}</span>
                                                    </p>
                                                    <p className="text-sm font-semibold text-gray-700">
                                                        Created At: <span className="text-gray-500 font-normal">{formatCreatedOn(cfg.created_at)}</span>
                                                    </p>
                                                </CardShell>
                                            ))
                                        ) : (
                                            <div className="bg-white rounded-2xl shadow-lg py-6 px-8 col-span-full">
                                                <div>
                                                    <img
                                                        src={ConfigureWrench}
                                                        alt="wrench"
                                                        className="w-16 h-16"
                                                    />
                                                </div>
                                                <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                                    Configure Snowflake credentials to get started
                                                </h2>
                                                <div className="flex flex-row justify-between mt-3">
                                                    <div className="flex flex-col text-gray-600 text-sm gap-2">
                                                        <p>Get started by configuring the tool.</p>
                                                        <p>
                                                            This will allow you to fully utilize all the
                                                            features of the dashboard.
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                                        onClick={() => {
                                                            setSnowUsername("");
                                                            setSnowPassword("");
                                                            setSnowAccountId("");
                                                            openAddModal();
                                                            setModalSelectedPlatform("Snowflake");
                                                        }}
                                                    >
                                                        <GrConfigure className="w-4 h-4 mr-2" />
                                                        <span className="text-sm">Configure</span>
                                                    </button>
                                                </div>
                                            </div>
                                        )
                                    )}

                                    {/* MySQL */}
                                    {activeTab === "MySQL" && featureObject["AI Chat"]?.["MySQL"] && (
                                        hasMysqlCreds ? (
                                            mysqlConfigs.map((cfg) => (
                                                <CardShell
                                                    key={cfg.id}
                                                    platform="MySQL"
                                                    category="Database"
                                                    onEdit={() => openEditModal("MySQL", cfg)}
                                                    // onDelete={() => deleteMysqlConfig(cfg.id)}
                                                    onDelete={() => openDeleteModal('DB', 'MySQL', cfg.id)}


                                                >
                                                    <p className="text-sm font-semibold text-gray-700 mb-1">
                                                        Username: <span className="text-gray-500 font-normal">{cfg.username}</span>
                                                    </p>
                                                    <p className="text-sm font-semibold text-gray-700">
                                                        Created at: <span className="text-gray-500 font-normal">{formatCreatedOn(cfg.created_at || cfg.created_on)}</span>
                                                    </p>
                                                </CardShell>
                                            ))
                                        ) : (
                                            <div className="bg-white rounded-2xl shadow-lg py-6 px-8 col-span-full">
                                                <div>
                                                    <img
                                                        src={ConfigureWrench}
                                                        alt="wrench"
                                                        className="w-16 h-16"
                                                    />
                                                </div>
                                                <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                                    Configure MySQL credentials to get started
                                                </h2>
                                                <div className="flex flex-row justify-between mt-3">
                                                    <div className="flex flex-col text-gray-600 text-sm gap-2">
                                                        <p>Get started by configuring the tool.</p>
                                                        <p>
                                                            This will allow you to fully utilize all the
                                                            features of the dashboard.
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                                        onClick={() => {
                                                            setMysqlUsername("");
                                                            setMysqlPassword("");
                                                            setMysqlHost("");
                                                            openAddModal();
                                                            setModalSelectedPlatform("MySQL");
                                                        }}
                                                    >
                                                        <GrConfigure className="w-4 h-4 mr-2" />
                                                        <span className="text-sm">Configure</span>
                                                    </button>
                                                </div>
                                            </div>
                                        )
                                    )}

                                    {/* MSSQL */}
                                    {activeTab === "MSSQL" && featureObject["AI Chat"]?.["MSSQL"] && (
                                        hasMssqlCreds ? (
                                            mssqlConfigs.map((cfg) => (
                                                <CardShell
                                                    key={cfg.id}
                                                    platform="MSSQL"
                                                    category="Database"
                                                    onEdit={() => openEditModal("MSSQL", cfg)}
                                                    // onDelete={() => deleteMssqlConfig(cfg.id)}
                                                    onDelete={() => openDeleteModal('DB', 'MSSQL', cfg.id)}


                                                >
                                                    <p className="text-sm font-semibold text-gray-700 mb-1">
                                                        Username: <span className="text-gray-500 font-normal">{cfg.username}</span>
                                                    </p>
                                                    <p className="text-sm font-semibold text-gray-700">
                                                        Created At: <span className="text-gray-500 font-normal">{formatCreatedOn(cfg.created_at)}</span>
                                                    </p>
                                                </CardShell>
                                            ))
                                        ) : (
                                            <div className="bg-white rounded-2xl shadow-lg py-6 px-8 col-span-full">
                                                <div>
                                                    <img
                                                        src={ConfigureWrench}
                                                        alt="wrench"
                                                        className="w-16 h-16"
                                                    />
                                                </div>
                                                <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                                    Configure MSSQL credentials to get started
                                                </h2>
                                                <div className="flex flex-row justify-between mt-3">
                                                    <div className="flex flex-col text-gray-600 text-sm gap-2">
                                                        <p>Get started by configuring the tool.</p>
                                                        <p>
                                                            This will allow you to fully utilize all the
                                                            features of the dashboard.
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                                        onClick={() => {
                                                            setMssqlUsername("");
                                                            setMssqlPassword("");
                                                            setMssqlServer("");
                                                            openAddModal();
                                                            setModalSelectedPlatform("MSSQL");
                                                        }}
                                                    >
                                                        <GrConfigure className="w-4 h-4 mr-2" />
                                                        <span className="text-sm">Configure</span>
                                                    </button>
                                                </div>
                                            </div>
                                        )
                                    )}

                                    {/* Lakehouse */}
                                    {activeTab === "Lakehouse" && featureObject["AI Chat"]?.["Lakehouse"] && (
                                        hasLakehouseCreds ? (
                                            lakehouseConfigs.map((cfg) => (
                                                <CardShell
                                                    key={cfg.id}
                                                    platform="Lakehouse"
                                                    category="Database"
                                                    title="Lakehouse"
                                                    onEdit={() => openEditModal("Lakehouse", cfg)}
                                                    // onDelete={() => deleteLakehouseConfig(cfg.id)}

                                                    onDelete={() => openDeleteModal('DB', 'Lakehouse', cfg.id)}

                                                >
                                                    <p className="text-sm text-gray-700 mb-2">
                                                        Created on:{" "}
                                                        <span className="text-gray-500 font-normal">{formatCreatedOn(cfg.created_at || cfg.created_on)}</span>
                                                    </p>
                                                </CardShell>
                                            ))
                                        ) : (
                                            <div className="bg-white rounded-2xl shadow-lg py-6 px-8 col-span-full">
                                                <div>
                                                    <img
                                                        src={ConfigureWrench}
                                                        alt="wrench"
                                                        className="w-16 h-16"
                                                    />
                                                </div>
                                                <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                                    Configure Lakehouse credentials to get started
                                                </h2>
                                                <div className="flex flex-row justify-between mt-3">
                                                    <div className="flex flex-col text-gray-600 text-sm gap-2">
                                                        <p>Get started by configuring the tool.</p>
                                                        <p>
                                                            This will allow you to fully utilize all the
                                                            features of the dashboard.
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                                        onClick={() => {
                                                            setLhAzureClientId("");
                                                            setLhAzureClientSecret("");
                                                            setLhSqlServer("");
                                                            setLhSqlDatabase("");
                                                            openAddModal();
                                                            setModalSelectedPlatform("Lakehouse");
                                                        }}
                                                    >
                                                        <GrConfigure className="w-4 h-4 mr-2" />
                                                        <span className="text-sm">Configure</span>
                                                    </button>
                                                </div>
                                            </div>
                                        )
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                    {/* ------------------------ MODAL ------------------------ */}
                    {/* ------------------------ MODAL ------------------------ */}
                    {/* ------------------------ MODAL ------------------------ */}
                    {isModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center">
                            <div className="absolute inset-0 bg-black/40" onClick={closeModal} />
                            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 h-[600px] flex flex-col">
                                {/* Header - Fixed */}
                                <div className="px-6 py-4 border-b flex-shrink-0">
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        {modalMode === "add" ? "Add credentials" : "Edit credentials"}
                                    </h3>
                                </div>

                                {/* Body - Scrollable */}
                                <div className="px-6 py-5 space-y-6 overflow-y-auto flex-1">
                                    {/* Select Platform */}
                                    {/* <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Select platform <span className="text-red-600">*</span>
                      {modalMode === "edit" && (
                        <span className="ml-2 text-xs text-gray-500"></span>
                      )}
                    </label>
                    <Select
                      value={
                        (primaryActiveTab === "BiPlatforms" ? biOptions : dbOptions).find(
                          (opt) => opt.value === modalSelectedPlatform
                        ) || null
                      }
                      onChange={(opt) => {
                        // Clear all BI account names when switching
                        setDomoAccountName("");
                        setPowerbiAccountName("");
                        setTableauAccountName("");
                        setModalSelectedPlatform(opt?.value || null);
                      }}
                      options={primaryActiveTab === "BiPlatforms" ? biOptions : dbOptions}
                      placeholder="Choose a platform…"
                      isDisabled={modalMode === "edit"}
                      isClearable={modalMode !== "edit"}
                      classNamePrefix="select"
                    />
                  </div> */}

                                    {/* Select Platform – only in Add mode */}
                                    {modalMode === "add" && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Select platform <span className="text-red-600">*</span>
                                            </label>
                                            <Select
                                                value={
                                                    (primaryActiveTab === "BiPlatforms" ? biOptions : dbOptions).find(
                                                        (opt) => opt.value === modalSelectedPlatform
                                                    ) || null
                                                }
                                                onChange={(opt) => {
                                                    // Clear BI account names when switching
                                                    setDomoAccountName("");
                                                    setPowerbiAccountName("");
                                                    setTableauAccountName("");
                                                    setModalSelectedPlatform(opt?.value || null);
                                                }}
                                                options={primaryActiveTab === "BiPlatforms" ? biOptions : dbOptions}
                                                placeholder="Choose a platform…"
                                                isClearable
                                                classNamePrefix="select"
                                            />
                                        </div>
                                    )}


                                    {/* Account Name (BI only) */}
                                    {primaryActiveTab === "BiPlatforms" && modalSelectedPlatform && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">
                                                Account name <span className="text-red-600">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                autoComplete="off"
                                                onKeyDown={(e) => e.stopPropagation()}
                                                className={`mt-2 block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                value={
                                                    modalSelectedPlatform === "DOMO"
                                                        ? (domoAccountName ?? "")
                                                        : modalSelectedPlatform === "PowerBi"
                                                            ? (powerbiAccountName ?? "")
                                                            : (tableauAccountName ?? "")
                                                }
                                                onChange={(e) => {
                                                    if (modalSelectedPlatform === "DOMO") setDomoAccountName(e.target.value);
                                                    else if (modalSelectedPlatform === "PowerBi") setPowerbiAccountName(e.target.value);
                                                    else setTableauAccountName(e.target.value);
                                                }}
                                                placeholder="e.g., Sales Analytics"
                                            />
                                        </div>
                                    )}

                                    {/* Platform-specific inputs (reusing your existing inputs & states) */}
                                    {modalSelectedPlatform === "DOMO" && (
                                        <div className="space-y-6">
                                            {/* Client ID */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Client ID <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={clientIdVisibility ? "text" : "password"}
                                                        id="clientId"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.DOMO?.clientId ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                DOMO: { ...prev.DOMO, clientId: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="clientId"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {clientIdVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.clientId}</p>
                                            </div>
                                            {/* Client Secret */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Client Secret <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={clientSecretVisibility ? "text" : "password"}
                                                        id="clientSecret"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.DOMO?.clientSecret ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                DOMO: { ...prev.DOMO, clientSecret: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="clientSecret"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {clientSecretVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.clientSecret}</p>
                                                <p className="text-sm text-red-600">{formError.duplicateClientData}</p>
                                            </div>
                                        </div>
                                    )}

                                    {modalSelectedPlatform === "PowerBi" && (
                                        <div className="space-y-6">
                                            {/* App Client ID */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    App Client ID <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={powerbiClientIdVisibility ? "text" : "password"}
                                                        id="powerbiClientId"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.PowerBi?.clientId ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                PowerBi: { ...prev.PowerBi, clientId: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="powerbiClientId"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {powerbiClientIdVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                            {/* App Client Secret */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    App Client Secret <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={powerbiClientSecretVisibility ? "text" : "password"}
                                                        id="powerbiClientSecret"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.PowerBi?.clientSecret ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                PowerBi: { ...prev.PowerBi, clientSecret: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="powerbiClientSecret"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {powerbiClientSecretVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                            {/* Tenant ID */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Tenant ID <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={tenantIdVisibility ? "text" : "password"}
                                                        id="powerbiTenantId"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.PowerBi?.tenantId ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                PowerBi: { ...prev.PowerBi, tenantId: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="tenantId"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {tenantIdVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="text-sm text-red-600">{formError.duplicateClientData}</p>
                                            </div>
                                        </div>
                                    )}

                                    {modalSelectedPlatform === "Tableau" && (
                                        <div className="space-y-6">
                                            {/* Client ID */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Client ID <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={tableauClientIdVisibility ? "text" : "password"}
                                                        id="tableauClientId"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.Tableau?.clientId ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                Tableau: { ...prev.Tableau, clientId: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="tableauClientId"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {tableauClientIdVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.tableauClientId}</p>
                                            </div>
                                            {/* Secret ID */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Secret ID <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={tableauSecretIdVisibility ? "text" : "password"}
                                                        id="tableauSecretId"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.Tableau?.secretId ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                Tableau: { ...prev.Tableau, secretId: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="tableauSecretId"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {tableauSecretIdVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.tableauSecretId}</p>
                                            </div>
                                            {/* Secret Value */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Secret Value <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={tableauSecretValueVisibility ? "text" : "password"}
                                                        id="tableauSecretValue"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.Tableau?.secretValue ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                Tableau: { ...prev.Tableau, secretValue: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="tableauSecretValue"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {tableauSecretValueVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.tableauSecretValue}</p>
                                            </div>
                                            {/* Username */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Tableau Username <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={adminUsernameVisibility ? "text" : "password"}
                                                        id="tableauUsername"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.Tableau?.username ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                Tableau: { ...prev.Tableau, username: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="adminUsername"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {adminUsernameVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.tableauUsername}</p>
                                                <p className="text-sm text-red-600">{formError.duplicateClientData}</p>
                                            </div>
                                        </div>
                                    )}

                                    {modalSelectedPlatform === "Snowflake" && (
                                        <div className="space-y-6">
                                            {/* Username */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Username <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={snowUsernameVisibility ? "text" : "password"}
                                                        id="snowUsername"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.Snowflake?.username ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                Snowflake: { ...prev.Snowflake, username: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="snowUsername"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {snowUsernameVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.snowUsername}</p>
                                            </div>
                                            {/* Password */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Password <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={snowPasswordVisibility ? "text" : "password"}
                                                        id="snowPassword"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.Snowflake?.password ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                Snowflake: { ...prev.Snowflake, password: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="snowPassword"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {snowPasswordVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.snowPassword}</p>
                                            </div>
                                            {/* Account ID */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Account ID <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={snowAccountIdVisibility ? "text" : "password"}
                                                        id="snowAccountId"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.Snowflake?.accountId ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                Snowflake: { ...prev.Snowflake, accountId: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="snowAccountId"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {snowAccountIdVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.snowAccountId}</p>
                                                <p className="text-sm text-red-600">{formError.duplicateSnowflakeData}</p>
                                            </div>
                                        </div>
                                    )}

                                    {modalSelectedPlatform === "MySQL" && (
                                        <div className="space-y-6">
                                            {/* Username */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Username <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={mysqlUsernameVisibility ? "text" : "password"}
                                                        id="mysqlUsername"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.MySQL?.username ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                MySQL: { ...prev.MySQL, username: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="mysqlUsername"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {mysqlUsernameVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.mysqlUsername}</p>
                                            </div>
                                            {/* Password */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Password <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={mysqlPasswordVisibility ? "text" : "password"}
                                                        id="mysqlPassword"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.MySQL?.password ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                MySQL: { ...prev.MySQL, password: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="mysqlPassword"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {mysqlPasswordVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.mysqlPassword}</p>
                                            </div>
                                            {/* Host */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Host <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={mysqlHostVisibility ? "text" : "password"}
                                                        id="mysqlHost"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.MySQL?.host ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                MySQL: { ...prev.MySQL, host: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="mysqlHost"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {mysqlHostVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.mysqlHost}</p>
                                                <p className="text-sm text-red-600">{formError.duplicateMysqlData}</p>
                                            </div>
                                        </div>
                                    )}

                                    {modalSelectedPlatform === "MSSQL" && (
                                        <div className="space-y-6">
                                            {/* Username */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Username <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={mssqlUsernameVisibility ? "text" : "password"}
                                                        id="mssqlUsername"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.MSSQL?.username ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                MSSQL: { ...prev.MSSQL, username: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="mssqlUsername"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {mssqlUsernameVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.mssqlUsername}</p>
                                            </div>
                                            {/* Password */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Password <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={mssqlPasswordVisibility ? "text" : "password"}
                                                        id="mssqlPassword"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.MSSQL?.password ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                MSSQL: { ...prev.MSSQL, password: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="mssqlPassword"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {mssqlPasswordVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.mssqlPassword}</p>
                                            </div>
                                            {/* Server */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Server Name <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={mssqlServerVisibility ? "text" : "password"}
                                                        id="mssqlServer"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.MSSQL?.server ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                MSSQL: { ...prev.MSSQL, server: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="mssqlServer"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {mssqlServerVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.mssqlServer}</p>
                                                <p className="text-sm text-red-600">{formError.duplicateMssqlData}</p>
                                            </div>
                                        </div>
                                    )}

                                    {modalSelectedPlatform === "Lakehouse" && (
                                        <div className="space-y-6">
                                            {/* Azure Client ID */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Azure Client ID <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={lhAzureClientIdVisibility ? "text" : "password"}
                                                        id="lhAzureClientId"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.Lakehouse?.azureClientId ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                Lakehouse: { ...prev.Lakehouse, azureClientId: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="lhAzureClientId"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {lhAzureClientIdVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.lhAzureClientId}</p>
                                            </div>
                                            {/* Azure Client Secret */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Azure Client Secret <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={lhAzureClientSecretVisibility ? "text" : "password"}
                                                        id="lhAzureClientSecret"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.Lakehouse?.azureClientSecret ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                Lakehouse: { ...prev.Lakehouse, azureClientSecret: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="lhAzureClientSecret"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {lhAzureClientSecretVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.lhAzureClientSecret}</p>
                                            </div>
                                            {/* SQL Server */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    SQL Server <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={lhSqlServerVisibility ? "text" : "password"}
                                                        id="lhSqlServer"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.Lakehouse?.sqlServer ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                Lakehouse: { ...prev.Lakehouse, sqlServer: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="lhSqlServer"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {lhSqlServerVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.lhSqlServer}</p>
                                            </div>
                                            {/* SQL Database */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    SQL Database <span className="text-red-600">*</span>
                                                </label>
                                                <div className="relative mt-2">
                                                    <input
                                                        type={lhSqlDatabaseVisibility ? "text" : "password"}
                                                        id="lhSqlDatabase"
                                                        autoComplete="off"
                                                        onKeyDown={(e) => e.stopPropagation()}
                                                        value={draft.Lakehouse?.sqlDatabase ?? ""}
                                                        onChange={(e) =>
                                                            setDraft((prev) => ({
                                                                ...prev,
                                                                Lakehouse: { ...prev.Lakehouse, sqlDatabase: e.target.value },
                                                            }))
                                                        }
                                                        className={`block w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-4 py-2.5 pr-10 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`}
                                                    />
                                                    <button
                                                        type="button"
                                                        data-visibility-type="lhSqlDatabase"
                                                        onClick={handleToggleVisibility}
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                                    >
                                                        {lhSqlDatabaseVisibility ? (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-red-600">{formError.lhSqlDatabase}</p>
                                                <p className="text-sm text-red-600">{formError.duplicateLakehouseData}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Footer - Fixed */}
                                <div className="px-6 py-4 border-t flex justify-end gap-3 flex-shrink-0">
                                    <button
                                        type="button"
                                        className="inline-flex justify-center items-center px-6 py-2 leading-5 text-sm transition duration-300 ease-in-out bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-300 rounded"
                                        onClick={closeModal}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleModalSave}
                                        className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-6 py-2 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                    >
                                        Save
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    <DeleteConfigs
                        isOpen={deleteModal.open}
                        onClose={closeDeleteModal}
                        kind={deleteModal.kind}
                        platform={deleteModal.platform}
                        configId={deleteModal.configId}
                        onDeleted={() => {
                            // refresh the right list after delete
                            if (deleteModal.kind === "BI") {
                                if (deleteModal.platform === "DOMO") getClientInfoById();
                                else if (deleteModal.platform === "PowerBi") getPowerBiClientInfoById();
                                else if (deleteModal.platform === "Tableau") getTableauClientInfoById();
                            } else {
                                if (deleteModal.platform === "Snowflake") getSnowflakeConfig();
                                else if (deleteModal.platform === "MySQL") getMysqlConfig();
                                else if (deleteModal.platform === "MSSQL") getMssqlConfig();
                                else if (deleteModal.platform === "Lakehouse") getLakehouseConfig();
                            }
                        }}
                    />



                    {/* End of Modal Content */}
                </div>
            )}
        </>
    );
};

export default Configure;
