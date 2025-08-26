
import React, { useState, useEffect } from 'react'
import PowerBi from '../../assets/powerbi.png'
import tableau from '../../assets/tableau.png'
import Domo from '../../assets/domo.png'
import Snowflake from '../../assets/snowflake.png';
import MySQL from '../../assets/mysqllogo3.png';
import MsSQL from '../../assets/MsSql.png';
import Lakehouse from '../../assets/lakehouse.png'

import { FiEdit } from "react-icons/fi";
import { GrConfigure } from "react-icons/gr";
import ConfigureWrench from '../../assets/Configure.png'
import { useCookies } from "react-cookie";
import jwt_decode from "jwt-decode";
import axios from "axios";
import { baseURL } from '../../constants.js'
import { HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';
import toast, { Toaster } from 'react-hot-toast';
import { useTheme } from '../../ThemeContext.jsx'; // Import useTheme
import { BiNetworkChart } from "react-icons/bi";
import { TbDatabase } from 'react-icons/tb';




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
    const [snowUsername, setSnowUsername] = useState('');
    const [snowPassword, setSnowPassword] = useState('');
    const [snowAccountId, setSnowAccountId] = useState('');
    const [snowConfigId, setSnowConfigId] = useState(null);          // returned id for PUT
    const [snowUsernameVisibility, setSnowUsernameVisibility] = useState(false);
    const [snowPasswordVisibility, setSnowPasswordVisibility] = useState(false);
    const [snowAccountIdVisibility, setSnowAccountIdVisibility] = useState(false);
    /* ─── SNOWFLAKE-ONLY STATE END ────────────────────────── */

    /* ─── MYSQL-ONLY STATE START ──────────────────────── */
    const [saveMysqlUpdate, setSaveMysqlUpdate] = useState(false);
    const [mysqlUsername, setMysqlUsername] = useState('');
    const [mysqlPassword, setMysqlPassword] = useState('');
    const [mysqlHost, setMysqlHost] = useState('');
    const [mysqlConfigId, setMysqlConfigId] = useState(null);      // returned id for PUT

    const [mysqlUsernameVisibility, setMysqlUsernameVisibility] = useState(false);
    const [mysqlPasswordVisibility, setMysqlPasswordVisibility] = useState(false);
    const [mysqlHostVisibility, setMysqlHostVisibility] = useState(false);
    /* ─── MYSQL-ONLY STATE END ────────────────────────── */

    /* ─── MSSQL-ONLY STATE START ──────────────────────── */
    const [saveMssqlUpdate, setSaveMssqlUpdate] = useState(false);
    const [mssqlUsername, setMssqlUsername] = useState('');
    const [mssqlPassword, setMssqlPassword] = useState('');
    const [mssqlServer, setMssqlServer] = useState('');   // server_name
    const [mssqlConfigId, setMssqlConfigId] = useState(null);

    const [mssqlUsernameVisibility, setMssqlUsernameVisibility] = useState(false);
    const [mssqlPasswordVisibility, setMssqlPasswordVisibility] = useState(false);
    const [mssqlServerVisibility, setMssqlServerVisibility] = useState(false);
    /* ─── MSSQL-ONLY STATE END ────────────────────────── */

    /* ─── LAKEHOUSE-ONLY STATE START ──────────────────────── */
    const [saveLakehouseUpdate, setSaveLakehouseUpdate] = useState(false);
    const [lhAzureClientId, setLhAzureClientId] = useState('');
    const [lhAzureClientSecret, setLhAzureClientSecret] = useState('');
    const [lhAzureTenantId, setLhAzureTenantId] = useState('');
    const [lhSqlServer, setLhSqlServer] = useState('');
    const [lhSqlDatabase, setLhSqlDatabase] = useState('');
    const [lhConfigId, setLhConfigId] = useState (null);

    const [lhAzureClientIdVisibility, setLhAzureClientIdVisibility] = useState(false);
    const [lhAzureClientSecretVisibility, setLhAzureClientSecretVisibility] = useState(false);
    const [lhAzureTenantIdVisibility, setLhAzureTenantIdVisibility] = useState(false);
    const [lhSqlServerVisibility, setLhSqlServerVisibility] = useState(false);
    const [lhSqlDatabaseVisibility, setLhSqlDatabaseVisibility] = useState(false);
    /* ─── LAKEHOUSE-ONLY STATE END ────────────────────────── */




    const [hasSnowflake, setHasSnowflake] = useState(false);
    // const [platformFlag, setPlatformFlag] = useState(null);

    let decoded = {};

    useEffect(() => {

        const decodedToken = localStorage.getItem("auth")
            ? jwt_decode(localStorage.getItem("auth"))
            : null;
        const flag = decodedToken.platformFlag;

        platformVisibility(flag);

    }, []);



    const [activeTab, setActiveTab] = useState('PowerBi');
    const [primaryActiveTab, setPrimaryActiveTab] = useState('BiPlatforms');

    // const handleTabClick = (tabName) => {
    //     setActiveTab(tabName);
    //     setEditMode(false);
    //     // console.log(tabName)
    // }
    const handleTabClick = (tabName) => {
        setActiveTab(tabName);
        setEditMode(false);

        // inside handleTabClick
        if (primaryActiveTab === 'Databases') {
            if (tabName === 'Snowflake') getSnowflakeConfig();
            else if (tabName === 'MySQL') getMysqlConfig();
            else if (tabName === 'MSSQL') getMssqlConfig();
            else if (tabName === 'Lakehouse') getLakehouseConfig(); // ← add this
        }

    };
    const handlePrimaryTabClick = (tabName) => {
        setPrimaryActiveTab(tabName);
        setEditMode(false);

        // choose default secondary tab for each primary tab
        if (tabName === 'BiPlatforms') {
            setActiveTab('Domo');        // or first visible BI tab if you prefer
        } else if (tabName === 'Databases') {
            setActiveTab('Snowflake');
            getSnowflakeConfig();
        }
    };

    const handleEditCredentials = () => {
        // console.log('clicked')
    }




    const [isConfiguring, setIsConfiguring] = useState(false);

    // Which type of user sees which platforms

    function platformVisibility(platformFlag) {
        if (platformFlag === 1) {
            setHasDomo(true);
            setHasPowerBI(false);
            setHasTableau(false);
            setActiveTab("Domo");
            getClientInfoById();
        } else if (platformFlag === 2) {
            setHasPowerBI(true);
            setHasDomo(false);
            setHasTableau(false);
            setActiveTab("PowerBi");
            getPowerBiClientInfoById();
        } else if (platformFlag === 3) {
            setHasPowerBI(false);
            setHasDomo(false);
            setHasTableau(true);
            setActiveTab("Tableau");
            getTableauClientInfoById();
        } else if (platformFlag === 4) {
            setHasPowerBI(true);
            setHasDomo(true);
            setHasTableau(false);
            setActiveTab("Domo");
            getClientInfoById();
            getPowerBiClientInfoById();
        } else if (platformFlag === 5) {
            setHasPowerBI(false);
            setHasDomo(true);
            setHasTableau(true);
            setActiveTab("Domo");
            getClientInfoById();
            getTableauClientInfoById();
        } else if (platformFlag === 6) {
            setHasPowerBI(true);
            setHasDomo(false);
            setHasTableau(true);
            setActiveTab("PowerBi");
            getPowerBiClientInfoById();
            getTableauClientInfoById();
        } else if (platformFlag === 7) {
            setHasPowerBI(true);
            setHasDomo(true);
            setHasTableau(true);
            setActiveTab("Domo");
            getClientInfoById();
            getPowerBiClientInfoById();
            getTableauClientInfoById();
        }
    }

    // Functions to handle Onchange for all platfroms

    function handleClientIdChange(event) {
        setClientId(event.target.value);
    }

    function handleClientSecretChange(event) {
        setClientSecret(event.target.value);
    }

    function handlePowerbiCredentialsChange(event) {
        const credential = event.target.id;
        const value = event.target.value;
        if (credential === "powerbiClientId") {
            setPowerbiClientId(value);
        } else if (credential === "powerbiClientSecret") {
            setPowerbiClientSecret(value);
        } else if (credential === "powerbiTenantId") {
            setPowerbiTenantId(value);
        }
        // else if (credential === 'powerbiUsername') {
        //   setPowerbiUsername(value);
        // }else if (credential === 'powerbiPassword') {
        //   setPowerbiPassword(value);
        // }
    }

    function handleTableauCredentialsChange(event) {
        const credential = event.target.id;
        const value = event.target.value;
        if (credential === "tableauClientId") {
            setTableauClientId(value);
        } else if (credential === "tableauSecretId") {
            setTableauSecretId(value);
        } else if (credential === "tableauSecretValue") {
            setTableauSecretValue(value);
        } else if (credential === "tableauUsername") {
            setTableauUsername(value);
        }

    }

    const handleSnowflakeChange = (e) => {
        const { id, value } = e.target;
        if (id === 'snowUsername') setSnowUsername(value);
        else if (id === 'snowPassword') setSnowPassword(value);
        else if (id === 'snowAccountId') setSnowAccountId(value);
        else if (id === 'snowConfigId') setSnowConfigId(value);
    };

    /* ─── MYSQL-ONLY ──────────────────────────────────── */
    const handleMysqlChange = (e) => {
        const { id, value } = e.target;
        if (id === 'mysqlUsername') setMysqlUsername(value);
        else if (id === 'mysqlPassword') setMysqlPassword(value);
        else if (id === 'mysqlHost') setMysqlHost(value);
    };


    /* ─── MSSQL-ONLY ──────────────────────────────────── */
    const handleMssqlChange = (e) => {
        const { id, value } = e.target;
        if (id === 'mssqlUsername') setMssqlUsername(value);
        else if (id === 'mssqlPassword') setMssqlPassword(value);
        else if (id === 'mssqlServer') setMssqlServer(value);
    };

    /* ─── LAKEHOUSE-ONLY ──────────────────────────────────── */
    const handleLakehouseChange = (e) => {
        const { id, value } = e.target;
        if (id === 'lhAzureClientId') setLhAzureClientId(value);
        else if (id === 'lhAzureClientSecret') setLhAzureClientSecret(value);
        else if (id === 'lhAzureTenantId') setLhAzureTenantId(value);
        else if (id === 'lhSqlServer') setLhSqlServer(value);
        else if (id === 'lhSqlDatabase') setLhSqlDatabase(value);
    };


    /* ─── SNOWFLAKE-ONLY START ──────────────────────── */
    const getSnowflakeConfig = () => {
        const token = jwt_decode(cookies.auth);
        axios
            .get(`${baseURL}/getSnowflakeConfigById`, {
                data: { userDetails: { adminId: token.adminId } },
            })
            .then((res) => {
                if (!res.data.snowflakeConfig?.length) {
                    setSaveSnowflakeUpdate(true);          // will POST on first save
                } else {
                    const cfg = res.data.snowflakeConfig[0];
                    setSnowUsername(cfg.username);
                    setSnowPassword(cfg.password);
                    setSnowAccountId(cfg.account_id);
                    setSnowConfigId(cfg.id);
                }
            })
            .catch((err) => {
                // 404 == not configured -> fine
                if (err.response?.status === 404) setSaveSnowflakeUpdate(true);
                else console.error(err);
            });
    };

    const saveSnowflakeCredentials = () => {
        if (!snowUsername || !snowPassword || !snowAccountId) {
            const err = {};
            if (!snowUsername) err.snowUsername = 'Username is mandatory';
            if (!snowPassword) err.snowPassword = 'Password is mandatory';
            if (!snowAccountId) err.snowAccountId = 'Account ID is mandatory';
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
            username: snowUsername,
            password: snowPassword,
            accountId: snowAccountId,
            configId: snowConfigId,        // PUT needs it
        };

        const isNew = saveSnowflakeUpdate || isConfiguring;
        const request = isNew
            ? axios.post(`${baseURL}/saveSnowflakeConfiguration`, body)
            : axios.put(`${baseURL}/updateSnowflakeConfiguration`, body);

        request
            .then(() => {
                toast.success(isNew ? 'Credentials Added Successfully' : 'Credentials Updated Successfully');
                setEditMode(false);
                setIsConfiguring(false);
                setSaveSnowflakeUpdate(false);
                setSnowUsernameVisibility(false);
                setSnowPasswordVisibility(false);
                setSnowAccountIdVisibility(false);
                getSnowflakeConfig();        // refresh state
            })
            .catch((error) => {
                if (error.response?.status === 409) {
                    setFormError({ duplicateSnowflakeData: error.response.data.error });
                } else toast.error('Something went wrong, please try again later');
            });
    };
    /* ─── SNOWFLAKE-ONLY END ────────────────────────── */

    /* ─── MYSQL-ONLY: GET ---------------------------------------------------- */
    const getMysqlConfig = () => {
        const token = jwt_decode(cookies.auth);
        axios
            .get(`${baseURL}/getMysqlConfigById`, {
                data: { userDetails: { userId: token.adminId } },
            })
            .then((res) => {
                if (!res.data.mysqlConfig?.length) {
                    setSaveMysqlUpdate(true);         // will POST on first save
                } else {
                    const cfg = res.data.mysqlConfig[0];
                    setMysqlUsername(cfg.username);
                    setMysqlPassword(cfg.password);
                    setMysqlHost(cfg.host);
                    setMysqlConfigId(cfg.id);
                }
            })
            .catch((err) => {
                if (err.response?.status === 404) setSaveMysqlUpdate(true);
                else console.error(err);
            });
    };

    /* ─── MYSQL-ONLY: SAVE / UPDATE ----------------------------------------- */
    const saveMysqlCredentials = () => {
        if (!mysqlUsername || !mysqlPassword || !mysqlHost) {
            const err = {};
            if (!mysqlUsername) err.mysqlUsername = 'Username is mandatory';
            if (!mysqlPassword) err.mysqlPassword = 'Password is mandatory';
            if (!mysqlHost) err.mysqlHost = 'Host is mandatory';
            setFormError(err);
            return;
        }

        setFormError({});

        const body = {

            username: mysqlUsername,
            password: mysqlPassword,
            host: mysqlHost,
            configId: mysqlConfigId,          // needed only for PUT
        };

        const isNew = saveMysqlUpdate || isConfiguring;
        const request = isNew
            ? axios.post(`${baseURL}/saveMysqlConfiguration`, body)
            : axios.put(`${baseURL}/updateMysqlConfiguration`, body);

        request
            .then(() => {
                toast.success(isNew ? 'Credentials Added Successfully'
                    : 'Credentials Updated Successfully');
                setEditMode(false);
                setIsConfiguring(false);
                setSaveMysqlUpdate(false);
                setMysqlUsernameVisibility(false);
                setMysqlPasswordVisibility(false);
                setMysqlHostVisibility(false);
                getMysqlConfig();        // refresh local state
            })
            .catch((error) => {
                if (error.response?.status === 409) {
                    setFormError({ duplicateMysqlData: error.response.data.error });
                } else toast.error('Something went wrong, please try again later');
            });
    };


    const getMssqlConfig = () => {
        const token = jwt_decode(cookies.auth);
        axios.get(`${baseURL}/getMssqlConfigById`, {
            data: { userDetails: { adminId: token.adminId } },
        })
            .then((res) => {
                if (!res.data.mssqlConfig?.length) {
                    setSaveMssqlUpdate(true);
                } else {
                    const cfg = res.data.mssqlConfig[0];
                    setMssqlUsername(cfg.username);
                    setMssqlPassword(cfg.password);
                    setMssqlServer(cfg.server_name);
                    setMssqlConfigId(cfg.id);
                }
            })
            .catch((err) => {
                if (err.response?.status === 404) setSaveMssqlUpdate(true);
                else console.error(err);
            });
    };

    const saveMssqlCredentials = () => {
        if (!mssqlUsername || !mssqlPassword || !mssqlServer) {
            const err = {};
            if (!mssqlUsername) err.mssqlUsername = 'Username is mandatory';
            if (!mssqlPassword) err.mssqlPassword = 'Password is mandatory';
            if (!mssqlServer) err.mssqlServer = 'Server name is mandatory';
            setFormError(err);
            return;
        }

        setFormError({});
        const token = jwt_decode(cookies.auth);

        const body = {
            userDetails: { adminId: token.adminId, organisationId: token.organisationId },
            username: mssqlUsername,
            password: mssqlPassword,
            serverName: mssqlServer,
            configId: mssqlConfigId,
        };

        const isNew = saveMssqlUpdate || isConfiguring;
        const request = isNew
            ? axios.post(`${baseURL}/saveMssqlConfiguration`, body)
            : axios.put(`${baseURL}/updateMssqlConfiguration`, body);

        request
            .then(() => {
                toast.success(isNew ? 'Credentials Added Successfully'
                    : 'Credentials Updated Successfully');
                setEditMode(false);
                setIsConfiguring(false);
                setSaveMssqlUpdate(false);
                setMssqlUsernameVisibility(false);
                setMssqlPasswordVisibility(false);
                setMssqlServerVisibility(false);
                getMssqlConfig();
            })
            .catch((error) => {
                if (error.response?.status === 409) {
                    setFormError({ duplicateMssqlData: error.response.data.error });
                } else toast.error('Something went wrong, please try again later');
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
                if (!res.data.lakehouseConfig?.length) {
                    setSaveLakehouseUpdate(true);          // will POST on first save
                } else {
                    const cfg = res.data.lakehouseConfig[0];
                    setLhAzureClientId(cfg.azure_client_id);
                    setLhAzureClientSecret(cfg.azure_client_secret);
                    setLhAzureTenantId(cfg.azure_tenant_id);
                    setLhSqlServer(cfg.sql_server);
                    setLhSqlDatabase(cfg.sql_database);
                    setLhConfigId(cfg.id);
                }
            })
            .catch((err) => {
                // 404 == not configured -> fine
                if (err.response?.status === 404) setSaveLakehouseUpdate(true);
                else console.error(err);
            });
    };

    const saveLakehouseCredentials = () => {
        if (!lhAzureClientId || !lhAzureClientSecret || !lhAzureTenantId || !lhSqlServer || !lhSqlDatabase) {
            const err = {};
            if (!lhAzureClientId) err.lhAzureClientId = 'Azure Client ID is mandatory';
            if (!lhAzureClientSecret) err.lhAzureClientSecret = 'Azure Client Secret is mandatory';
            if (!lhAzureTenantId) err.lhAzureTenantId = 'Azure Tenant ID is mandatory';
            if (!lhSqlServer) err.lhSqlServer = 'SQL Server is mandatory';
            if (!lhSqlDatabase) err.lhSqlDatabase = 'SQL Database is mandatory';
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
            azure_client_id: lhAzureClientId,
            azure_client_secret: lhAzureClientSecret,
            azure_tenant_id: lhAzureTenantId,
            sql_server: lhSqlServer,
            sql_database: lhSqlDatabase,
            configId: lhConfigId,        // PUT needs it
        };

        const isNew = saveLakehouseUpdate || isConfiguring;
        const request = isNew
            ? axios.post(`${baseURL}/saveLakehouseConfiguration`, body)
            : axios.put(`${baseURL}/updateLakehouseConfiguration`, body);

        request
            .then(() => {
                toast.success(isNew ? 'Credentials Added Successfully' : 'Credentials Updated Successfully');
                setEditMode(false);
                setIsConfiguring(false);
                setSaveLakehouseUpdate(false);
                setLhAzureClientIdVisibility(false);
                setLhAzureClientSecretVisibility(false);
                setLhAzureTenantIdVisibility(false);
                setLhSqlServerVisibility(false);
                setLhSqlDatabaseVisibility(false);
                getLakehouseConfig();        // refresh state
            })
            .catch((error) => {
                if (error.response?.status === 409) {
                    setFormError({ duplicateLakehouseData: error.response.data.error });
                } else toast.error('Something went wrong, please try again later');
            });
    };

    // Functions to GET credentials for all th different Platforms

    function getClientInfoById() {
        axios
            .get(`${baseURL}/getClientInfoById`, {})
            .then(function (response) {
                if (Object.keys(response.data).length === 0) {
                    setEditMode(true);
                    setSaveUpdate(true);
                }
                decoded = jwt_decode(cookies.auth);
                // console.log("decoded", decoded);
                setOrgURL(decoded.companyName);
                setClientId(response.data.clientDetails.admin_client_id);
                setClientSecret(response.data.clientDetails.admin_client_secret);

            })
            .catch(function (error) {
                console.log(error);
            });
    }

    function getPowerBiClientInfoById() {
        axios
            .get(`${baseURL}/getPowerBiClientInfoById`, {})
            .then(function (response) {
                if (Object.keys(response.data).length === 0) {
                    // setEditMode(true);
                    setSavePowerbiUpdate(true);
                }
                decoded = jwt_decode(cookies.auth);
                setOrgURL(decoded.companyName);
                setPowerbiClientId(response.data.clientDetails.admin_client_id);
                setPowerbiClientSecret(response.data.clientDetails.admin_client_secret);
                setPowerbiTenantId(response.data.clientDetails.admin_tenant_id);

            })
            .catch(function (error) {
                // console.log(error);
            });
    }

    function getTableauClientInfoById() {
        axios
            .get(`${baseURL}/getTableauClientInfoById`, {})
            .then(function (response) {
                if (Object.keys(response.data).length === 0) {

                    setSaveTableauUpdate(true);
                } else {
                    decoded = jwt_decode(cookies.auth);
                    setOrgURL(decoded.companyName);
                    setTableauClientId(response.data.clientDetails.app_client_id);
                    setTableauSecretId(response.data.clientDetails.app_secret_id);
                    setTableauSecretValue(response.data.clientDetails.app_secret_value);
                    setTableauUsername(response.data.clientDetails.admin_username);
                }
                // handleClickOpen();
            })
            .catch(function (error) {
                // console.log(error);
            });
    }

    // Function to Edit the Credentials for all platforms
    function handleEdit() {
        setEditMode(true);
        setSaveUpdate(false);
        setSaveTableauUpdate(false);
        setSavePowerbiUpdate(false);
    }


    // Function to save the credentials for all platforms
    function saveCredentials() {
        if (orgUrl && clientId && clientSecret) {
            // Remove error messages
            setFormError({});

            const isNewCredential = saveUpdate || isConfiguring;
            const axiosRequest = isNewCredential
                ? axios.post(`${baseURL}/saveClientConfiguration`, {
                    adminClientId: clientId,
                    adminClientSecret: clientSecret,
                })
                : axios.put(`${baseURL}/updateClientConfiguration`, {
                    adminClientId: clientId,
                    adminClientSecret: clientSecret,
                });

            axiosRequest
                .then(function (response) {
                    setEditMode(false);
                    setIsConfiguring(false);
                    setSaveUpdate(false);
                    setClientIdVisibility(false);
                    setClientSecretVisibility(false);

                    axios.post(`${baseURL}/logAdminEvent`, {
                        eventType: "client secrets saved",
                        info: "",
                    }).then((res) => { });

                    // Show success toast
                    toast.success(isNewCredential ? 'Credentials Added Successfully' : 'Credentials Updated Successfully');
                })
                .catch((error) => {
                    if (error.response && error.response.data === "Duplicate Entry") {
                        const err = {};
                        err.duplicateClientData = "Provided client details already exist.";
                        setFormError(err);
                    } else {
                        // Show error toast
                        toast.error("Something went Wrong, Please try again later");
                    }
                });
        } else {
            const err = {};
            if (!orgUrl) {
                err.orgUrl = "Organisational URL is mandatory";
            }
            if (!clientId) {
                err.clientId = "Client ID is mandatory";
            }
            if (!clientSecret) {
                err.clientSecret = "Client Secret is mandatory";
            }
            setFormError(err);
        }
    }

    function savePowerbiCredentials() {
        if (orgUrl && powerbiClientId && powerbiClientSecret && powerbiTenantId) {
            // Remove error messages
            setFormError({});

            const isNewCredential = savePowerbiUpdate || isConfiguring;
            const axiosRequest = isNewCredential
                ? axios.post(`${baseURL}/savePowerbiClientConfiguration`, {
                    adminClientId: powerbiClientId,
                    adminClientSecret: powerbiClientSecret,
                    adminTenantId: powerbiTenantId,
                })
                : axios.put(`${baseURL}/updatePowerbiClientConfiguration`, {
                    adminClientId: powerbiClientId,
                    adminClientSecret: powerbiClientSecret,
                    adminTenantId: powerbiTenantId,
                });

            axiosRequest
                .then(function (response) {
                    setEditMode(false);
                    setIsConfiguring(false);
                    setSavePowerbiUpdate(false);
                    setClientIdVisibility(false);
                    setClientSecretVisibility(false);

                    axios.post(`${baseURL}/logAdminEvent`, {
                        eventType: "PowerBi client secrets saved",
                        info: "",
                    }).then((res) => { });

                    // Show success toast
                    toast.success(isNewCredential ? 'Credentials Added Successfully' : 'Credentials Updated Successfully');
                })
                .catch((error) => {
                    if (error.response && error.response.data === "Duplicate Entry") {
                        const err = {};
                        err.duplicateClientData = "Provided client details already exist.";
                        setFormError(err);
                    } else {
                        // Show error toast
                        toast.error("Something went Wrong, Please try again later");
                    }
                });
        } else {
            const err = {};
            if (!orgUrl) {
                err.orgUrl = "Organisational URL is mandatory";
            }
            if (!powerbiClientId) {
                err.powerbiClientId = "App Client ID is mandatory";
            }
            if (!powerbiClientSecret) {
                err.powerbiClientSecret = "App Client Secret is mandatory";
            }
            if (!powerbiTenantId) {
                err.powerbiTenantId = "Tenant ID is mandatory";
            }
            setFormError(err);
        }
    }

    function saveTableauCredentials() {
        if (orgUrl && tableauClientId && tableauSecretId && tableauSecretValue && tableauUsername) {
            // Remove error messages
            setFormError({});

            const isNewCredential = saveTableauUpdate || isConfiguring;
            const axiosRequest = isNewCredential
                ? axios.post(`${baseURL}/saveTableauClientConfiguration`, {
                    appClientId: tableauClientId,
                    appSecretId: tableauSecretId,
                    appSecretValue: tableauSecretValue,
                    adminUsername: tableauUsername,
                })
                : axios.put(`${baseURL}/updateTableauClientConfiguration`, {
                    appClientId: tableauClientId,
                    appSecretId: tableauSecretId,
                    appSecretValue: tableauSecretValue,
                    adminUsername: tableauUsername,
                });

            axiosRequest
                .then(function (response) {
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
                    }).then((res) => { });

                    // Show success toast
                    toast.success(isNewCredential ? 'Credentials Added Successfully' : 'Credentials Updated Successfully');
                })
                .catch((error) => {
                    if (error.response && error.response.data === "Duplicate Entry") {
                        const err = {};
                        err.duplicateClientData = "Provided client details already exist.";
                        setFormError(err);
                    } else {
                        // Show error toast
                        toast.error("Something went Wrong, Please try again later");
                    }
                });
        } else {
            const err = {};
            if (!orgUrl) {
                err.orgUrl = "Organisational URL is mandatory";
            }
            if (!tableauClientId) {
                err.tableauClientId = "App Client ID is mandatory";
            }
            if (!tableauSecretId) {
                err.tableauSecretId = "App Secret ID is mandatory";
            }
            if (!tableauSecretValue) {
                err.tableauSecretValue = "App Secret Value is mandatory";
            }
            if (!tableauUsername) {
                err.tableauUsername = "Username is mandatory";
            }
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
                setClientIdVisibility(prev => !prev);
                break;
            case "clientSecret":
                setClientSecretVisibility(prev => !prev);
                break;
            case "powerbiClientId":
                setPowerbiClientIdVisibility(prev => !prev);
                break;
            case "powerbiClientSecret":
                setPowerbiClientSecretVisibility(prev => !prev);
                break;
            case "tenantId":
                setTenantIdVisibility(prev => !prev);
                break;
            case "tableauSecretId":
                setTableauSecretIdVisibility(prev => !prev);
                break;
            case "tableauClientId":
                setTableauClientIdVisibility(prev => !prev);
                break;
            case "tableauSecretValue":
                setTableauSecretValueVisibility(prev => !prev);
                break;
            case "adminUsername":
                setAdminUsernameVisibility(prev => !prev);
                break;
            default:
                console.warn('Unknown visibility type:', visibilityType);
                break;
            /* ─── SNOWFLAKE ─── */
            case 'snowUsername':
                setSnowUsernameVisibility(prev => !prev);
                break;
            case 'snowPassword':
                setSnowPasswordVisibility(prev => !prev);
                break;
            case 'snowAccountId':
                setSnowAccountIdVisibility(prev => !prev);
                break;
            case 'mysqlUsername':
                setMysqlUsernameVisibility(v => !v);
                break;
            case 'mysqlPassword':
                setMysqlPasswordVisibility(v => !v);
                break;
            case 'mysqlHost':
                setMysqlHostVisibility(v => !v);
                break;
            case 'mssqlUsername':
                setMssqlUsernameVisibility(v => !v); break;
            case 'mssqlPassword':
                setMssqlPasswordVisibility(v => !v); break;
            case 'mssqlServer':
                setMssqlServerVisibility(v => !v); break;
            case 'lhAzureClientId': setLhAzureClientIdVisibility(v => !v); break;
            case 'lhAzureClientSecret': setLhAzureClientSecretVisibility(v => !v); break;
            case 'lhAzureTenantId': setLhAzureTenantIdVisibility(v => !v); break;
            case 'lhSqlServer': setLhSqlServerVisibility(v => !v); break;
            case 'lhSqlDatabase': setLhSqlDatabaseVisibility(v => !v); break;


        }


    };



    // -------------NEW VERSION FUNCTIONS AND STATES-------------------------





    return (
        <div className="py-8 px-10">
            <label className="px-3 text-2xl text-gray-900 capitalize font-medium">
                Configure Details
            </label>

            <div className="flex items-center justify-between mt-4">
                {/* Left tab group */}
                <div className="flex space-x-2">
                    <div className="flex space-x-1 bg-gray-100 p-1 rounded-md">
                        <button
                            onClick={() => handlePrimaryTabClick('BiPlatforms')}
                            className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition ${primaryActiveTab === 'BiPlatforms'
                                ? `bg-white text-${selectedColor}-600 font-semibold shadow`
                                : 'text-gray-700 hover:bg-white'
                                }`}
                        >
                            <BiNetworkChart size={16} />
                            <span>Bi Platforms</span>
                        </button>
                        <button
                            onClick={() => handlePrimaryTabClick('Databases')}
                            className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition ${primaryActiveTab === 'Databases'
                                ? `bg-white text-${selectedColor}-600 font-semibold shadow`
                                : 'text-gray-700 hover:bg-white'
                                }`}
                        >
                            <TbDatabase size={16} />
                            <span>Databases</span>
                        </button>


                    </div>
                </div>

            </div>

            {primaryActiveTab === 'BiPlatforms' && (

                <div className="mt-8 flex justify-between items-center border-b border-gray-200">
                    <div className="flex overflow-x-auto overflow-y-hidden whitespace-nowrap">
                        {hasDomo && (
                            <button
                                className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === 'Domo'
                                    ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                    : 'text-gray-700 border-b-2 border-transparent'
                                    } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                onClick={() => handleTabClick('Domo')}
                            >
                                <img src={Domo} alt='Domo' className="w-4 h-4 mx-1 sm:w-6 sm:h-6" />
                                <span className="mx-1 text-sm sm:text-base font-medium">
                                    DOMO
                                </span>
                            </button>
                        )}
                        {hasPowerBI && (
                            <button
                                className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === 'PowerBi'
                                    ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                    : 'text-gray-700 border-b-2 border-transparent'
                                    } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                onClick={() => handleTabClick('PowerBi')}
                            >
                                <img src={PowerBi} alt='PowerBi' className="w-4 h-4 mx-1 sm:w-6 sm:h-6" />
                                <span className="mx-1 text-sm sm:text-base font-medium">
                                    Power BI
                                </span>
                            </button>
                        )}

                        {hasTableau && (
                            <button
                                className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === 'Tableau'
                                    ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                    : 'text-gray-700 border-b-2 border-transparent'
                                    } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                onClick={() => handleTabClick('Tableau')}
                            >
                                <img src={tableau} alt='Tableau' className="w-4 h-4 mx-1 sm:w-6 sm:h-6" />
                                <span className="mx-1 text-sm sm:text-base font-medium">
                                    Tableau
                                </span>
                            </button>
                        )}



                    </div>

                    <button
                        type="button"
                        className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-2 py-2 mb-1 leading-5 font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                        onClick={() => setEditMode(true)}
                    >
                        <FiEdit className="w-4 h-4 mx-1" />
                        <span className="text-sm">Edit Credentials</span>
                    </button>
                </div>
            )}
            {primaryActiveTab === 'Databases' && (

                <>
                    <div className="mt-8 flex justify-between items-center border-b border-gray-200">
                        <div className="flex overflow-x-auto overflow-y-hidden whitespace-nowrap">
                            <button
                                className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === 'Snowflake'
                                    ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                    : 'text-gray-700 border-b-2 border-transparent'
                                    } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                onClick={() => handleTabClick('Snowflake')}
                            >
                                <img src={Snowflake} alt="Snowflake" className="w-4 h-4 mx-1 sm:w-6 sm:h-6" />
                                <span className="mx-1 text-sm sm:text-base font-medium">Snowflake</span>
                            </button>
                            <button
                                className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === 'MySQL'
                                    ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                    : 'text-gray-700 border-b-2 border-transparent'
                                    } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                onClick={() => handleTabClick('MySQL')}
                            >
                                {/* use your own MySQL icon here */}
                                <img src={MySQL} alt="MySQL" className="w-4 h-4 mx-1 sm:w-6 sm:h-6" />
                                <span className="mx-1 text-sm sm:text-base font-medium">MySQL</span>
                            </button>
                            <button
                                className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === 'MSSQL'
                                    ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                    : 'text-gray-700 border-b-2 border-transparent'
                                    } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                onClick={() => handleTabClick('MSSQL')}
                            >
                                <img src={MsSQL} alt="MSSQL" className="w-4 h-4 mx-1 sm:w-6 sm:h-6" />
                                <span className="mx-1 text-sm sm:text-base font-medium">MsSQL</span>
                            </button>
                            <button
                                className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === 'Lakehouse'
                                    ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                                    : 'text-gray-700 border-b-2 border-transparent'
                                    } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
                                onClick={() => handleTabClick('Lakehouse')}
                            >
                                <img src={Lakehouse} alt="Lakehouse" className="w-4 h-4 mx-1 sm:w-6 sm:h-6" />
                                <span className="mx-1 text-sm sm:text-base font-medium">Lakehouse</span>
                            </button>

                        </div>
                        <button
                            type="button"
                            className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-2 py-2 mb-1 leading-5 font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                            onClick={() => setEditMode(true)}
                        >
                            <FiEdit className="w-4 h-4 mx-1" />
                            <span className="text-sm">Edit Credentials</span>
                        </button>
                    </div>
                </>
            )}


            <div className='mt-8'>

                {(activeTab === 'PowerBi' && primaryActiveTab === 'BiPlatforms') && (
                    (editMode || isConfiguring || (powerbiClientId && powerbiClientSecret && powerbiTenantId)) ? (
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <form className="space-y-10">

                                <div className="flex items-center space-x-10">
                                    <label htmlFor="powerbiClientId" className="w-36 text-sm font-medium text-gray-700">
                                        App Client ID <span className='text-red-600'>*</span>
                                    </label>
                                    <div className="flex-grow relative">
                                        <input
                                            type={editMode || isConfiguring ? "text" : (powerbiClientIdVisibility ? "text" : "password")}
                                            id="powerbiClientId"
                                            readOnly={!editMode && !isConfiguring}
                                            value={powerbiClientId}
                                            onChange={handlePowerbiCredentialsChange}
                                            className={editMode || isConfiguring
                                                ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
                                                : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`}
                                        />
                                        {!editMode && !isConfiguring && (
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                onClick={handleToggleVisibility}
                                                data-visibility-type="powerbiClientId"
                                            >
                                                {powerbiClientIdVisibility ? (
                                                    <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
                                                ) : (
                                                    <HiOutlineEye className="h-5 w-5 text-gray-400" />
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center space-x-10">
                                    <label htmlFor="powerbiClientSecret" className="w-36 text-sm font-medium text-gray-700">
                                        App Client Secret <span className='text-red-600'>*</span>
                                    </label>
                                    <div className="flex-grow relative">
                                        <input
                                            type={editMode || isConfiguring ? "text" : (powerbiClientSecretVisibility ? "text" : "password")}
                                            id="powerbiClientSecret"
                                            readOnly={!editMode && !isConfiguring}
                                            value={powerbiClientSecret}
                                            onChange={handlePowerbiCredentialsChange}
                                            className={editMode || isConfiguring
                                                ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
                                                : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`}
                                        />
                                        {!editMode && !isConfiguring && (
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                onClick={handleToggleVisibility}
                                                data-visibility-type="powerbiClientSecret"
                                            >
                                                {powerbiClientSecretVisibility ? (
                                                    <HiOutlineEyeOff id='powerbiClientSecretVisibility' className="h-5 w-5 text-gray-400" />
                                                ) : (
                                                    <HiOutlineEye id='powerbiClientSecretVisibility' className="h-5 w-5 text-gray-400" />
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center space-x-10">
                                    <label htmlFor="powerbiTenantId" className="w-36 text-sm font-medium text-gray-700">
                                        Tenant ID <span className='text-red-600'>*</span>
                                    </label>
                                    <div className="flex-grow relative">
                                        <input
                                            type={editMode || isConfiguring ? "text" : (tenantIdVisibility ? "text" : "password")}
                                            id="powerbiTenantId"
                                            readOnly={!editMode && !isConfiguring}
                                            value={powerbiTenantId}
                                            onChange={handlePowerbiCredentialsChange}
                                            className={editMode || isConfiguring
                                                ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
                                                : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`}
                                        />
                                        {!editMode && !isConfiguring && (
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                onClick={handleToggleVisibility}
                                                data-visibility-type="tenantId"

                                            >
                                                {tenantIdVisibility ? (
                                                    <HiOutlineEyeOff id='tenantIdVisibility' className="h-5 w-5 text-gray-400" />
                                                ) : (
                                                    <HiOutlineEye id='tenantIdVisibility' className="h-5 w-5 text-gray-400" />
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <p className="text-sm text-red-600">{formError.duplicateClientData}</p>

                                {(editMode || isConfiguring) && (
                                    <div className="mt-4 flex justify-end space-x-3">
                                        <button
                                            type="button"
                                            className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                                            onClick={() => {
                                                setEditMode(false);
                                                setIsConfiguring(false);
                                                setFormError({});
                                                getPowerBiClientInfoById();
                                            }}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                            onClick={savePowerbiCredentials}
                                        >
                                            Save
                                        </button>
                                    </div>
                                )}
                            </form>
                        </div>
                    ) : (
                        <div className='bg-white rounded-2xl shadow-lg py-6 px-8'>
                            <div>
                                <img src={ConfigureWrench} alt='wrench' className='w-16 h-16' />
                            </div>
                            <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                Configure Power BI credentials to get started
                            </h2>
                            <div className='flex flex-row justify-between mt-3'>
                                <div className='flex flex-col text-gray-600 text-sm gap-2'>
                                    <p>Get started by configuring the tool.</p>
                                    <p>This will allow you to fully utilize all the features of the dashboard.</p>
                                </div>
                                <button
                                    type="button"
                                    className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                    onClick={() => {
                                        setEditMode(true);
                                        setIsConfiguring(true);
                                        setClientId('');
                                        setClientSecret('');
                                    }}
                                >
                                    <GrConfigure className="w-4 h-4 mr-2" />
                                    <span className="text-sm">Configure</span>
                                </button>
                            </div>
                        </div>
                    )
                )}

                {(activeTab === 'Tableau' && primaryActiveTab === 'BiPlatforms') && (
                    (editMode || isConfiguring || (tableauClientId && tableauSecretId && tableauSecretValue && tableauUsername)) ? (
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <form className="space-y-10">

                                <div className="flex items-center space-x-10">
                                    <label htmlFor="tableauClientId" className="w-36 text-sm font-medium text-gray-700">
                                        Client ID <span className='text-red-600'>*</span>
                                    </label>
                                    <div className="flex-grow relative">
                                        <input
                                            type={editMode || isConfiguring ? "text" : (tableauClientIdVisibility ? "text" : "password")}
                                            id="tableauClientId"
                                            readOnly={!editMode && !isConfiguring}
                                            value={tableauClientId}
                                            onChange={handleTableauCredentialsChange}
                                            className={editMode || isConfiguring
                                                ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
                                                : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`}
                                        />
                                        {!editMode && !isConfiguring && (
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                onClick={handleToggleVisibility}
                                                data-visibility-type="tableauClientId"

                                            >
                                                {tableauClientIdVisibility ? (
                                                    <HiOutlineEyeOff id="tableauClientIdVisibility" className="h-5 w-5 text-gray-400" />
                                                ) : (
                                                    <HiOutlineEye id="tableauClientIdVisibility" className="h-5 w-5 text-gray-400" />
                                                )}
                                            </button>
                                        )}
                                    </div>
                                    <p className="mt-1 text-sm text-red-600">{formError.tableauClientId}</p>
                                </div>
                                <div className="flex items-center space-x-10">
                                    <label htmlFor="tableauSecretId" className="w-36 text-sm font-medium text-gray-700">
                                        Secret ID <span className='text-red-600'>*</span>
                                    </label>
                                    <div className="flex-grow relative">
                                        <input
                                            type={editMode || isConfiguring ? "text" : (tableauSecretIdVisibility ? "text" : "password")}
                                            id="tableauSecretId"
                                            readOnly={!editMode && !isConfiguring}
                                            value={tableauSecretId}
                                            onChange={handleTableauCredentialsChange}
                                            className={editMode || isConfiguring
                                                ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
                                                : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`}
                                        />
                                        {!editMode && !isConfiguring && (
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                onClick={handleToggleVisibility}
                                                data-visibility-type="tableauSecretId"

                                            >
                                                {tableauSecretIdVisibility ? (
                                                    <HiOutlineEyeOff id="tableauSecretIdVisibility" className="h-5 w-5 text-gray-400" />
                                                ) : (
                                                    <HiOutlineEye id="tableauSecretIdVisibility" className="h-5 w-5 text-gray-400" />
                                                )}
                                            </button>
                                        )}
                                    </div>
                                    <p className="mt-1 text-sm text-red-600">{formError.tableauSecretId}</p>
                                </div>
                                <div className="flex items-center space-x-10">
                                    <label htmlFor="tableauSecretValue" className="w-36 text-sm font-medium text-gray-700">
                                        Secret Value <span className='text-red-600'>*</span>
                                    </label>
                                    <div className="flex-grow relative">
                                        <input
                                            type={editMode || isConfiguring ? "text" : (tableauSecretValueVisibility ? "text" : "password")}
                                            id="tableauSecretValue"
                                            readOnly={!editMode && !isConfiguring}
                                            value={tableauSecretValue}
                                            onChange={handleTableauCredentialsChange}
                                            className={editMode || isConfiguring
                                                ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
                                                : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`}
                                        />
                                        {!editMode && !isConfiguring && (
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                onClick={handleToggleVisibility}
                                                data-visibility-type="tableauSecretValue"

                                            >
                                                {tableauSecretValueVisibility ? (
                                                    <HiOutlineEyeOff id="tableauSecretValueVisibility" className="h-5 w-5 text-gray-400" />
                                                ) : (
                                                    <HiOutlineEye id="tableauSecretValueVisibility" className="h-5 w-5 text-gray-400" />
                                                )}
                                            </button>
                                        )}
                                    </div>
                                    <p className="mt-1 text-sm text-red-600">{formError.tableauSecretValue}</p>
                                </div>
                                <div className="flex items-center space-x-10">
                                    <label htmlFor="tableauUsername" className="w-36 text-sm font-medium text-gray-700">
                                        Tableau Username <span className='text-red-600'>*</span>
                                    </label>
                                    <div className="flex-grow relative">
                                        <input
                                            type={editMode || isConfiguring ? "text" : (adminUsernameVisibility ? "text" : "password")}
                                            id="tableauUsername"
                                            readOnly={!editMode && !isConfiguring}
                                            value={tableauUsername}
                                            onChange={handleTableauCredentialsChange}
                                            className={editMode || isConfiguring
                                                ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
                                                : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`}
                                        />
                                        {!editMode && !isConfiguring && (
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                onClick={handleToggleVisibility}
                                                data-visibility-type="adminUsername"

                                            >
                                                {adminUsernameVisibility ? (
                                                    <HiOutlineEyeOff id="adminUsernameVisibility" className="h-5 w-5 text-gray-400" />
                                                ) : (
                                                    <HiOutlineEye id="adminUsernameVisibility" className="h-5 w-5 text-gray-400" />
                                                )}
                                            </button>
                                        )}
                                    </div>
                                    <p className="mt-1 text-sm text-red-600">{formError.tableauUsername}</p>
                                </div>

                                <p className="text-sm text-red-600">{formError.duplicateClientData}</p>
                                {/* {(editMode || isConfiguring) && (
                                    <div className="mt-4 flex justify-end space-x-3">
                                        <button
                                            type="button"
                                            className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                                            onClick={() => {
                                                setEditMode(false);
                                                setIsConfiguring(false);
                                                setFormError({});
                                                getTableauClientInfoById();
                                            }}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                            onClick={saveTableauCredentials}
                                        >
                                            Save
                                        </button>
                                    </div>
                                )} */}

                                {(editMode || isConfiguring) && (
                                    <div className="mt-4 flex justify-end space-x-3">
                                        <button
                                            type="button"
                                            className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                                            onClick={() => {
                                                setEditMode(false);
                                                setIsConfiguring(false);
                                                setFormError({});
                                                getTableauClientInfoById();
                                            }}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                            onClick={saveTableauCredentials}
                                        >
                                            Save
                                        </button>
                                    </div>
                                )}
                            </form>
                        </div>
                    ) : (

                        <div className='bg-white rounded-2xl shadow-lg py-6 px-8'>
                            <div>
                                <img src={ConfigureWrench} alt='wrench' className='w-16 h-16' />
                            </div>
                            <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                Configure Tableau credentials to get started
                            </h2>
                            <div className='flex flex-row justify-between mt-3'>
                                <div className='flex flex-col text-gray-600 text-sm gap-2'>
                                    <p>Get started by configuring the tool.</p>
                                    <p>This will allow you to fully utilize all the features of the dashboard.</p>
                                </div>
                                <button
                                    type="button"
                                    className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                    onClick={() => {
                                        setEditMode(true);
                                        setIsConfiguring(true);
                                        setTableauClientId('');
                                        setTableauSecretId('');
                                        setTableauSecretValue('');
                                        setTableauUsername('');
                                    }}
                                >
                                    <GrConfigure className="w-4 h-4 mr-2" />
                                    <span className="text-sm">Configure</span>
                                </button>
                            </div>
                        </div>
                    )
                )}

                {(activeTab === 'Domo' && primaryActiveTab === 'BiPlatforms') && (
                    (clientId && clientSecret) || isConfiguring ? (
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <form className="space-y-10">
                                <div className="flex items-center space-x-10">
                                    <label htmlFor="clientId" className="w-36 text-sm font-medium text-gray-700">
                                        Client ID <span className="text-red-600">*</span>
                                    </label>
                                    <div className="flex-grow relative">
                                        <input
                                            type={editMode || isConfiguring ? "text" : (clientIdVisibility ? "text" : "password")}
                                            id="clientId"
                                            readOnly={!editMode && !isConfiguring}
                                            value={clientId}
                                            onChange={(e) => {
                                                handleClientIdChange(e);
                                                if (e.target.value === '') {
                                                    setEditMode(true);
                                                    setIsConfiguring(true);
                                                }
                                            }}
                                            className={editMode || isConfiguring
                                                ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
                                                : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`}
                                        />
                                        {!editMode && !isConfiguring && (
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                onClick={handleToggleVisibility}
                                                data-visibility-type="clientId"

                                            >
                                                {clientIdVisibility ? (
                                                    <HiOutlineEyeOff id="clientIdVisibility" className="h-5 w-5 text-gray-400" />
                                                ) : (
                                                    <HiOutlineEye id="clientIdVisibility" className="h-5 w-5 text-gray-400" />
                                                )}
                                            </button>
                                        )}
                                    </div>
                                    <p className="mt-1 text-sm text-red-600">{formError.clientId}</p>
                                </div>

                                <div className="flex items-center space-x-10">
                                    <label htmlFor="clientSecret" className="w-36 text-sm font-medium text-gray-700">
                                        Client Secret <span className="text-red-600">*</span>
                                    </label>
                                    <div className="flex-grow relative">
                                        <input
                                            type={editMode || isConfiguring ? "text" : (clientSecretVisibility ? "text" : "password")}
                                            id="clientSecret"
                                            readOnly={!editMode && !isConfiguring}
                                            value={clientSecret}
                                            onChange={(e) => {
                                                handleClientSecretChange(e);
                                                if (e.target.value === '') {
                                                    setEditMode(true);
                                                    setIsConfiguring(true);
                                                }
                                            }}
                                            className={editMode || isConfiguring
                                                ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
                                                : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`}
                                        />
                                        {!editMode && !isConfiguring && (
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                onClick={handleToggleVisibility}
                                                data-visibility-type="clientSecret"

                                            >
                                                {clientSecretVisibility ? (
                                                    <HiOutlineEyeOff id="clientSecretVisibility" className="h-5 w-5 text-gray-400" />
                                                ) : (
                                                    <HiOutlineEye id="clientSecretVisibility" className="h-5 w-5 text-gray-400" />
                                                )}
                                            </button>
                                        )}
                                    </div>
                                    <p className="mt-1 text-sm text-red-600">{formError.clientSecret}</p>
                                </div>

                                <p className="text-sm text-red-600">{formError.duplicateClientData}</p>
                                {(editMode || isConfiguring) && (
                                    <div className="mt-4 flex justify-end space-x-3">
                                        <button
                                            type="button"
                                            className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                                            onClick={() => {
                                                setEditMode(false);
                                                setIsConfiguring(false);
                                                setFormError({});
                                                getClientInfoById();
                                            }}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                            onClick={saveCredentials}
                                        >
                                            Save
                                        </button>
                                    </div>
                                )}
                            </form>
                        </div>
                    ) : (
                        <div className='bg-white rounded-2xl shadow-lg py-6 px-8'>
                            <div>
                                <img src={ConfigureWrench} alt='wrench' className='w-16 h-16' />
                            </div>
                            <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                Configure DOMO credentials to get started
                            </h2>
                            <div className='flex flex-row justify-between mt-3'>
                                <div className='flex flex-col text-gray-600 text-sm gap-2'>
                                    <p>Get started by configuring the tool.</p>
                                    <p>This will allow you to fully utilize all the features of the dashboard.</p>
                                </div>
                                <button
                                    type="button"
                                    className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                    onClick={() => {
                                        setEditMode(true);
                                        setIsConfiguring(true);
                                        setClientId('');
                                        setClientSecret('');
                                    }}
                                >
                                    <GrConfigure className="w-4 h-4 mr-2" />
                                    <span className="text-sm">Configure</span>
                                </button>
                            </div>
                        </div>
                    )
                )}

            </div>

            <div>
                {/* ---------- SNOWFLAKE CREDENTIAL CARD ------------- */}
                {activeTab === 'Snowflake' && (
                    <div className="mt-8">
                        {(editMode || isConfiguring || (snowUsername && snowPassword && snowAccountId)) ? (
                            /* -------------- FORM CARD -------------- */
                            <div className="bg-white rounded-2xl shadow-lg p-6">
                                <form className="space-y-10">
                                    {/* Username */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="snowUsername" className="w-36 text-sm font-medium text-gray-700">
                                            Username <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? 'text' : snowUsernameVisibility ? 'text' : 'password'}
                                                id="snowUsername"
                                                readOnly={!editMode && !isConfiguring}
                                                value={snowUsername}
                                                onChange={handleSnowflakeChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="snowUsername"
                                                >
                                                    {snowUsernameVisibility ? (
                                                        <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
                                                    ) : (
                                                        <HiOutlineEye className="h-5 w-5 text-gray-400" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.snowUsername}</p>
                                    </div>

                                    {/* Password */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="snowPassword" className="w-36 text-sm font-medium text-gray-700">
                                            Password <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? 'text' : snowPasswordVisibility ? 'text' : 'password'}
                                                id="snowPassword"
                                                readOnly={!editMode && !isConfiguring}
                                                value={snowPassword}
                                                onChange={handleSnowflakeChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="snowPassword"
                                                >
                                                    {snowPasswordVisibility ? (
                                                        <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
                                                    ) : (
                                                        <HiOutlineEye className="h-5 w-5 text-gray-400" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.snowPassword}</p>
                                    </div>

                                    {/* Account ID */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="snowAccountId" className="w-36 text-sm font-medium text-gray-700">
                                            Account ID <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? 'text' : snowAccountIdVisibility ? 'text' : 'password'}
                                                id="snowAccountId"
                                                readOnly={!editMode && !isConfiguring}
                                                value={snowAccountId}
                                                onChange={handleSnowflakeChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="snowAccountId"
                                                >
                                                    {snowAccountIdVisibility ? (
                                                        <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
                                                    ) : (
                                                        <HiOutlineEye className="h-5 w-5 text-gray-400" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.snowAccountId}</p>
                                    </div>

                                    <p className="text-sm text-red-600">{formError.duplicateSnowflakeData}</p>

                                    {(editMode || isConfiguring) && (
                                        <div className="mt-4 flex justify-end space-x-3">
                                            <button
                                                type="button"
                                                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                                                onClick={() => {
                                                    setEditMode(false);
                                                    setIsConfiguring(false);
                                                    setFormError({});
                                                    getSnowflakeConfig();
                                                }}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="button"
                                                className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                                onClick={saveSnowflakeCredentials}
                                            >
                                                Save
                                            </button>
                                        </div>
                                    )}
                                </form>
                            </div>
                        ) : (
                            /* -------------- EMPTY-STATE CARD -------------- */
                            <div className="bg-white rounded-2xl shadow-lg py-6 px-8">
                                <div>
                                    <img src={ConfigureWrench} alt="wrench" className="w-16 h-16" />
                                </div>
                                <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                    Configure Snowflake credentials to get started
                                </h2>
                                <div className="flex flex-row justify-between mt-3">
                                    <div className="flex flex-col text-gray-600 text-sm gap-2">
                                        <p>Get started by configuring the tool.</p>
                                        <p>This will allow you to fully utilize all the features of the dashboard.</p>
                                    </div>
                                    <button
                                        type="button"
                                        className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                        onClick={() => {
                                            setEditMode(true);
                                            setIsConfiguring(true);
                                            setSnowUsername('');
                                            setSnowPassword('');
                                            setSnowAccountId('');
                                        }}
                                    >
                                        <GrConfigure className="w-4 h-4 mr-2" />
                                        <span className="text-sm">Configure</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
                {/* ---------- MYSQL CREDENTIAL CARD ------------- */}
                {activeTab === 'MySQL' && (
                    <div className="mt-8">
                        {(editMode || isConfiguring || (mysqlUsername && mysqlPassword && mysqlHost)) ? (
                            /* -------------- FORM CARD -------------- */
                            <div className="bg-white rounded-2xl shadow-lg p-6">
                                <form className="space-y-10">

                                    {/* Username */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="mysqlUsername" className="w-36 text-sm font-medium text-gray-700">
                                            Username <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? 'text' : mysqlUsernameVisibility ? 'text' : 'password'}
                                                id="mysqlUsername"
                                                readOnly={!editMode && !isConfiguring}
                                                value={mysqlUsername}
                                                onChange={handleMysqlChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="mysqlUsername"
                                                >
                                                    {mysqlUsernameVisibility ? (
                                                        <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
                                                    ) : (
                                                        <HiOutlineEye className="h-5 w-5 text-gray-400" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.mysqlUsername}</p>
                                    </div>

                                    {/* Password */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="mysqlPassword" className="w-36 text-sm font-medium text-gray-700">
                                            Password <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? 'text' : mysqlPasswordVisibility ? 'text' : 'password'}
                                                id="mysqlPassword"
                                                readOnly={!editMode && !isConfiguring}
                                                value={mysqlPassword}
                                                onChange={handleMysqlChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="mysqlPassword"
                                                >
                                                    {mysqlPasswordVisibility ? (
                                                        <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
                                                    ) : (
                                                        <HiOutlineEye className="h-5 w-5 text-gray-400" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.mysqlPassword}</p>
                                    </div>

                                    {/* Host */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="mysqlHost" className="w-36 text-sm font-medium text-gray-700">
                                            Host <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? 'text' : mysqlHostVisibility ? 'text' : 'password'}
                                                id="mysqlHost"
                                                readOnly={!editMode && !isConfiguring}
                                                value={mysqlHost}
                                                onChange={handleMysqlChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="mysqlHost"
                                                >
                                                    {mysqlHostVisibility ? (
                                                        <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
                                                    ) : (
                                                        <HiOutlineEye className="h-5 w-5 text-gray-400" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.mysqlHost}</p>
                                    </div>

                                    <p className="text-sm text-red-600">{formError.duplicateMysqlData}</p>

                                    {(editMode || isConfiguring) && (
                                        <div className="mt-4 flex justify-end space-x-3">
                                            <button
                                                type="button"
                                                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                                                onClick={() => {
                                                    setEditMode(false);
                                                    setIsConfiguring(false);
                                                    setFormError({});
                                                    getMysqlConfig();
                                                }}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="button"
                                                className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                                onClick={saveMysqlCredentials}
                                            >
                                                Save
                                            </button>
                                        </div>
                                    )}
                                </form>
                            </div>
                        ) : (
                            /* -------------- EMPTY-STATE CARD -------------- */
                            <div className="bg-white rounded-2xl shadow-lg py-6 px-8">
                                <div>
                                    <img src={ConfigureWrench} alt="wrench" className="w-16 h-16" />
                                </div>
                                <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                    Configure MySQL credentials to get started
                                </h2>
                                <div className="flex flex-row justify-between mt-3">
                                    <div className="flex flex-col text-gray-600 text-sm gap-2">
                                        <p>Get started by configuring the tool.</p>
                                        <p>This will allow you to fully utilize all the features of the dashboard.</p>
                                    </div>
                                    <button
                                        type="button"
                                        className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                        onClick={() => {
                                            setEditMode(true);
                                            setIsConfiguring(true);
                                            setMysqlUsername('');
                                            setMysqlPassword('');
                                            setMysqlHost('');
                                        }}
                                    >
                                        <GrConfigure className="w-4 h-4 mr-2" />
                                        <span className="text-sm">Configure</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
                {/* ---------- MSSQL CREDENTIAL CARD ------------- */}
                {activeTab === 'MSSQL' && (
                    <div className="mt-8">
                        {(editMode || isConfiguring || (mssqlUsername && mssqlPassword && mssqlServer)) ? (
                            /* -------------- FORM CARD -------------- */
                            <div className="bg-white rounded-2xl shadow-lg p-6">
                                <form className="space-y-10">
                                    {/* Username */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="mssqlUsername" className="w-36 text-sm font-medium text-gray-700">
                                            Username <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? "text" : (mssqlUsernameVisibility ? "text" : "password")}
                                                id="mssqlUsername"
                                                readOnly={!editMode && !isConfiguring}
                                                value={mssqlUsername}
                                                onChange={handleMssqlChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="mssqlUsername"
                                                >
                                                    {mssqlUsernameVisibility ? (
                                                        <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
                                                    ) : (
                                                        <HiOutlineEye className="h-5 w-5 text-gray-400" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.mssqlUsername}</p>
                                    </div>

                                    {/* Password */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="mssqlPassword" className="w-36 text-sm font-medium text-gray-700">
                                            Password <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? "text" : (mssqlPasswordVisibility ? "text" : "password")}
                                                id="mssqlPassword"
                                                readOnly={!editMode && !isConfiguring}
                                                value={mssqlPassword}
                                                onChange={handleMssqlChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="mssqlPassword"
                                                >
                                                    {mssqlPasswordVisibility ? (
                                                        <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
                                                    ) : (
                                                        <HiOutlineEye className="h-5 w-5 text-gray-400" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.mssqlPassword}</p>
                                    </div>

                                    {/* Server Name */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="mssqlServer" className="w-36 text-sm font-medium text-gray-700">
                                            Server Name <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? "text" : (mssqlServerVisibility ? "text" : "password")}
                                                id="mssqlServer"
                                                readOnly={!editMode && !isConfiguring}
                                                value={mssqlServer}
                                                onChange={handleMssqlChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="mssqlServer"
                                                >
                                                    {mssqlServerVisibility ? (
                                                        <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
                                                    ) : (
                                                        <HiOutlineEye className="h-5 w-5 text-gray-400" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.mssqlServer}</p>
                                    </div>

                                    <p className="text-sm text-red-600">{formError.duplicateMssqlData}</p>

                                    {(editMode || isConfiguring) && (
                                        <div className="mt-4 flex justify-end space-x-3">
                                            <button
                                                type="button"
                                                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                                                onClick={() => {
                                                    setEditMode(false);
                                                    setIsConfiguring(false);
                                                    setFormError({});
                                                    getMssqlConfig();
                                                }}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="button"
                                                className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                                onClick={saveMssqlCredentials}
                                            >
                                                Save
                                            </button>
                                        </div>
                                    )}
                                </form>
                            </div>
                        ) : (
                            /* -------------- EMPTY-STATE CARD -------------- */
                            <div className="bg-white rounded-2xl shadow-lg py-6 px-8">
                                <div>
                                    <img src={ConfigureWrench} alt="wrench" className="w-16 h-16" />
                                </div>
                                <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                    Configure MSSQL credentials to get started
                                </h2>
                                <div className="flex flex-row justify-between mt-3">
                                    <div className="flex flex-col text-gray-600 text-sm gap-2">
                                        <p>Get started by configuring the tool.</p>
                                        <p>This will allow you to fully utilize all the features of the dashboard.</p>
                                    </div>
                                    <button
                                        type="button"
                                        className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                        onClick={() => {
                                            setEditMode(true);
                                            setIsConfiguring(true);
                                            setMssqlUsername('');
                                            setMssqlPassword('');
                                            setMssqlServer('');
                                        }}
                                    >
                                        <GrConfigure className="w-4 h-4 mr-2" />
                                        <span className="text-sm">Configure</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ---------- LAKEHOUSE CREDENTIAL CARD ------------- */}
                {activeTab === 'Lakehouse' && (
                    <div className="mt-8">
                        {(editMode || isConfiguring || (lhAzureClientId && lhAzureClientSecret && lhAzureTenantId && lhSqlServer && lhSqlDatabase)) ? (
                            /* -------------- FORM CARD -------------- */
                            <div className="bg-white rounded-2xl shadow-lg p-6">
                                <form className="space-y-10">
                                    {/* Azure Client ID */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="lhAzureClientId" className="w-36 text-sm font-medium text-gray-700">
                                            Azure Client ID <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? 'text' : lhAzureClientIdVisibility ? 'text' : 'password'}
                                                id="lhAzureClientId"
                                                readOnly={!editMode && !isConfiguring}
                                                value={lhAzureClientId}
                                                onChange={handleLakehouseChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="lhAzureClientId"
                                                >
                                                    {lhAzureClientIdVisibility ? <HiOutlineEyeOff className="h-5 w-5 text-gray-400" /> : <HiOutlineEye className="h-5 w-5 text-gray-400" />}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.lhAzureClientId}</p>
                                    </div>

                                    {/* Azure Client Secret */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="lhAzureClientSecret" className="w-36 text-sm font-medium text-gray-700">
                                            Azure Client Secret <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? 'text' : lhAzureClientSecretVisibility ? 'text' : 'password'}
                                                id="lhAzureClientSecret"
                                                readOnly={!editMode && !isConfiguring}
                                                value={lhAzureClientSecret}
                                                onChange={handleLakehouseChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="lhAzureClientSecret"
                                                >
                                                    {lhAzureClientSecretVisibility ? <HiOutlineEyeOff className="h-5 w-5 text-gray-400" /> : <HiOutlineEye className="h-5 w-5 text-gray-400" />}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.lhAzureClientSecret}</p>
                                    </div>

                                    {/* Azure Tenant ID */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="lhAzureTenantId" className="w-36 text-sm font-medium text-gray-700">
                                            Azure Tenant ID <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? 'text' : lhAzureTenantIdVisibility ? 'text' : 'password'}
                                                id="lhAzureTenantId"
                                                readOnly={!editMode && !isConfiguring}
                                                value={lhAzureTenantId}
                                                onChange={handleLakehouseChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="lhAzureTenantId"
                                                >
                                                    {lhAzureTenantIdVisibility ? <HiOutlineEyeOff className="h-5 w-5 text-gray-400" /> : <HiOutlineEye className="h-5 w-5 text-gray-400" />}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.lhAzureTenantId}</p>
                                    </div>

                                    {/* SQL Server */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="lhSqlServer" className="w-36 text-sm font-medium text-gray-700">
                                            SQL Server <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? 'text' : lhSqlServerVisibility ? 'text' : 'password'}
                                                id="lhSqlServer"
                                                readOnly={!editMode && !isConfiguring}
                                                value={lhSqlServer}
                                                onChange={handleLakehouseChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="lhSqlServer"
                                                >
                                                    {lhSqlServerVisibility ? <HiOutlineEyeOff className="h-5 w-5 text-gray-400" /> : <HiOutlineEye className="h-5 w-5 text-gray-400" />}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.lhSqlServer}</p>
                                    </div>

                                    {/* SQL Database */}
                                    <div className="flex items-center space-x-10">
                                        <label htmlFor="lhSqlDatabase" className="w-36 text-sm font-medium text-gray-700">
                                            SQL Database <span className="text-red-600">*</span>
                                        </label>
                                        <div className="flex-grow relative">
                                            <input
                                                type={editMode || isConfiguring ? 'text' : lhSqlDatabaseVisibility ? 'text' : 'password'}
                                                id="lhSqlDatabase"
                                                readOnly={!editMode && !isConfiguring}
                                                value={lhSqlDatabase}
                                                onChange={handleLakehouseChange}
                                                className={
                                                    editMode || isConfiguring
                                                        ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
                                                        : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
                                                }
                                            />
                                            {!editMode && !isConfiguring && (
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={handleToggleVisibility}
                                                    data-visibility-type="lhSqlDatabase"
                                                >
                                                    {lhSqlDatabaseVisibility ? <HiOutlineEyeOff className="h-5 w-5 text-gray-400" /> : <HiOutlineEye className="h-5 w-5 text-gray-400" />}
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-red-600">{formError.lhSqlDatabase}</p>
                                    </div>

                                    <p className="text-sm text-red-600">{formError.duplicateLakehouseData}</p>

                                    {(editMode || isConfiguring) && (
                                        <div className="mt-4 flex justify-end space-x-3">
                                            <button
                                                type="button"
                                                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                                                onClick={() => {
                                                    setEditMode(false);
                                                    setIsConfiguring(false);
                                                    setFormError({});
                                                    getLakehouseConfig();
                                                }}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="button"
                                                className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                                onClick={saveLakehouseCredentials}
                                            >
                                                Save
                                            </button>
                                        </div>
                                    )}
                                </form>
                            </div>
                        ) : (
                            /* -------------- EMPTY-STATE CARD -------------- */
                            <div className="bg-white rounded-2xl shadow-lg py-6 px-8">
                                <div>
                                    <img src={ConfigureWrench} alt="wrench" className="w-16 h-16" />
                                </div>
                                <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
                                    Configure Lakehouse credentials to get started
                                </h2>
                                <div className="flex flex-row justify-between mt-3">
                                    <div className="flex flex-col text-gray-600 text-sm gap-2">
                                        <p>Get started by configuring the tool.</p>
                                        <p>This will allow you to fully utilize all the features of the dashboard.</p>
                                    </div>
                                    <button
                                        type="button"
                                        className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                        onClick={() => {
                                            setEditMode(true);
                                            setIsConfiguring(true);
                                            setLhAzureClientId('');
                                            setLhAzureClientSecret('');
                                            setLhAzureTenantId('');
                                            setLhSqlServer('');
                                            setLhSqlDatabase('');
                                        }}
                                    >
                                        <GrConfigure className="w-4 h-4 mr-2" />
                                        <span className="text-sm">Configure</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}




            </div>
        </div>
    );
}

export default Configure