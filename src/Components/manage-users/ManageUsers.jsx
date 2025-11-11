// import React, { useState, useEffect } from "react";
// import { IoSearchOutline } from "react-icons/io5";
// import { useDebounce } from "use-debounce";
// import { FiDownload } from "react-icons/fi";
// import { IoIosAdd } from "react-icons/io";
// import { DataGrid, GridActionsCellItem } from "@mui/x-data-grid";
// import Menu from "@mui/material/Menu";
// import MenuItem from "@mui/material/MenuItem";
// import MoreVertIcon from "@mui/icons-material/MoreVert";
// import { styled } from "@mui/material/styles";
// import axios from "axios";
// import { baseURL } from "../../constants.js";
// import jwt_decode from "jwt-decode";
// import toast from "react-hot-toast";
// import * as XLSX from "xlsx";
// import { useNavigate } from "react-router-dom";
// import { FiTrash2 } from "react-icons/fi";
// import { useTheme } from "../../ThemeContext.jsx"; // Import useTheme
// import { Switch } from "@mui/material";

// const StyledDataGrid = styled(DataGrid)({
//   "& .MuiDataGrid-columnHeader": {
//     backgroundColor: `#f1f5f9`, // Optional: Change column headers background color
//     borderBottom: "1px solid #dbeafe", // Added border bottom
//   },
//   "& .MuiDataGrid-footerContainer": {
//     backgroundColor: `#f1f5f9`, // Tailwind CSS bg-grey-50 equivalent
//   },
//   "& .user-column-bold": {
//     fontWeight: "bold",
//   },
// });

// const ManageUsers = () => {
//   const { selectedColor } = useTheme();

//   const [superAdmin, setSuperAdmin] = useState({});
//   const navigate = useNavigate();
//   const [users, setUsers] = useState([]);
//   const [usersLoading, setUsersLoading] = useState(true);
//   const [filteredUsers, setFilteredUsers] = useState([]);
//   const [userList, setUserList] = useState([]);
//   const [selectedUser, setSelectedUser] = useState({
//     label: "Search Users",
//     value: "",
//   });
//   const [searchText, setSearchText] = useState("");
//   const [debouncedSearchText] = useDebounce(searchText, 300); // Reduced debounce time for responsiveness
//   const [anchorEl, setAnchorEl] = useState(null);
//   const [currentRow, setCurrentRow] = useState(null);

//   const [userAIStatus, setUserAIStatus] = useState({});

//   // ✅ INIT from full users list; supports ai_enable or ai_enabled
//   useEffect(() => {
//     const initial = {};
//     users.forEach((u) => {
//       initial[u.id] = Boolean(u.ai_enable ?? u.ai_enabled ?? false);
//     });
//     setUserAIStatus(initial);
//   }, [users]);

//   const decoded = jwt_decode(localStorage.getItem("auth"));
//   const loggedInUserId = decoded.adminId;
//   const loggedInUser = [
//     {
//       firstName: decoded.firstName,
//       lastName: decoded.lastName,
//       role: "Admin",
//       email: decoded.workEmail,
//       contact: decoded.phone,
//       jobTitle: decoded.jobTitle,
//       department: decoded.department,
//       location: decoded.location,
//     },
//   ];

//   const [firstName, setFirstName] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [lastName, setLastName] = useState("");
//   const [role, setRole] = useState("");
//   const [jobTitle, setJobTitle] = useState("");
//   const [email, setEmail] = useState("");
//   const [phone, setPhone] = useState("");
//   const [department, setDepartment] = useState("");
//   const [location, setLocation] = useState("");

//   const handleChangeFirstName = (event) => {
//     setFirstName(event.target.value);
//   };

//   const handleChangeLastName = (event) => {
//     setLastName(event.target.value);
//   };

//   const handleChangeRole = (event) => {
//     setRole(event.target.value);
//   };

//   const handleChangeJobTitle = (event) => {
//     setJobTitle(event.target.value);
//   };

//   const handleChangeEmail = (event) => {
//     setEmail(event.target.value);
//   };

//   const handleChangePhone = (event) => {
//     setPhone(event.target.value);
//   };

//   const handleChangeDepartment = (event) => {
//     setDepartment(event.target.value);
//   };

//   const handleChangeLocation = (event) => {
//     setLocation(event.target.value);
//   };

//   const getSuperAdminDetails = () => {
//     axios.get(`${baseURL}/getSuperAdminDetails`).then((res) => {
//       setSuperAdmin(res.data.superAdmin);
//     });
//   };

//   useEffect(() => {
//     getAllUsers();
//     getSuperAdminDetails();
//   }, []);

//   const [formError, setFormError] = useState({});

//   // ---------- Add User States Start

//   const [showAddUser, setShowAddUser] = useState(false);
//   const handleShowAddUser = () => setShowAddUser(true);
//   const handleCloseAddUser = () => {
//     setShowAddUser(false);
//     // Reset form fields
//     setFirstName("");
//     setLastName("");
//     setEmail("");
//     setRole("");
//     setJobTitle("");
//     setPhone("");
//     setDepartment("");
//     setLocation("");
//     setFormError({});
//   };

//   const handleSaveInfo = (e) => {
//     e.preventDefault();

//     if (firstName && lastName && email && role && jobTitle) {
//       setLoading(true);
//       axios
//         .post(`${baseURL}/registerUsers`, {
//           firstName,
//           lastName,
//           workEmail: email,
//           jobTitle,
//           phone: phone || null,
//           role,
//           department: department || null,
//           location: location || null,
//         })
//         .then(function (response) {
//           const { message, insertId } = response.data;

//           if (message === "User already registered!") {
//             toast.error("User with the same Email already exists.");
//           } else if (message === "Organization limit not set for this org") {
//             toast.error("Organization user limit is not configured.");
//           } else if (message === "User limit reached for this organization") {
//             toast.error("User limit reached. Cannot add more users.");
//           } else if (message === "saved") {
//             // Log event
//             axios.post(`${baseURL}/logAdminEvent`, {
//               eventType: "user created",
//               info: `userName = ${firstName} ${lastName}, userId = ${insertId}`,
//             });

//             getAllUsers();
//             handleCloseAddUser();
//             toast.success("User added successfully");
//           } else {
//             toast.error("Unexpected response from server. Please try again.");
//           }

//           setLoading(false);
//         })
//         .catch(function (error) {
//           const { message } = error.response.data;

//           if (message === "Organization limit not set for this org") {
//             toast.error("Organization user limit is not configured.");
//           } else if (message === "User limit reached for this organization") {
//             toast.error("User limit reached. Cannot add more users.");
//           } else {
//             toast.error("Something went wrong, try again later");
//           }
//           setLoading(false);
//         });
//     } else {
//       const err = {};
//       if (!firstName) err.firstName = "First Name is mandatory";
//       if (!lastName) err.lastName = "Last Name is mandatory";
//       if (!email) err.email = "Email is mandatory";
//       if (!role) err.role = "Role is mandatory";
//       if (!jobTitle) err.jobTitle = "Job Title is mandatory";
//       setFormError(err);
//     }
//   };

//   const [showBulkImport, setShowBulkImport] = useState(false);
//   const [excel, setExcel] = useState("");
//   const [importedData, setImportedData] = useState([]);
//   const [validData, setValidData] = useState([]);
//   const [missingColumns, setMissingColumns] = useState([]);

//   const handleShowBulkImport = () => setShowBulkImport(true);
//   const requiredFields = ["firstName", "lastName", "role", "email"];

//   const handleBulkClose = () => {
//     setShowBulkImport(false);
//     setFormError({});
//     setImportedData([]);
//     setExcel("");
//   };

//   const handleExport = (e) => {
//     e.preventDefault();
//     var wb = XLSX.utils.book_new();
//     const ws = XLSX.utils.json_to_sheet(loggedInUser);

//     XLSX.utils.book_append_sheet(wb, ws, "Bulk Import Template");

//     XLSX.writeFile(wb, "BulkUserImport.xlsx");
//   };

//   const readExcel = (file) => {
//     const promise = new Promise((resolve, reject) => {
//       const fileReader = new FileReader();
//       fileReader.readAsArrayBuffer(file);

//       fileReader.onload = (e) => {
//         const bufferArray = e.target.result;

//         const wb = XLSX.read(bufferArray, { type: "buffer" });
//         const wbSheetName = wb.SheetNames[0];
//         const ws = wb.Sheets[wbSheetName];

//         const data = XLSX.utils.sheet_to_json(ws);

//         resolve(data);
//       };

//       fileReader.onerror = (error) => {
//         reject(error);
//       };
//     });

//     promise.then((data) => {
//       setImportedData(data);
//       setExcel(file);
//     });
//   };


//   const handleBulkImport = () => {
//     setFormError({});
//     if (importedData.length) {
//       // Get Array of obj properties
//       const objProperties = importedData.map((obj) =>
//         Object.getOwnPropertyNames(obj)
//       );
//       const nullColumns = objProperties.map((x) =>
//         requiredFields.filter((keys) => !x.includes(keys))
//       );

//       const result = nullColumns.reduce(
//         (accumulator, value) => accumulator.concat(value),
//         []
//       );
//       setMissingColumns(result);

//       if (!result.length) {
//         const formData = new FormData();
//         formData.append("excel", excel);

//         axios
//           .post(baseURL + "/uploadUsersFile", formData, {})
//           .then((res) => {
//             const { totalRecords, successCount, failCount, message } = res.data;

//             // Log event
//             axios
//               .post(`${baseURL}/logAdminEvent`, {
//                 eventType: "bulk users created",
//                 info: `Total: ${totalRecords}, Success: ${successCount}, Failed: ${failCount}`,
//               })
//               .then(() => {
//                 getAllUsers();
//                 handleBulkClose();

//                 if (successCount > 0) {
//                   toast.success(message || "Data imported successfully");
//                 } else {
//                   toast.error(message || "No users were imported");
//                 }
//               })
//               .catch(() => {
//                 toast.error("Something went wrong while logging the event");
//               });
//           })
//           .catch(() => {
//             toast.error("Something went wrong. Please try again");
//           });
//       } else {
//         const err = {};
//         err.InvalidData = "Invalid Data";
//         setFormError(err);
//         toast.error("Invalid data. Please check your file and try again");
//       }
//     } else {
//       const err = {};
//       err.FileNotFound = "Please select a file.";
//       setFormError(err);
//     }
//   };

//   const [selectedRows, setSelectedRows] = useState([]);
//   const [deleteModalShow, setDeleteModalShow] = useState(false);
//   const [deleteUserObj, setDeleteUserObj] = useState([]);



//   function deleteUsers() {
//     const deletePromises = deleteUserObj.map((userObject) =>
//       axios
//         .delete(`${baseURL}/deleteUser/${userObject.id}/${userObject.role}`)
//         .then(() =>
//           axios.post(`${baseURL}/logAdminEvent`, {
//             eventType: "user deleted",
//             info: `userName = ${userObject.first_name} ${userObject.last_name}`,
//           })
//         )
//     );

//     Promise.all(deletePromises)
//       .then(() => {
//         getAllUsers();
//         setFormError({});
//         setDeleteModalShow(false);
//         setDeleteUserObj([]);

//         if (deleteUserObj.length === 1) {
//           toast.success(
//             `User ${deleteUserObj[0].first_name} ${deleteUserObj[0].last_name} has been successfully deleted.`
//           );
//         } else {
//           toast.success(
//             `${deleteUserObj.length} users have been successfully deleted.`
//           );
//         }
//       })
//       .catch((error) => {
//         console.error("Error deleting users:", error);

//         if (deleteUserObj.length === 1) {
//           toast.error(
//             `Failed to delete user ${deleteUserObj[0].first_name} ${deleteUserObj[0].last_name}. Please try again.`
//           );
//         } else {
//           toast.error(`Failed to delete users. Please try again.`);
//         }
//       });
//   }

//   const handleDeleteUserClick = (ids) => {
//     const idsArray = Array.isArray(ids) ? ids : [ids];
//     const foundUsers = users.filter((user) => idsArray.includes(user.id));
//     setDeleteUserObj(foundUsers);
//     setDeleteModalShow(true);
//   };

//   // ----------Delete Row End

//   useEffect(() => {
//     getAllUsers();
//   }, []);

//   useEffect(() => {
//     setFilteredUsers(
//       users.filter((user) =>
//         `${user.first_name} ${user.last_name}`
//           .toLowerCase()
//           .includes(debouncedSearchText.toLowerCase())
//       )
//     );
//   }, [debouncedSearchText, users]);

//   function getAllUsers() {
//     setUsersLoading(true);
//     axios

//       .get(`${baseURL}/getAllUsersByOrgId`)
//       .then(function (response) {
//         const loggedInUserRemoved = response.data.users.filter(
//           (u) => u.id !== loggedInUserId
//         );
//         setUsers(loggedInUserRemoved);
//         const dashboardOptions = response.data?.users.map((user) => ({
//           value: user.id,
//           label: user.first_name + " " + user.last_name,
//           key: user.role,
//         }));
//         setUserList(dashboardOptions);
//       })
//       .catch(function (error) {
//         // console.log(error);
//       })
//       .finally(() => {
//         setUsersLoading(false);
//       });
//   }

//   const handleOpenMenu = (event, row) => {
//     setAnchorEl(event.currentTarget);
//     setCurrentRow(row);
//     // console.log('Opening menu for row:', row);
//   };

//   const handleCloseMenu = () => {
//     setAnchorEl(null);
//     setCurrentRow(null);
//   };

//   const editUser = (userId) => {
//     navigate("/dashboard/settings/manage-users/edit-users/" + userId);
//   };

//   const columns = [
//     {
//       field: "number",
//       headerName: "Id",
//       width: 70,
//       align: "left",
//       headerAlign: "left",
//     },
//     { field: "user", headerName: "Users", flex: 1 },
//     { field: "role", headerName: "Role", flex: 1 },
//     { field: "department", headerName: "Department", flex: 1 },
//     { field: "location", headerName: "Location", flex: 1 },
//     // { field: 'dashboards', headerName: 'Dashboards', type: 'number', flex: 1, align: 'left', headerAlign: 'left' },
//     {
//       field: "aiEnabled",
//       headerName: "AI Enable",
//       width: 120,
//       align: "center",
//       headerAlign: "center",
//       type: "boolean",
//       renderCell: (params) => (
//         <Switch
//           checked={params.value}
//           onChange={
//             (event) =>
//               handleAIToggle(
//                 params.row.orgId,
//                 params.row.id,
//                 event.target.checked
//               ) // ← send orgId + userId
//           }
//           color="primary"
//           size="small"
//         />
//       ),
//     },
//     {
//       field: "actions",
//       headerName: "Actions",
//       width: 100,
//       align: "center",
//       headerAlign: "center",
//       renderCell: (params) => (
//         <>
//           <GridActionsCellItem
//             icon={<MoreVertIcon />}
//             label="Options"
//             onClick={(event) => handleOpenMenu(event, params.row)}
//           />
//           <Menu
//             anchorEl={anchorEl}
//             open={Boolean(anchorEl) && currentRow?.id === params.row.id}
//             onClose={handleCloseMenu}
//           >
//             <MenuItem
//               onClick={() => {
//                 editUser(params.row.id);
//                 handleCloseMenu();
//               }}
//             >
//               View
//             </MenuItem>
//             <MenuItem
//               onClick={() => {
//                 handleDeleteUserClick(params.row.id);
//                 handleCloseMenu();
//               }}
//             >
//               Delete
//             </MenuItem>
//           </Menu>
//         </>
//       ),
//     },
//   ];

//   const rows = filteredUsers.map((user, index) => ({
//     id: user.id,
//     orgId: user.organisation_id, // ← add this
//     number: index + 1,
//     user: `${user.first_name} ${user.last_name}`,
//     role: user.role === 2 ? "User" : "Admin",
//     department: user.department ?? "N/A",
//     location: user.location ?? "N/A",
//     // dashboards: user.count ?? 0,
//     aiEnabled:
//       userAIStatus[user.id] ??
//       Boolean(user.ai_enable ?? user.ai_enabled ?? false),
//   }));

//   // Handler function for AI toggle (add this to your component)
//   const handleAIToggle = async (orgId, userId, isEnabled) => {
//     // Optimistic UI
//     setUserAIStatus((prev) => ({ ...prev, [userId]: isEnabled }));

//     try {
//       const { data } = await axios.put(
//         `${baseURL}/v1/features/admin/${orgId}/${userId}/toggle-ai`
//       );

//       // Sync with server’s truth
//       setUserAIStatus((prev) => ({ ...prev, [userId]: Boolean(data.enabled) }));
//       if (data?.message) {
//         toast.success(data.message);
//       } else {
//         toast.success(
//           `AI ${data.enabled ? "enabled" : "disabled"} successfully`
//         );
//       }
//     } catch (err) {
//       // Revert on failure
//       setUserAIStatus((prev) => ({ ...prev, [userId]: !isEnabled }));
//       toast.error(
//         err?.response?.data?.message ||
//         "Failed to update AI status. Please try again."
//       );
//       console.error("toggle-ai error:", err);
//     }
//   };

//   return (
//     <div className="py-8 px-10">
//       <label className="px-3 text-2xl text-gray-900 capitalize font-medium">
//         User Details
//       </label>

//       <div className="mt-3 flex justify-between items-center border-b border-gray-200">
//         <div className="flex overflow-x-auto overflow-y-hidden whitespace-nowrap">
//           <div className="relative mt-3 mb-3 text-sm">
//             <span className="absolute inset-y-0 left-0 flex items-center pl-3">
//               <IoSearchOutline className="w-5 h-5 text-gray-400" />
//             </span>
//             <input
//               type="text"
//               className="w-full py-1.5 pl-10 pr-4 text-gray-700 bg-gray-50 border rounded outline-none"
//               placeholder="Search Users"
//               value={searchText}
//               onChange={(e) => setSearchText(e.target.value)}
//             />
//           </div>
//         </div>

//         <div className="flex space-x-5">
//           {selectedRows.length > 0 && (
//             <button
//               type="button"
//               className="inline-flex justify-center items-center rounded bg-red-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
//               onClick={() => handleDeleteUserClick(selectedRows)}
//             >
//               <FiTrash2 className="w-4 h-4 mx-1" />
//               <span className="text-sm">
//                 Delete Selected ({selectedRows.length})
//               </span>
//             </button>
//           )}
//           <button
//             type="button"
//             className={`inline-flex justify-center items-center rounded bg-white px-3 py-2 mb-1 text-xs font-semibold text-${selectedColor}-500 border border-${selectedColor}-500 shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-500 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
//             onClick={handleShowBulkImport}
//           >
//             <FiDownload className="w-4 h-4 mx-1" />
//             <span className="text-sm">Bulk Import</span>
//           </button>
//           <button
//             type="button"
//             className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
//             onClick={handleShowAddUser} // ---------- Add User Event Binding
//           >
//             <IoIosAdd className="w-5 h-5 mx-1" />
//             <span className="text-sm">Add Users</span>
//           </button>
//         </div>
//       </div>

//       <div className="mt-6" style={{ height: "auto", width: "100%" }}>
//         <StyledDataGrid
//           rows={rows}
//           columns={columns}
//           loading={usersLoading}
//           rowHeight={45}
//           columnHeaderHeight={50}
//           initialState={{
//             pagination: { paginationModel: { pageSize: 100 } },
//           }}
//           pageSizeOptions={[50, 100]}
//           autoHeight
//           checkboxSelection
//           disableSelectionOnClick
//           disableRowSelectionOnClick
//           onRowSelectionModelChange={(newSelectionModel) => {
//             setSelectedRows(newSelectionModel);
//           }}
//         />
//       </div>

//       {/* ---------- Add User Modal Start */}

//       {showAddUser && (
//         <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
//           <div className="bg-white rounded shadow-xl w-2/3 2xl:w-1/3 transition-transform transform duration-300">
//             <div className="px-6 py-4 flex justify-between items-center border-b">
//               <h3 className="text-lg font-semibold text-gray-800">Add User</h3>
//               <button
//                 className="text-gray-400 hover:text-gray-500"
//                 onClick={handleCloseAddUser}
//               >
//                 <svg
//                   className="w-5 h-5"
//                   fill="currentColor"
//                   viewBox="0 0 20 20"
//                 >
//                   <path
//                     fillRule="evenodd"
//                     d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
//                     clipRule="evenodd"
//                   />
//                 </svg>
//               </button>
//             </div>
//             <div className="px-6 py-4">
//               <form
//                 className="add-user-modal w-75 text-sm"
//                 onSubmit={handleSaveInfo}
//               >
//                 <div className="grid grid-cols-1 gap-6 mt-4 sm:grid-cols-2">
//                   <div>
//                     <label className="text-gray-700" htmlFor="firstName">
//                       First Name{" "}
//                       <span className="text-red-500 font-bold">*</span>
//                     </label>
//                     <input
//                       type="text"
//                       name="firstName"
//                       onChange={handleChangeFirstName}
//                       value={firstName}
//                       className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
//                       placeholder="Enter first name"
//                       id="firstName"
//                     />
//                     <p className="text-red-500 text-xs mt-1">
//                       {formError.firstName}
//                     </p>
//                   </div>
//                   <div>
//                     <label className="text-gray-700" htmlFor="lastName">
//                       Last Name{" "}
//                       <span className="text-red-500 font-bold">*</span>
//                     </label>
//                     <input
//                       type="text"
//                       name="lastName"
//                       onChange={handleChangeLastName}
//                       value={lastName}
//                       className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
//                       placeholder="Enter last name"
//                       id="lastName"
//                     />
//                     <p className="text-red-500 text-xs mt-1">
//                       {formError.lastName}
//                     </p>
//                   </div>
//                   <div>
//                     <label className="text-gray-700" htmlFor="jobTitle">
//                       Job Title{" "}
//                       <span className="text-red-500 font-bold">*</span>
//                     </label>
//                     <input
//                       type="text"
//                       name="jobTitle"
//                       onChange={handleChangeJobTitle}
//                       value={jobTitle}
//                       className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
//                       placeholder="Enter job title"
//                       id="jobTitle"
//                     />
//                     <p className="text-red-500 text-xs mt-1">
//                       {formError.jobTitle}
//                     </p>
//                   </div>
//                   <div>
//                     <label className="text-gray-700" htmlFor="role">
//                       Role <span className="text-red-500 font-bold">*</span>
//                     </label>
//                     <select
//                       className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
//                       aria-label="Default select example"
//                       onChange={handleChangeRole}
//                       value={role}
//                     >
//                       <option value="" disabled>
//                         Select role
//                       </option>
//                       <option value="User">User</option>
//                       <option value="Admin">Admin</option>
//                     </select>
//                     <p className="text-red-500 text-xs mt-1">
//                       {formError.role}
//                     </p>
//                   </div>
//                   <div>
//                     <label className="text-gray-700" htmlFor="email">
//                       Email <span className="text-red-500 font-bold">*</span>
//                     </label>
//                     <input
//                       type="email"
//                       name="email"
//                       onChange={handleChangeEmail}
//                       value={email}
//                       className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
//                       placeholder="Enter email"
//                       id="email"
//                     />
//                     <p className="text-red-500 text-xs mt-1">
//                       {formError.email}
//                     </p>
//                   </div>
//                   <div>
//                     <label className="text-gray-700" htmlFor="phone">
//                       Phone
//                     </label>
//                     <input
//                       type="text"
//                       name="phone"
//                       onChange={handleChangePhone}
//                       value={phone}
//                       className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
//                       placeholder="Enter contact number"
//                       id="phone"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-gray-700" htmlFor="department">
//                       Department
//                     </label>
//                     <input
//                       type="text"
//                       name="department"
//                       onChange={handleChangeDepartment}
//                       value={department}
//                       className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
//                       placeholder="Enter department"
//                       id="department"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-gray-700" htmlFor="location">
//                       Location
//                     </label>
//                     <input
//                       type="text"
//                       name="location"
//                       onChange={handleChangeLocation}
//                       value={location}
//                       className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
//                       placeholder="Enter location"
//                       id="location"
//                     />
//                   </div>
//                 </div>
//                 <div className="flex justify-end mt-8 gap-4">
//                   <button
//                     className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
//                     onClick={handleCloseAddUser}
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
//                     onClick={handleSaveInfo}
//                   >
//                     Save
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ---------- Add User Modal End */}

//       {/* ---------- Bulk Import Modal Start */}

//       {showBulkImport && (
//         <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
//           <div className="bg-white rounded shadow-xl w-2/5 2xl:w-1/4 transition-transform transform duration-300">
//             <div className="px-6 py-4 flex justify-between items-center border-b">
//               <h3 className="text-lg font-semibold text-gray-800">
//                 Bulk Import Users
//               </h3>
//               <button
//                 className="text-gray-400 hover:text-gray-500"
//                 onClick={handleBulkClose}
//               >
//                 <svg
//                   className="w-5 h-5"
//                   fill="currentColor"
//                   viewBox="0 0 20 20"
//                 >
//                   <path
//                     fillRule="evenodd"
//                     d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
//                     clipRule="evenodd"
//                   />
//                 </svg>
//               </button>
//             </div>
//             <div className="px-6 py-4">
//               <div className="">
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Download Template
//                 </label>
//                 <button
//                   className={`bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white font-medium py-2 px-4 rounded text-sm`}
//                   onClick={handleExport}
//                 >
//                   Download
//                 </button>
//                 <p className="text-sm text-gray-600 mt-4 italic">
//                   Note: Please download the template and do not remove the first
//                   entry in the Excel sheet. Removing it may result in incorrect
//                   data import.
//                 </p>
//               </div>
//               <div className="mb-4 mt-5">
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Upload an excel sheet
//                 </label>
//                 <div
//                   className={`mt-1 flex justify-between items-center px-4 py-2 bg-${selectedColor}-50 rounded-md`}
//                 >
//                   <span className="text-sm text-gray-500">
//                     {excel ? excel.name : "No file chosen"}
//                   </span>
//                   <label
//                     className={`cursor-pointer bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white font-medium py-1 px-3 rounded text-sm`}
//                   >
//                     Choose file
//                     <input
//                       type="file"
//                       className="hidden"
//                       onChange={(e) => readExcel(e.target.files[0])}
//                       accept=".xlsx,.xls"
//                     />
//                   </label>
//                 </div>
//               </div>
//               {formError.FileNotFound && (
//                 <p className="text-red-500 text-xs mt-1">
//                   {formError.FileNotFound}
//                 </p>
//               )}
//               {formError.InvalidData && (
//                 <>
//                   <p className="text-red-500 text-xs mt-1">
//                     Kindly check if the below mentioned columns are null.
//                   </p>
//                   <div className="flex flex-wrap gap-1 mt-1">
//                     {missingColumns.map((column) => (
//                       <span
//                         key={column}
//                         className="px-2 py-1 text-xs font-medium text-white bg-red-500 rounded-full"
//                       >
//                         {column}
//                       </span>
//                     ))}
//                   </div>
//                 </>
//               )}
//             </div>
//             <div className="px-6 py-3 flex justify-end gap-4">
//               <button
//                 className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
//                 onClick={handleBulkClose}
//               >
//                 Cancel
//               </button>
//               <button
//                 className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
//                 onClick={handleBulkImport}
//               >
//                 Save
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {deleteModalShow && (
//         <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
//           <div className="bg-white rounded shadow-xl w-2/3 2xl:w-1/3 transition-transform transform duration-300">
//             <div className="px-6 py-4 flex justify-between items-center border-b">
//               <h3 className="text-lg font-semibold text-gray-800">
//                 Delete User{deleteUserObj.length > 1 ? "s" : ""}
//               </h3>
//               <button
//                 className="text-gray-400 hover:text-gray-500"
//                 onClick={() => setDeleteModalShow(false)}
//               >
//                 <svg
//                   className="w-5 h-5"
//                   fill="currentColor"
//                   viewBox="0 0 20 20"
//                 >
//                   <path
//                     fillRule="evenodd"
//                     d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
//                     clipRule="evenodd"
//                   />
//                 </svg>
//               </button>
//             </div>
//             <div className="px-6 py-4">
//               Are you sure you want to delete{" "}
//               {deleteUserObj.length === 1 ? "this user" : "these users"}?
//               {deleteUserObj.some((user) => user.role === 1) && (
//                 <>
//                   {" "}
//                   If yes, all the ownership would be transferred to Super Admin
//                   '{superAdmin.first_name} {superAdmin.last_name}'.
//                 </>
//               )}
//               {deleteUserObj.length > 0 && (
//                 <ul className="mt-2 list-disc list-inside">
//                   {deleteUserObj.map((user) => (
//                     <li key={user.id}>
//                       {user.first_name} {user.last_name}
//                       {user.role === 1 && " (Admin)"}
//                       {user.role === 2 && " (User)"}
//                     </li>
//                   ))}
//                 </ul>
//               )}
//             </div>
//             <div className="px-6 py-4 border-t flex justify-end space-x-5">
//               <button
//                 className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
//                 onClick={() => {
//                   setDeleteModalShow(false);
//                   setDeleteUserObj([]);
//                 }}
//               >
//                 Cancel
//               </button>

//               <button
//                 className="inline-flex justify-center items-center rounded bg-red-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 cursor-pointer"
//                 onClick={() => deleteUsers()}
//               >
//                 Delete
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ---------- Bulk Import Modal End */}
//     </div>
//   );
// };

// export default ManageUsers;





import React, { useState, useEffect } from "react";
import { IoSearchOutline } from "react-icons/io5";
import { useDebounce } from "use-debounce";
import { FiDownload } from "react-icons/fi";
import { IoIosAdd } from "react-icons/io";
import { DataGrid, GridActionsCellItem } from "@mui/x-data-grid";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { styled } from "@mui/material/styles";
import axios from "axios";
import { baseURL } from "../../constants.js";
import jwt_decode from "jwt-decode";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import { useNavigate } from "react-router-dom";
import { FiTrash2 } from "react-icons/fi";
import { useTheme } from "../../ThemeContext.jsx"; // Import useTheme
import { Switch } from "@mui/material";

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

const ManageUsers = () => {
  const { selectedColor } = useTheme();

  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [userList, setUserList] = useState([]);
  const [selectedUser, setSelectedUser] = useState({
    label: "Search Users",
    value: "",
  });
  const [searchText, setSearchText] = useState("");
  const [debouncedSearchText] = useDebounce(searchText, 300); // Reduced debounce time for responsiveness
  const [anchorEl, setAnchorEl] = useState(null);
  const [currentRow, setCurrentRow] = useState(null);

  const [userAIStatus, setUserAIStatus] = useState({});

  // ✅ INIT from full users list; supports ai_enable or ai_enabled
  useEffect(() => {
    const initial = {};
    users.forEach((u) => {
      initial[u.id] = Boolean(u.ai_enable ?? u.ai_enabled ?? false);
    });
    setUserAIStatus(initial);
  }, [users]);

  const decoded = jwt_decode(localStorage.getItem("auth"));
  const loggedInUserId = decoded.adminId;
  const loggedInUser = [
    {
      firstName: decoded.firstName,
      lastName: decoded.lastName,
      role: "Admin",
      email: decoded.workEmail,
      contact: decoded.phone,
      jobTitle: decoded.jobTitle,
      department: decoded.department,
      location: decoded.location,
    },
  ];

  const [firstName, setFirstName] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");

  const handleChangeFirstName = (event) => {
    setFirstName(event.target.value);
  };

  const handleChangeLastName = (event) => {
    setLastName(event.target.value);
  };

  const handleChangeRole = (event) => {
    setRole(event.target.value);
  };

  const handleChangeJobTitle = (event) => {
    setJobTitle(event.target.value);
  };

  const handleChangeEmail = (event) => {
    setEmail(event.target.value);
  };

  const handleChangePhone = (event) => {
    setPhone(event.target.value);
  };

  const handleChangeDepartment = (event) => {
    setDepartment(event.target.value);
  };

  const handleChangeLocation = (event) => {
    setLocation(event.target.value);
  };

  useEffect(() => {
    getAllUsers();
  }, []);

  const [formError, setFormError] = useState({});

  // ---------- Add User States Start

  const [showAddUser, setShowAddUser] = useState(false);
  const handleShowAddUser = () => setShowAddUser(true);
  const handleCloseAddUser = () => {
    setShowAddUser(false);
    // Reset form fields
    setFirstName("");
    setLastName("");
    setEmail("");
    setRole("");
    setJobTitle("");
    setPhone("");
    setDepartment("");
    setLocation("");
    setFormError({});
  };

  const handleSaveInfo = (e) => {
    e.preventDefault();

    if (firstName && lastName && email && role && jobTitle) {
      setLoading(true);
      axios
        .post(`${baseURL}/registerUsers`, {
          firstName,
          lastName,
          workEmail: email,
          jobTitle,
          phone: phone || null,
          role,
          department: department || null,
          location: location || null,
        })
        .then(function (response) {
          const { message, insertId } = response.data;

          if (message === "User already registered!") {
            toast.error("User with the same Email already exists.");
          } else if (message === "Organization limit not set for this org") {
            toast.error("Organization user limit is not configured.");
          } else if (message === "User limit reached for this organization") {
            toast.error("User limit reached. Cannot add more users.");
          } else if (message === "saved") {
            // Log event
            axios.post(`${baseURL}/logAdminEvent`, {
              eventType: "user created",
              info: `userName = ${firstName} ${lastName}, userId = ${insertId}`,
            });

            getAllUsers();
            handleCloseAddUser();
            toast.success("User added successfully");
          } else {
            toast.error("Unexpected response from server. Please try again.");
          }

          setLoading(false);
        })
        .catch(function (error) {
          const { message } = error.response.data;

          if (message === "Organization limit not set for this org") {
            toast.error("Organization user limit is not configured.");
          } else if (message === "User limit reached for this organization") {
            toast.error("User limit reached. Cannot add more users.");
          } else {
            toast.error("Something went wrong, try again later");
          }
          setLoading(false);
        });
    } else {
      const err = {};
      if (!firstName) err.firstName = "First Name is mandatory";
      if (!lastName) err.lastName = "Last Name is mandatory";
      if (!email) err.email = "Email is mandatory";
      if (!role) err.role = "Role is mandatory";
      if (!jobTitle) err.jobTitle = "Job Title is mandatory";
      setFormError(err);
    }
  };

  const [showBulkImport, setShowBulkImport] = useState(false);
  const [excel, setExcel] = useState("");
  const [importedData, setImportedData] = useState([]);
  const [validData, setValidData] = useState([]);
  const [missingColumns, setMissingColumns] = useState([]);

  const handleShowBulkImport = () => setShowBulkImport(true);
  const requiredFields = ["firstName", "lastName", "role", "email"];

  const handleBulkClose = () => {
    setShowBulkImport(false);
    setFormError({});
    setImportedData([]);
    setExcel("");
  };

  const handleExport = (e) => {
    e.preventDefault();
    var wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(loggedInUser);

    XLSX.utils.book_append_sheet(wb, ws, "Bulk Import Template");

    XLSX.writeFile(wb, "BulkUserImport.xlsx");
  };

  const readExcel = (file) => {
    const promise = new Promise((resolve, reject) => {
      const fileReader = new FileReader();
      fileReader.readAsArrayBuffer(file);

      fileReader.onload = (e) => {
        const bufferArray = e.target.result;

        const wb = XLSX.read(bufferArray, { type: "buffer" });
        const wbSheetName = wb.SheetNames[0];
        const ws = wb.Sheets[wbSheetName];

        const data = XLSX.utils.sheet_to_json(ws);

        resolve(data);
      };

      fileReader.onerror = (error) => {
        reject(error);
      };
    });

    promise.then((data) => {
      setImportedData(data);
      setExcel(file);
    });
  };

  const handleBulkImport = () => {
    setFormError({});
    if (importedData.length) {
      // Get Array of obj properties
      const objProperties = importedData.map((obj) =>
        Object.getOwnPropertyNames(obj)
      );
      const nullColumns = objProperties.map((x) =>
        requiredFields.filter((keys) => !x.includes(keys))
      );

      const result = nullColumns.reduce(
        (accumulator, value) => accumulator.concat(value),
        []
      );
      setMissingColumns(result);

      if (!result.length) {
        const formData = new FormData();
        formData.append("excel", excel);

        axios
          .post(baseURL + "/uploadUsersFile", formData, {})
          .then((res) => {
            const { totalRecords, successCount, failCount, message } = res.data;

            // Log event
            axios
              .post(`${baseURL}/logAdminEvent`, {
                eventType: "bulk users created",
                info: `Total: ${totalRecords}, Success: ${successCount}, Failed: ${failCount}`,
              })
              .then(() => {
                getAllUsers();
                handleBulkClose();

                if (successCount > 0) {
                  toast.success(message || "Data imported successfully");
                } else {
                  toast.error(message || "No users were imported");
                }
              })
              .catch(() => {
                toast.error("Something went wrong while logging the event");
              });
          })
          .catch(() => {
            toast.error("Something went wrong. Please try again");
          });
      } else {
        const err = {};
        err.InvalidData = "Invalid Data";
        setFormError(err);
        toast.error("Invalid data. Please check your file and try again");
      }
    } else {
      const err = {};
      err.FileNotFound = "Please select a file.";
      setFormError(err);
    }
  };

  const [selectedRows, setSelectedRows] = useState([]);
  const [deleteModalShow, setDeleteModalShow] = useState(false);
  const [deleteUserObj, setDeleteUserObj] = useState([]);

  // ---- Admin transfer state ----
  const [adminTransferModalShow, setAdminTransferModalShow] = useState(false);
  const [adminBeingDeleted, setAdminBeingDeleted] = useState(null);
  const [orgAdmins, setOrgAdmins] = useState([]);
  const [selectedTransferAdminId, setSelectedTransferAdminId] = useState(null);
  const [transferLoading, setTransferLoading] = useState(false);
  const [adminListLoading, setAdminListLoading] = useState(false);

  const [adminDeleteMode, setAdminDeleteMode] = useState("transfer"); // "delete" | "transfer"
  const [adminActionLoading, setAdminActionLoading] = useState(false); // shared for both actions

  const fetchOrgAdminsForTransfer = async (adminUser) => {
    setAdminListLoading(true);
    try {
      const { data } = await axios.get(`${baseURL}/getOrgAdmins`);
      // Exclude the admin being deleted from the list
      const admins =
        (data.admins || []).filter((a) => a.id !== adminUser.id) ?? [];

      setOrgAdmins(admins);

      // Preselect first admin if available
      if (admins.length > 0) {
        setSelectedTransferAdminId(admins[0].id);
      } else {
        setSelectedTransferAdminId(null);
      }
    } catch (error) {
      console.error("Error fetching org admins:", error);
      toast.error("Failed to load admins for ownership transfer.");
    } finally {
      setAdminListLoading(false);
    }
  };

  function deleteUsers() {
    // Do not allow admins to be deleted via old flow
    const adminsInSelection = deleteUserObj.filter(
      (userObject) => userObject.role === 1
    );

    if (adminsInSelection.length > 0) {
      toast.error(
        "Admins must be deleted individually so ownership can be transferred."
      );
      return;
    }

    const deletePromises = deleteUserObj.map((userObject) =>
      axios
        .delete(`${baseURL}/deleteUser/${userObject.id}/${userObject.role}`)
        .then(() =>
          axios.post(`${baseURL}/logAdminEvent`, {
            eventType: "user deleted",
            info: `userName = ${userObject.first_name} ${userObject.last_name}`,
          })
        )
    );

    Promise.all(deletePromises)
      .then(() => {
        getAllUsers();
        setFormError({});
        setDeleteModalShow(false);
        setDeleteUserObj([]);

        if (deleteUserObj.length === 1) {
          toast.success(
            `User ${deleteUserObj[0].first_name} ${deleteUserObj[0].last_name} has been successfully deleted.`
          );
        } else {
          toast.success(
            `${deleteUserObj.length} users have been successfully deleted.`
          );
        }
      })
      .catch((error) => {
        console.error("Error deleting users:", error);

        if (deleteUserObj.length === 1) {
          toast.error(
            `Failed to delete user ${deleteUserObj[0].first_name} ${deleteUserObj[0].last_name}. Please try again.`
          );
        } else {
          toast.error(`Failed to delete users. Please try again.`);
        }
      });
  }

  const handleDeleteUserClick = (ids) => {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const foundUsers = users.filter((user) => idsArray.includes(user.id));

    // If exactly one user and it's an ADMIN (role === 1) -> use new transfer flow
    if (foundUsers.length === 1 && foundUsers[0].role === 1) {
      const adminUser = foundUsers[0];
      setAdminBeingDeleted(adminUser);
      setAdminTransferModalShow(true);
      fetchOrgAdminsForTransfer(adminUser);
      return;
    }

    // For non-admins (or bulk non-admin users), use old delete modal
    setDeleteUserObj(foundUsers);
    setDeleteModalShow(true);
  };

  const handleTransferAndDeleteAdmin = async () => {
    if (!adminBeingDeleted) {
      toast.error("No admin selected for deletion.");
      return;
    }

    if (!selectedTransferAdminId) {
      toast.error("Please select an admin to transfer ownership to.");
      return;
    }

    setAdminActionLoading(true);
    try {
      await axios.post(`${baseURL}/transferAndDeleteAdmin`, {
        fromAdminId: adminBeingDeleted.id,
        toAdminId: selectedTransferAdminId,
      });

      toast.success(
        `Ownership transferred from ${adminBeingDeleted.first_name} ${adminBeingDeleted.last_name} and admin deleted successfully.`
      );

      await getAllUsers();
      resetAdminDeleteState();
    } catch (error) {
      console.error("Error transferring and deleting admin:", error);
      toast.error(
        error?.response?.data?.message ||
        "Failed to transfer ownership and delete admin."
      );
    } finally {
      setAdminActionLoading(false);
    }
  };




  const resetAdminDeleteState = () => {
    setAdminTransferModalShow(false);
    setAdminBeingDeleted(null);
    setOrgAdmins([]);
    setSelectedTransferAdminId(null);
    setAdminDeleteMode("transfer");
  };

  const handleDirectDeleteAdmin = async () => {
    if (!adminBeingDeleted) {
      toast.error("No admin selected for deletion.");
      return;
    }

    setAdminActionLoading(true);
    try {
      await axios.delete(`${baseURL}/deleteAdmin/${adminBeingDeleted.id}`);

      toast.success(
        `Admin ${adminBeingDeleted.first_name} ${adminBeingDeleted.last_name} deleted successfully.`
      );

      await getAllUsers();
      resetAdminDeleteState();
    } catch (error) {
      console.error("Error deleting admin:", error);
      toast.error(
        error?.response?.data?.message || "Failed to delete admin. Please try again."
      );
    } finally {
      setAdminActionLoading(false);
    }
  };



  // ----------Delete Row End

  useEffect(() => {
    setFilteredUsers(
      users.filter((user) =>
        `${user.first_name} ${user.last_name}`
          .toLowerCase()
          .includes(debouncedSearchText.toLowerCase())
      )
    );
  }, [debouncedSearchText, users]);

  function getAllUsers() {
    setUsersLoading(true);
    axios
      .get(`${baseURL}/getAllUsersByOrgId`)
      .then(function (response) {
        const loggedInUserRemoved = response.data.users.filter(
          (u) => u.id !== loggedInUserId
        );
        setUsers(loggedInUserRemoved);
        const dashboardOptions = response.data?.users.map((user) => ({
          value: user.id,
          label: user.first_name + " " + user.last_name,
          key: user.role,
        }));
        setUserList(dashboardOptions);
      })
      .catch(function (error) {
        // console.log(error);
      })
      .finally(() => {
        setUsersLoading(false);
      });
  }

  const handleOpenMenu = (event, row) => {
    setAnchorEl(event.currentTarget);
    setCurrentRow(row);
    // console.log('Opening menu for row:', row);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setCurrentRow(null);
  };

  const editUser = (userId) => {
    navigate("/dashboard/settings/manage-users/edit-users/" + userId);
  };

  const columns = [
    {
      field: "number",
      headerName: "Id",
      width: 70,
      align: "left",
      headerAlign: "left",
    },
    { field: "user", headerName: "Users", flex: 1 },
    { field: "role", headerName: "Role", flex: 1 },
    { field: "department", headerName: "Department", flex: 1 },
    { field: "location", headerName: "Location", flex: 1 },
    {
      field: "aiEnabled",
      headerName: "AI Enable",
      width: 120,
      align: "center",
      headerAlign: "center",
      type: "boolean",
      renderCell: (params) => (
        <Switch
          checked={params.value}
          onChange={(event) =>
            handleAIToggle(
              params.row.orgId,
              params.row.id,
              event.target.checked
            )
          } // ← send orgId + userId
          color="primary"
          size="small"
        />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 100,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <>
          <GridActionsCellItem
            icon={<MoreVertIcon />}
            label="Options"
            onClick={(event) => handleOpenMenu(event, params.row)}
          />
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl) && currentRow?.id === params.row.id}
            onClose={handleCloseMenu}
          >
            <MenuItem
              onClick={() => {
                editUser(params.row.id);
                handleCloseMenu();
              }}
            >
              View
            </MenuItem>
            <MenuItem
              onClick={() => {
                handleDeleteUserClick(params.row.id);
                handleCloseMenu();
              }}
            >
              Delete
            </MenuItem>
          </Menu>
        </>
      ),
    },
  ];

  const rows = filteredUsers.map((user, index) => ({
    id: user.id,
    orgId: user.organisation_id, // ← add this
    number: index + 1,
    user: `${user.first_name} ${user.last_name}`,
    role: user.role === 2 ? "User" : "Admin",
    department: user.department ?? "N/A",
    location: user.location ?? "N/A",
    aiEnabled:
      userAIStatus[user.id] ??
      Boolean(user.ai_enable ?? user.ai_enabled ?? false),
  }));

  // Handler function for AI toggle (add this to your component)
  const handleAIToggle = async (orgId, userId, isEnabled) => {
    // Optimistic UI
    setUserAIStatus((prev) => ({ ...prev, [userId]: isEnabled }));

    try {
      const { data } = await axios.put(
        `${baseURL}/v1/features/admin/${orgId}/${userId}/toggle-ai`
      );

      // Sync with server’s truth
      setUserAIStatus((prev) => ({ ...prev, [userId]: Boolean(data.enabled) }));
      if (data?.message) {
        toast.success(data.message);
      } else {
        toast.success(
          `AI ${data.enabled ? "enabled" : "disabled"} successfully`
        );
      }
    } catch (err) {
      // Revert on failure
      setUserAIStatus((prev) => ({ ...prev, [userId]: !isEnabled }));
      toast.error(
        err?.response?.data?.message ||
        "Failed to update AI status. Please try again."
      );
      console.error("toggle-ai error:", err);
    }
  };

  return (
    <div className="py-8 px-10">
      <label className="px-3 text-2xl text-gray-900 capitalize font-medium">
        User Details
      </label>

      <div className="mt-3 flex justify-between items-center border-b border-gray-200">
        <div className="flex overflow-x-auto overflow-y-hidden whitespace-nowrap">
          <div className="relative mt-3 mb-3 text-sm">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <IoSearchOutline className="w-5 h-5 text-gray-400" />
            </span>
            <input
              type="text"
              className="w-full py-1.5 pl-10 pr-4 text-gray-700 bg-gray-50 border rounded outline-none"
              placeholder="Search Users"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
        </div>

        <div className="flex space-x-5">
          {selectedRows.length > 0 && (
            <button
              type="button"
              className="inline-flex justify-center items-center rounded bg-red-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              onClick={() => handleDeleteUserClick(selectedRows)}
            >
              <FiTrash2 className="w-4 h-4 mx-1" />
              <span className="text-sm">
                Delete Selected ({selectedRows.length})
              </span>
            </button>
          )}
          <button
            type="button"
            className={`inline-flex justify-center items-center rounded bg-white px-3 py-2 mb-1 text-xs font-semibold text-${selectedColor}-500 border border-${selectedColor}-500 shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-500 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
            onClick={handleShowBulkImport}
          >
            <FiDownload className="w-4 h-4 mx-1" />
            <span className="text-sm">Bulk Import</span>
          </button>
          <button
            type="button"
            className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
            onClick={handleShowAddUser} // ---------- Add User Event Binding
          >
            <IoIosAdd className="w-5 h-5 mx-1" />
            <span className="text-sm">Add Users</span>
          </button>
        </div>
      </div>

      <div className="mt-6" style={{ height: "auto", width: "100%" }}>
        <StyledDataGrid
          rows={rows}
          columns={columns}
          loading={usersLoading}
          rowHeight={45}
          columnHeaderHeight={50}
          initialState={{
            pagination: { paginationModel: { pageSize: 100 } },
          }}
          pageSizeOptions={[50, 100]}
          autoHeight
          checkboxSelection
          disableSelectionOnClick
          disableRowSelectionOnClick
          onRowSelectionModelChange={(newSelectionModel) => {
            setSelectedRows(newSelectionModel);
          }}
        />
      </div>

      {/* ---------- Add User Modal Start */}

      {showAddUser && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
          <div className="bg-white rounded shadow-xl w-2/3 2xl:w-1/3 transition-transform transform duration-300">
            <div className="px-6 py-4 flex justify-between items-center border-b">
              <h3 className="text-lg font-semibold text-gray-800">Add User</h3>
              <button
                className="text-gray-400 hover:text-gray-500"
                onClick={handleCloseAddUser}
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
              <form
                className="add-user-modal w-75 text-sm"
                onSubmit={handleSaveInfo}
              >
                <div className="grid grid-cols-1 gap-6 mt-4 sm:grid-cols-2">
                  <div>
                    <label className="text-gray-700" htmlFor="firstName">
                      First Name{" "}
                      <span className="text-red-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      onChange={handleChangeFirstName}
                      value={firstName}
                      className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                      placeholder="Enter first name"
                      id="firstName"
                    />
                    <p className="text-red-500 text-xs mt-1">
                      {formError.firstName}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-700" htmlFor="lastName">
                      Last Name{" "}
                      <span className="text-red-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      onChange={handleChangeLastName}
                      value={lastName}
                      className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                      placeholder="Enter last name"
                      id="lastName"
                    />
                    <p className="text-red-500 text-xs mt-1">
                      {formError.lastName}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-700" htmlFor="jobTitle">
                      Job Title{" "}
                      <span className="text-red-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      name="jobTitle"
                      onChange={handleChangeJobTitle}
                      value={jobTitle}
                      className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                      placeholder="Enter job title"
                      id="jobTitle"
                    />
                    <p className="text-red-500 text-xs mt-1">
                      {formError.jobTitle}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-700" htmlFor="role">
                      Role <span className="text-red-500 font-bold">*</span>
                    </label>
                    <select
                      className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                      aria-label="Default select example"
                      onChange={handleChangeRole}
                      value={role}
                    >
                      <option value="" disabled>
                        Select role
                      </option>
                      <option value="User">User</option>
                      <option value="Admin">Admin</option>
                    </select>
                    <p className="text-red-500 text-xs mt-1">
                      {formError.role}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-700" htmlFor="email">
                      Email <span className="text-red-500 font-bold">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      onChange={handleChangeEmail}
                      value={email}
                      className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                      placeholder="Enter email"
                      id="email"
                    />
                    <p className="text-red-500 text-xs mt-1">
                      {formError.email}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-700" htmlFor="phone">
                      Phone
                    </label>
                    <input
                      type="text"
                      name="phone"
                      onChange={handleChangePhone}
                      value={phone}
                      className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                      placeholder="Enter contact number"
                      id="phone"
                    />
                  </div>
                  <div>
                    <label className="text-gray-700" htmlFor="department">
                      Department
                    </label>
                    <input
                      type="text"
                      name="department"
                      onChange={handleChangeDepartment}
                      value={department}
                      className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                      placeholder="Enter department"
                      id="department"
                    />
                  </div>
                  <div>
                    <label className="text-gray-700" htmlFor="location">
                      Location
                    </label>
                    <input
                      type="text"
                      name="location"
                      onChange={handleChangeLocation}
                      value={location}
                      className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                      placeholder="Enter location"
                      id="location"
                    />
                  </div>
                </div>
                <div className="flex justify-end mt-8 gap-4">
                  <button
                    className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                    onClick={handleCloseAddUser}
                  >
                    Cancel
                  </button>
                  <button
                    className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                    onClick={handleSaveInfo}
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Add User Modal End */}

      {/* ---------- Bulk Import Modal Start */}

      {showBulkImport && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
          <div className="bg-white rounded shadow-xl w-2/5 2xl:w-1/4 transition-transform transform duration-300">
            <div className="px-6 py-4 flex justify-between items-center border-b">
              <h3 className="text-lg font-semibold text-gray-800">
                Bulk Import Users
              </h3>
              <button
                className="text-gray-400 hover:text-gray-500"
                onClick={handleBulkClose}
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
              <div className="">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Download Template
                </label>
                <button
                  className={`bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white font-medium py-2 px-4 rounded text-sm`}
                  onClick={handleExport}
                >
                  Download
                </button>
                <p className="text-sm text-gray-600 mt-4 italic">
                  Note: Please download the template and do not remove the first
                  entry in the Excel sheet. Removing it may result in incorrect
                  data import.
                </p>
              </div>
              <div className="mb-4 mt-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload an excel sheet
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
                      onChange={(e) => readExcel(e.target.files[0])}
                      accept=".xlsx,.xls"
                    />
                  </label>
                </div>
              </div>
              {formError.FileNotFound && (
                <p className="text-red-500 text-xs mt-1">
                  {formError.FileNotFound}
                </p>
              )}
              {formError.InvalidData && (
                <>
                  <p className="text-red-500 text-xs mt-1">
                    Kindly check if the below mentioned columns are null.
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {missingColumns.map((column) => (
                      <span
                        key={column}
                        className="px-2 py-1 text-xs font-medium text-white bg-red-500 rounded-full"
                      >
                        {column}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="px-6 py-3 flex justify-end gap-4">
              <button
                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                onClick={handleBulkClose}
              >
                Cancel
              </button>
              <button
                className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                onClick={handleBulkImport}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteModalShow && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
          <div className="bg-white rounded shadow-xl w-2/3 2xl:w-1/3 transition-transform transform duration-300">
            <div className="px-6 py-4 flex justify-between items-center border-b">
              <h3 className="text-lg font-semibold text-gray-800">
                Delete User{deleteUserObj.length > 1 ? "s" : ""}
              </h3>
              <button
                className="text-gray-400 hover:text-gray-500"
                onClick={() => setDeleteModalShow(false)}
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
              Are you sure you want to delete{" "}
              {deleteUserObj.length === 1 ? "this user" : "these users"}?
              {deleteUserObj.length > 0 && (
                <ul className="mt-2 list-disc list-inside">
                  {deleteUserObj.map((user) => (
                    <li key={user.id}>
                      {user.first_name} {user.last_name}
                      {user.role === 1 && " (Admin)"}
                      {user.role === 2 && " (User)"}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="px-6 py-4 border-t flex justify-end space-x-5">
              <button
                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                onClick={() => {
                  setDeleteModalShow(false);
                  setDeleteUserObj([]);
                }}
              >
                Cancel
              </button>

              <button
                className="inline-flex justify-center items-center rounded bg-red-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 cursor-pointer"
                onClick={() => deleteUsers()}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Admin Transfer & Delete Modal ---------- */}

      {adminTransferModalShow && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
          <div className="bg-white rounded shadow-xl w-2/3 2xl:w-1/3 transition-transform transform duration-300">
            <div className="px-6 py-4 flex justify-between items-center border-b">
              <h3 className="text-lg font-semibold text-gray-800">
                Delete Admin
              </h3>
              <button
                className="text-gray-400 hover:text-gray-500"
                onClick={resetAdminDeleteState}
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            <div className="px-6 py-4 text-sm text-gray-800">
              {adminBeingDeleted && (
                <p className="mb-3">
                  Admin to be deleted:{" "}
                  <span className="font-semibold">
                    {adminBeingDeleted.first_name} {adminBeingDeleted.last_name}
                  </span>
                </p>
              )}

              {/* ---- MODE SELECTOR ---- */}
              <div className="mb-4 flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="adminDeleteMode"
                    value="delete"
                    checked={adminDeleteMode === "delete"}
                    onChange={() => setAdminDeleteMode("delete")}
                  />
                  <span className="text-sm">Delete admin directly</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="adminDeleteMode"
                    value="transfer"
                    checked={adminDeleteMode === "transfer"}
                    onChange={() => setAdminDeleteMode("transfer")}
                  />
                  <span className="text-sm">Transfer ownership & delete</span>
                </label>
              </div>

              {/* ---- DELETE ONLY MODE ---- */}
                {/* {adminDeleteMode === "delete" && (
                  // <p className="text-sm text-gray-700">
                  //   This will delete the admin directly using the organisation’s default
                  //   rules (some ownership may be automatically transferred to the root
                  //   admin). Are you sure you want to continue?
                  // </p>
                )} */}

              {/* ---- TRANSFER & DELETE MODE (existing UI) ---- */}
              {adminDeleteMode === "transfer" && (
                <>
                  <p className="mb-3">
                    <strong>Are you sure you want to delete this admin?</strong> If
                    yes, choose another admin to transfer the ownership to.
                  </p>

                  {adminListLoading ? (
                    <p className="text-gray-600 text-sm animate-pulse">
                      Loading admins, please wait...
                    </p>
                  ) : orgAdmins.length === 0 ? (
                    <p className="text-red-500 text-sm">
                      No other admins found in this organisation. You cannot delete
                      this admin until another admin is available to transfer
                      ownership to.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto border rounded p-3">
                      {orgAdmins.map((admin) => (
                        <label
                          key={admin.id}
                          className="flex items-center space-x-2 cursor-pointer"
                        >
                          <input
                            type="radio"
                            name="transferAdmin"
                            value={admin.id}
                            checked={selectedTransferAdminId === admin.id}
                            onChange={() => setSelectedTransferAdminId(admin.id)}
                            className="h-4 w-4"
                          />
                          <div>
                            <div className="font-medium">
                              {admin.first_name} {admin.last_name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {admin.work_email}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="px-6 py-4 border-t flex justify-end space-x-5">
              <button
                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                onClick={resetAdminDeleteState}
              >
                Cancel
              </button>

              {adminDeleteMode === "delete" ? (
                <button
                  disabled={adminActionLoading}
                  className={`inline-flex justify-center items-center rounded bg-red-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 ${adminActionLoading && "opacity-60 cursor-not-allowed"
                    }`}
                  onClick={handleDirectDeleteAdmin}
                >
                  {adminActionLoading ? "Deleting..." : "Delete"}
                </button>
              ) : (
                <button
                  disabled={orgAdmins.length === 0 || adminActionLoading}
                  className={`inline-flex justify-center items-center rounded bg-red-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 ${(orgAdmins.length === 0 || adminActionLoading) &&
                    "opacity-60 cursor-not-allowed"
                    }`}
                  onClick={handleTransferAndDeleteAdmin}
                >
                  {adminActionLoading ? "Transferring..." : "Transfer & Delete"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}


      {/* ---------- Bulk Import Modal End */}
    </div>
  );
};

export default ManageUsers;
