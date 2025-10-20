 // -------------NEW VERSION FUNCTIONS AND STATES-------------------------

  // return (
  //   <>
  //     {primaryActiveTab && activeTab && (
  //       <div className="py-8 px-10">
  //         <label className="px-3 text-2xl text-gray-900 capitalize font-medium">
  //           Configure Details
  //         </label>

  //         <div className="flex items-center justify-between mt-4">
  //           {/* Left tab group */}
  //           <div className="flex space-x-2">
  //             <div className="flex space-x-1 bg-gray-100 p-1 rounded-md">
  //               {featureObject["Embed"] && (
  //                 <button
  //                   onClick={() => handlePrimaryTabClick("BiPlatforms")}
  //                   className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition ${primaryActiveTab === "BiPlatforms"
  //                     ? `bg-white text-${selectedColor}-600 font-semibold shadow`
  //                     : "text-gray-700 hover:bg-white"
  //                     }`}
  //                 >
  //                   <BiNetworkChart size={16} />
  //                   <span>Bi Platforms</span>
  //                 </button>
  //               )}
  //               {featureObject["AI Chat"] && (
  //                 <button
  //                   onClick={() => handlePrimaryTabClick("Databases")}
  //                   className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition ${primaryActiveTab === "Databases"
  //                     ? `bg-white text-${selectedColor}-600 font-semibold shadow`
  //                     : "text-gray-700 hover:bg-white"
  //                     }`}
  //                 >
  //                   <TbDatabase size={16} />
  //                   <span>Databases</span>
  //                 </button>
  //               )}
  //             </div>
  //           </div>
  //         </div>

  //         {featureObject["Embed"] && primaryActiveTab === "BiPlatforms" && (
  //           <div className="mt-8 flex justify-between items-center border-b border-gray-200">
  //             <div className="flex overflow-x-auto overflow-y-hidden whitespace-nowrap">
  //               {featureObject["Embed"]["DOMO"] && (
  //                 <button
  //                   className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "DOMO"
  //                     ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
  //                     : "text-gray-700 border-b-2 border-transparent"
  //                     } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
  //                   onClick={() => handleTabClick("DOMO")}
  //                 >
  //                   <img
  //                     src={Domo}
  //                     alt="Domo"
  //                     className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
  //                   />
  //                   <span className="mx-1 text-sm sm:text-base font-medium">
  //                     DOMO
  //                   </span>
  //                 </button>
  //               )}
  //               {featureObject["Embed"]["PowerBi"] && (
  //                 <button
  //                   className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "PowerBi"
  //                     ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
  //                     : "text-gray-700 border-b-2 border-transparent"
  //                     } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
  //                   onClick={() => handleTabClick("PowerBi")}
  //                 >
  //                   <img
  //                     src={PowerBi}
  //                     alt="PowerBi"
  //                     className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
  //                   />
  //                   <span className="mx-1 text-sm sm:text-base font-medium">
  //                     Power BI
  //                   </span>
  //                 </button>
  //               )}

  //               {featureObject["Embed"]["Tableau"] && (
  //                 <button
  //                   className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "Tableau"
  //                     ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
  //                     : "text-gray-700 border-b-2 border-transparent"
  //                     } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
  //                   onClick={() => handleTabClick("Tableau")}
  //                 >
  //                   <img
  //                     src={tableau}
  //                     alt="Tableau"
  //                     className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
  //                   />
  //                   <span className="mx-1 text-sm sm:text-base font-medium">
  //                     Tableau
  //                   </span>
  //                 </button>
  //               )}
  //             </div>

  //             {/* <button
  //               type="button"
  //               className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-2 py-2 mb-1 leading-5 font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //               onClick={() => setEditMode(true)}
  //             >
  //               <FiEdit className="w-4 h-4 mx-1" />
  //               <span className="text-sm">Edit Credentials</span>
  //             </button> */}

  //             <button
  //               type="button"
  //               className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-2 py-2 mb-1 leading-5 font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //               onClick={() => {
  //                 setModalMode("add");
  //                 setIsModalOpen(true);
  //                 setModalSelection(null);
  //                 setAccountName("");
  //                 // reset field states for a fresh add:
  //                 if (primaryActiveTab === "BiPlatforms") {
  //                   setClientId(""); setClientSecret("");
  //                   setPowerbiClientId(""); setPowerbiClientSecret(""); setPowerbiTenantId("");
  //                   setTableauClientId(""); setTableauSecretId(""); setTableauSecretValue(""); setTableauUsername("");
  //                 } else {
  //                   setSnowUsername(""); setSnowPassword(""); setSnowAccountId("");
  //                   setMysqlUsername(""); setMysqlPassword(""); setMysqlHost("");
  //                   setMssqlUsername(""); setMssqlPassword(""); setMssqlServer("");
  //                   setLhAzureClientId(""); setLhAzureClientSecret(""); setLhSqlServer(""); setLhSqlDatabase("");
  //                 }
  //               }}
  //             >
  //               <FiEdit className="w-4 h-4 mx-1" />
  //               <span className="text-sm">Add Credentials</span>
  //             </button>

  //           </div>
  //         )}
  //         {featureObject["AI Chat"] && primaryActiveTab === "Databases" && (
  //           <>
  //             <div className="mt-8 flex justify-between items-center border-b border-gray-200">
  //               <div className="flex overflow-x-auto overflow-y-hidden whitespace-nowrap">
  //                 {featureObject["AI Chat"]["Snowflake"] && (
  //                   <button
  //                     className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "Snowflake"
  //                       ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
  //                       : "text-gray-700 border-b-2 border-transparent"
  //                       } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
  //                     onClick={() => handleTabClick("Snowflake")}
  //                   >
  //                     <img
  //                       src={Snowflake}
  //                       alt="Snowflake"
  //                       className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
  //                     />
  //                     <span className="mx-1 text-sm sm:text-base font-medium">
  //                       Snowflake
  //                     </span>
  //                   </button>
  //                 )}
  //                 {featureObject["AI Chat"]["MySQL"] && (
  //                   <button
  //                     className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "MySQL"
  //                       ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
  //                       : "text-gray-700 border-b-2 border-transparent"
  //                       } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
  //                     onClick={() => handleTabClick("MySQL")}
  //                   >
  //                     {/* use your own MySQL icon here */}
  //                     <img
  //                       src={MySQL}
  //                       alt="MySQL"
  //                       className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
  //                     />
  //                     <span className="mx-1 text-sm sm:text-base font-medium">
  //                       MySQL
  //                     </span>
  //                   </button>
  //                 )}
  //                 {featureObject["AI Chat"]["MSSQL"] && (
  //                   <button
  //                     className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "MSSQL"
  //                       ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
  //                       : "text-gray-700 border-b-2 border-transparent"
  //                       } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
  //                     onClick={() => handleTabClick("MSSQL")}
  //                   >
  //                     <img
  //                       src={MsSQL}
  //                       alt="MSSQL"
  //                       className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
  //                     />
  //                     <span className="mx-1 text-sm sm:text-base font-medium">
  //                       MsSQL
  //                     </span>
  //                   </button>
  //                 )}
  //                 {featureObject["AI Chat"]["Lakehouse"] && (
  //                   <button
  //                     className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "Lakehouse"
  //                       ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
  //                       : "text-gray-700 border-b-2 border-transparent"
  //                       } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
  //                     onClick={() => handleTabClick("Lakehouse")}
  //                   >
  //                     <img
  //                       src={Lakehouse}
  //                       alt="Lakehouse"
  //                       className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
  //                     />
  //                     <span className="mx-1 text-sm sm:text-base font-medium">
  //                       Lakehouse
  //                     </span>
  //                   </button>
  //                 )}
  //                 {featureObject["AI Chat"]["Excel"] && (
  //                   <button
  //                     className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${activeTab === "Excel"
  //                       ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
  //                       : "text-gray-700 border-b-2 border-transparent"
  //                       } bg-transparent sm:px-6 whitespace-nowrap focus:outline-none hover:border-gray-400`}
  //                     onClick={() => handleTabClick("Excel")}
  //                   >
  //                     <img
  //                       src={Excel}
  //                       alt="Excel"
  //                       className="w-4 h-4 mx-1 sm:w-6 sm:h-6"
  //                     />
  //                     <span className="mx-1 text-sm sm:text-base font-medium">
  //                       Excel
  //                     </span>
  //                   </button>
  //                 )}
  //               </div>
  //               {/* <button
  //                 type="button"
  //                 className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-2 py-2 mb-1 leading-5 font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                 onClick={() => setEditMode(true)}
  //               >
  //                 <FiEdit className="w-4 h-4 mx-1" />
  //                 <span className="text-sm">Edit Credentials</span>
  //               </button> */}
  //               <button
  //                 type="button"
  //                 className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-2 py-2 mb-1 leading-5 font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                 onClick={() => {
  //                   setModalMode("add");
  //                   setIsModalOpen(true);
  //                   setModalSelection(null);
  //                   setAccountName("");
  //                   // reset field states for a fresh add:
  //                   if (primaryActiveTab === "BiPlatforms") {
  //                     setClientId(""); setClientSecret("");
  //                     setPowerbiClientId(""); setPowerbiClientSecret(""); setPowerbiTenantId("");
  //                     setTableauClientId(""); setTableauSecretId(""); setTableauSecretValue(""); setTableauUsername("");
  //                   } else {
  //                     setSnowUsername(""); setSnowPassword(""); setSnowAccountId("");
  //                     setMysqlUsername(""); setMysqlPassword(""); setMysqlHost("");
  //                     setMssqlUsername(""); setMssqlPassword(""); setMssqlServer("");
  //                     setLhAzureClientId(""); setLhAzureClientSecret(""); setLhSqlServer(""); setLhSqlDatabase("");
  //                   }
  //                 }}
  //               >
  //                 <FiEdit className="w-4 h-4 mx-1" />
  //                 <span className="text-sm">Add Credentials</span>
  //               </button>

  //             </div>
  //           </>
  //         )}

  //         <div className="mt-8">
  //           {activeTab === "PowerBi" &&
  //             primaryActiveTab === "BiPlatforms" &&
  //             (editMode ||
  //               isConfiguring ||
  //               (powerbiClientId && powerbiClientSecret && powerbiTenantId) ? (
  //               <div className="bg-white rounded-2xl shadow-lg p-6">
  //                 <form className="space-y-10">
  //                   <div className="flex items-center space-x-10">
  //                     <label
  //                       htmlFor="powerbiClientId"
  //                       className="w-36 text-sm font-medium text-gray-700"
  //                     >
  //                       App Client ID <span className="text-red-600">*</span>
  //                     </label>
  //                     <div className="flex-grow relative">
  //                       <input
  //                         type={
  //                           editMode || isConfiguring
  //                             ? "text"
  //                             : powerbiClientIdVisibility
  //                               ? "text"
  //                               : "password"
  //                         }
  //                         id="powerbiClientId"
  //                         readOnly={!editMode && !isConfiguring}
  //                         value={powerbiClientId}
  //                         onChange={handlePowerbiCredentialsChange}
  //                         className={
  //                           editMode || isConfiguring
  //                             ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
  //                             : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                         }
  //                       />
  //                       {!editMode && !isConfiguring && (
  //                         <button
  //                           type="button"
  //                           className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                           onClick={handleToggleVisibility}
  //                           data-visibility-type="powerbiClientId"
  //                         >
  //                           {powerbiClientIdVisibility ? (
  //                             <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                           ) : (
  //                             <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                           )}
  //                         </button>
  //                       )}
  //                     </div>
  //                   </div>

  //                   <div className="flex items-center space-x-10">
  //                     <label
  //                       htmlFor="powerbiClientSecret"
  //                       className="w-36 text-sm font-medium text-gray-700"
  //                     >
  //                       App Client Secret{" "}
  //                       <span className="text-red-600">*</span>
  //                     </label>
  //                     <div className="flex-grow relative">
  //                       <input
  //                         type={
  //                           editMode || isConfiguring
  //                             ? "text"
  //                             : powerbiClientSecretVisibility
  //                               ? "text"
  //                               : "password"
  //                         }
  //                         id="powerbiClientSecret"
  //                         readOnly={!editMode && !isConfiguring}
  //                         value={powerbiClientSecret}
  //                         onChange={handlePowerbiCredentialsChange}
  //                         className={
  //                           editMode || isConfiguring
  //                             ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
  //                             : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                         }
  //                       />
  //                       {!editMode && !isConfiguring && (
  //                         <button
  //                           type="button"
  //                           className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                           onClick={handleToggleVisibility}
  //                           data-visibility-type="powerbiClientSecret"
  //                         >
  //                           {powerbiClientSecretVisibility ? (
  //                             <HiOutlineEyeOff
  //                               id="powerbiClientSecretVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           ) : (
  //                             <HiOutlineEye
  //                               id="powerbiClientSecretVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           )}
  //                         </button>
  //                       )}
  //                     </div>
  //                   </div>

  //                   <div className="flex items-center space-x-10">
  //                     <label
  //                       htmlFor="powerbiTenantId"
  //                       className="w-36 text-sm font-medium text-gray-700"
  //                     >
  //                       Tenant ID <span className="text-red-600">*</span>
  //                     </label>
  //                     <div className="flex-grow relative">
  //                       <input
  //                         type={
  //                           editMode || isConfiguring
  //                             ? "text"
  //                             : tenantIdVisibility
  //                               ? "text"
  //                               : "password"
  //                         }
  //                         id="powerbiTenantId"
  //                         readOnly={!editMode && !isConfiguring}
  //                         value={powerbiTenantId}
  //                         onChange={handlePowerbiCredentialsChange}
  //                         className={
  //                           editMode || isConfiguring
  //                             ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
  //                             : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                         }
  //                       />
  //                       {!editMode && !isConfiguring && (
  //                         <button
  //                           type="button"
  //                           className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                           onClick={handleToggleVisibility}
  //                           data-visibility-type="tenantId"
  //                         >
  //                           {tenantIdVisibility ? (
  //                             <HiOutlineEyeOff
  //                               id="tenantIdVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           ) : (
  //                             <HiOutlineEye
  //                               id="tenantIdVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           )}
  //                         </button>
  //                       )}
  //                     </div>
  //                   </div>

  //                   <p className="text-sm text-red-600">
  //                     {formError.duplicateClientData}
  //                   </p>

  //                   {(editMode || isConfiguring) && (
  //                     <div className="mt-4 flex justify-end space-x-3">
  //                       <button
  //                         type="button"
  //                         className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
  //                         onClick={() => {
  //                           setEditMode(false);
  //                           setIsConfiguring(false);
  //                           setFormError({});
  //                           getPowerBiClientInfoById();
  //                         }}
  //                       >
  //                         Cancel
  //                       </button>
  //                       <button
  //                         type="button"
  //                         className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                         onClick={savePowerbiCredentials}
  //                       >
  //                         Save
  //                       </button>
  //                     </div>
  //                   )}
  //                 </form>
  //               </div>
  //             ) : (
  //               <div className="bg-white rounded-2xl shadow-lg py-6 px-8">
  //                 <div>
  //                   <img
  //                     src={ConfigureWrench}
  //                     alt="wrench"
  //                     className="w-16 h-16"
  //                   />
  //                 </div>
  //                 <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
  //                   Configure Power BI credentials to get started
  //                 </h2>
  //                 <div className="flex flex-row justify-between mt-3">
  //                   <div className="flex flex-col text-gray-600 text-sm gap-2">
  //                     <p>Get started by configuring the tool.</p>
  //                     <p>
  //                       This will allow you to fully utilize all the features of
  //                       the dashboard.
  //                     </p>
  //                   </div>
  //                   <button
  //                     type="button"
  //                     className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                     onClick={() => {
  //                       setEditMode(true);
  //                       setIsConfiguring(true);
  //                       setClientId("");
  //                       setClientSecret("");
  //                     }}
  //                   >
  //                     <GrConfigure className="w-4 h-4 mr-2" />
  //                     <span className="text-sm">Configure</span>
  //                   </button>
  //                 </div>
  //               </div>
  //             ))}

  //           {activeTab === "Tableau" &&
  //             primaryActiveTab === "BiPlatforms" &&
  //             (editMode ||
  //               isConfiguring ||
  //               (tableauClientId &&
  //                 tableauSecretId &&
  //                 tableauSecretValue &&
  //                 tableauUsername) ? (
  //               <div className="bg-white rounded-2xl shadow-lg p-6">
  //                 <form className="space-y-10">
  //                   <div className="flex items-center space-x-10">
  //                     <label
  //                       htmlFor="tableauClientId"
  //                       className="w-36 text-sm font-medium text-gray-700"
  //                     >
  //                       Client ID <span className="text-red-600">*</span>
  //                     </label>
  //                     <div className="flex-grow relative">
  //                       <input
  //                         type={
  //                           editMode || isConfiguring
  //                             ? "text"
  //                             : tableauClientIdVisibility
  //                               ? "text"
  //                               : "password"
  //                         }
  //                         id="tableauClientId"
  //                         readOnly={!editMode && !isConfiguring}
  //                         value={tableauClientId}
  //                         onChange={handleTableauCredentialsChange}
  //                         className={
  //                           editMode || isConfiguring
  //                             ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
  //                             : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                         }
  //                       />
  //                       {!editMode && !isConfiguring && (
  //                         <button
  //                           type="button"
  //                           className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                           onClick={handleToggleVisibility}
  //                           data-visibility-type="tableauClientId"
  //                         >
  //                           {tableauClientIdVisibility ? (
  //                             <HiOutlineEyeOff
  //                               id="tableauClientIdVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           ) : (
  //                             <HiOutlineEye
  //                               id="tableauClientIdVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           )}
  //                         </button>
  //                       )}
  //                     </div>
  //                     <p className="mt-1 text-sm text-red-600">
  //                       {formError.tableauClientId}
  //                     </p>
  //                   </div>
  //                   <div className="flex items-center space-x-10">
  //                     <label
  //                       htmlFor="tableauSecretId"
  //                       className="w-36 text-sm font-medium text-gray-700"
  //                     >
  //                       Secret ID <span className="text-red-600">*</span>
  //                     </label>
  //                     <div className="flex-grow relative">
  //                       <input
  //                         type={
  //                           editMode || isConfiguring
  //                             ? "text"
  //                             : tableauSecretIdVisibility
  //                               ? "text"
  //                               : "password"
  //                         }
  //                         id="tableauSecretId"
  //                         readOnly={!editMode && !isConfiguring}
  //                         value={tableauSecretId}
  //                         onChange={handleTableauCredentialsChange}
  //                         className={
  //                           editMode || isConfiguring
  //                             ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
  //                             : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                         }
  //                       />
  //                       {!editMode && !isConfiguring && (
  //                         <button
  //                           type="button"
  //                           className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                           onClick={handleToggleVisibility}
  //                           data-visibility-type="tableauSecretId"
  //                         >
  //                           {tableauSecretIdVisibility ? (
  //                             <HiOutlineEyeOff
  //                               id="tableauSecretIdVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           ) : (
  //                             <HiOutlineEye
  //                               id="tableauSecretIdVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           )}
  //                         </button>
  //                       )}
  //                     </div>
  //                     <p className="mt-1 text-sm text-red-600">
  //                       {formError.tableauSecretId}
  //                     </p>
  //                   </div>
  //                   <div className="flex items-center space-x-10">
  //                     <label
  //                       htmlFor="tableauSecretValue"
  //                       className="w-36 text-sm font-medium text-gray-700"
  //                     >
  //                       Secret Value <span className="text-red-600">*</span>
  //                     </label>
  //                     <div className="flex-grow relative">
  //                       <input
  //                         type={
  //                           editMode || isConfiguring
  //                             ? "text"
  //                             : tableauSecretValueVisibility
  //                               ? "text"
  //                               : "password"
  //                         }
  //                         id="tableauSecretValue"
  //                         readOnly={!editMode && !isConfiguring}
  //                         value={tableauSecretValue}
  //                         onChange={handleTableauCredentialsChange}
  //                         className={
  //                           editMode || isConfiguring
  //                             ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
  //                             : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                         }
  //                       />
  //                       {!editMode && !isConfiguring && (
  //                         <button
  //                           type="button"
  //                           className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                           onClick={handleToggleVisibility}
  //                           data-visibility-type="tableauSecretValue"
  //                         >
  //                           {tableauSecretValueVisibility ? (
  //                             <HiOutlineEyeOff
  //                               id="tableauSecretValueVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           ) : (
  //                             <HiOutlineEye
  //                               id="tableauSecretValueVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           )}
  //                         </button>
  //                       )}
  //                     </div>
  //                     <p className="mt-1 text-sm text-red-600">
  //                       {formError.tableauSecretValue}
  //                     </p>
  //                   </div>
  //                   <div className="flex items-center space-x-10">
  //                     <label
  //                       htmlFor="tableauUsername"
  //                       className="w-36 text-sm font-medium text-gray-700"
  //                     >
  //                       Tableau Username <span className="text-red-600">*</span>
  //                     </label>
  //                     <div className="flex-grow relative">
  //                       <input
  //                         type={
  //                           editMode || isConfiguring
  //                             ? "text"
  //                             : adminUsernameVisibility
  //                               ? "text"
  //                               : "password"
  //                         }
  //                         id="tableauUsername"
  //                         readOnly={!editMode && !isConfiguring}
  //                         value={tableauUsername}
  //                         onChange={handleTableauCredentialsChange}
  //                         className={
  //                           editMode || isConfiguring
  //                             ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
  //                             : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                         }
  //                       />
  //                       {!editMode && !isConfiguring && (
  //                         <button
  //                           type="button"
  //                           className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                           onClick={handleToggleVisibility}
  //                           data-visibility-type="adminUsername"
  //                         >
  //                           {adminUsernameVisibility ? (
  //                             <HiOutlineEyeOff
  //                               id="adminUsernameVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           ) : (
  //                             <HiOutlineEye
  //                               id="adminUsernameVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           )}
  //                         </button>
  //                       )}
  //                     </div>
  //                     <p className="mt-1 text-sm text-red-600">
  //                       {formError.tableauUsername}
  //                     </p>
  //                   </div>

  //                   <p className="text-sm text-red-600">
  //                     {formError.duplicateClientData}
  //                   </p>
  //                   {/* {(editMode || isConfiguring) && (
  //                                   <div className="mt-4 flex justify-end space-x-3">
  //                                       <button
  //                                           type="button"
  //                                           className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
  //                                           onClick={() => {
  //                                               setEditMode(false);
  //                                               setIsConfiguring(false);
  //                                               setFormError({});
  //                                               getTableauClientInfoById();
  //                                           }}
  //                                       >
  //                                           Cancel
  //                                       </button>
  //                                       <button
  //                                           type="button"
  //                                           className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                                           onClick={saveTableauCredentials}
  //                                       >
  //                                           Save
  //                                       </button>
  //                                   </div>
  //                               )} */}

  //                   {(editMode || isConfiguring) && (
  //                     <div className="mt-4 flex justify-end space-x-3">
  //                       <button
  //                         type="button"
  //                         className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
  //                         onClick={() => {
  //                           setEditMode(false);
  //                           setIsConfiguring(false);
  //                           setFormError({});
  //                           getTableauClientInfoById();
  //                         }}
  //                       >
  //                         Cancel
  //                       </button>
  //                       <button
  //                         type="button"
  //                         className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                         onClick={saveTableauCredentials}
  //                       >
  //                         Save
  //                       </button>
  //                     </div>
  //                   )}
  //                 </form>
  //               </div>
  //             ) : (
  //               <div className="bg-white rounded-2xl shadow-lg py-6 px-8">
  //                 <div>
  //                   <img
  //                     src={ConfigureWrench}
  //                     alt="wrench"
  //                     className="w-16 h-16"
  //                   />
  //                 </div>
  //                 <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
  //                   Configure Tableau credentials to get started
  //                 </h2>
  //                 <div className="flex flex-row justify-between mt-3">
  //                   <div className="flex flex-col text-gray-600 text-sm gap-2">
  //                     <p>Get started by configuring the tool.</p>
  //                     <p>
  //                       This will allow you to fully utilize all the features of
  //                       the dashboard.
  //                     </p>
  //                   </div>
  //                   <button
  //                     type="button"
  //                     className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                     onClick={() => {
  //                       setEditMode(true);
  //                       setIsConfiguring(true);
  //                       setTableauClientId("");
  //                       setTableauSecretId("");
  //                       setTableauSecretValue("");
  //                       setTableauUsername("");
  //                     }}
  //                   >
  //                     <GrConfigure className="w-4 h-4 mr-2" />
  //                     <span className="text-sm">Configure</span>
  //                   </button>
  //                 </div>
  //               </div>
  //             ))}

  //           {activeTab === "DOMO" &&
  //             primaryActiveTab === "BiPlatforms" &&
  //             ((clientId && clientSecret) || isConfiguring ? (
  //               <div className="bg-white rounded-2xl shadow-lg p-6">
  //                 <form className="space-y-10">
  //                   <div className="flex items-center space-x-10">
  //                     <label
  //                       htmlFor="clientId"
  //                       className="w-36 text-sm font-medium text-gray-700"
  //                     >
  //                       Client ID <span className="text-red-600">*</span>
  //                     </label>
  //                     <div className="flex-grow relative">
  //                       <input
  //                         type={
  //                           editMode || isConfiguring
  //                             ? "text"
  //                             : clientIdVisibility
  //                               ? "text"
  //                               : "password"
  //                         }
  //                         id="clientId"
  //                         readOnly={!editMode && !isConfiguring}
  //                         value={clientId}
  //                         onChange={(e) => {
  //                           handleClientIdChange(e);
  //                           if (e.target.value === "") {
  //                             setEditMode(true);
  //                             setIsConfiguring(true);
  //                           }
  //                         }}
  //                         className={
  //                           editMode || isConfiguring
  //                             ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
  //                             : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                         }
  //                       />
  //                       {!editMode && !isConfiguring && (
  //                         <button
  //                           type="button"
  //                           className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                           onClick={handleToggleVisibility}
  //                           data-visibility-type="clientId"
  //                         >
  //                           {clientIdVisibility ? (
  //                             <HiOutlineEyeOff
  //                               id="clientIdVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           ) : (
  //                             <HiOutlineEye
  //                               id="clientIdVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           )}
  //                         </button>
  //                       )}
  //                     </div>
  //                     <p className="mt-1 text-sm text-red-600">
  //                       {formError.clientId}
  //                     </p>
  //                   </div>

  //                   <div className="flex items-center space-x-10">
  //                     <label
  //                       htmlFor="clientSecret"
  //                       className="w-36 text-sm font-medium text-gray-700"
  //                     >
  //                       Client Secret <span className="text-red-600">*</span>
  //                     </label>
  //                     <div className="flex-grow relative">
  //                       <input
  //                         type={
  //                           editMode || isConfiguring
  //                             ? "text"
  //                             : clientSecretVisibility
  //                               ? "text"
  //                               : "password"
  //                         }
  //                         id="clientSecret"
  //                         readOnly={!editMode && !isConfiguring}
  //                         value={clientSecret}
  //                         onChange={(e) => {
  //                           handleClientSecretChange(e);
  //                           if (e.target.value === "") {
  //                             setEditMode(true);
  //                             setIsConfiguring(true);
  //                           }
  //                         }}
  //                         className={
  //                           editMode || isConfiguring
  //                             ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40 `
  //                             : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                         }
  //                       />
  //                       {!editMode && !isConfiguring && (
  //                         <button
  //                           type="button"
  //                           className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                           onClick={handleToggleVisibility}
  //                           data-visibility-type="clientSecret"
  //                         >
  //                           {clientSecretVisibility ? (
  //                             <HiOutlineEyeOff
  //                               id="clientSecretVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           ) : (
  //                             <HiOutlineEye
  //                               id="clientSecretVisibility"
  //                               className="h-5 w-5 text-gray-400"
  //                             />
  //                           )}
  //                         </button>
  //                       )}
  //                     </div>
  //                     <p className="mt-1 text-sm text-red-600">
  //                       {formError.clientSecret}
  //                     </p>
  //                   </div>

  //                   <p className="text-sm text-red-600">
  //                     {formError.duplicateClientData}
  //                   </p>
  //                   {(editMode || isConfiguring) && (
  //                     <div className="mt-4 flex justify-end space-x-3">
  //                       <button
  //                         type="button"
  //                         className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
  //                         onClick={() => {
  //                           setEditMode(false);
  //                           setIsConfiguring(false);
  //                           setFormError({});
  //                           getClientInfoById();
  //                         }}
  //                       >
  //                         Cancel
  //                       </button>
  //                       <button
  //                         type="button"
  //                         className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                         onClick={saveCredentials}
  //                       >
  //                         Save
  //                       </button>
  //                     </div>
  //                   )}
  //                 </form>
  //               </div>
  //             ) : (
  //               <div className="bg-white rounded-2xl shadow-lg py-6 px-8">
  //                 <div>
  //                   <img
  //                     src={ConfigureWrench}
  //                     alt="wrench"
  //                     className="w-16 h-16"
  //                   />
  //                 </div>
  //                 <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
  //                   Configure DOMO credentials to get started
  //                 </h2>
  //                 <div className="flex flex-row justify-between mt-3">
  //                   <div className="flex flex-col text-gray-600 text-sm gap-2">
  //                     <p>Get started by configuring the tool.</p>
  //                     <p>
  //                       This will allow you to fully utilize all the features of
  //                       the dashboard.
  //                     </p>
  //                   </div>
  //                   <button
  //                     type="button"
  //                     className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                     onClick={() => {
  //                       setEditMode(true);
  //                       setIsConfiguring(true);
  //                       setClientId("");
  //                       setClientSecret("");
  //                     }}
  //                   >
  //                     <GrConfigure className="w-4 h-4 mr-2" />
  //                     <span className="text-sm">Configure</span>
  //                   </button>
  //                 </div>
  //               </div>
  //             ))}
  //         </div>

  //         <div>
  //           {activeTab === "Excel" && (
  //             <div className="mt-8">


  //               <div className="bg-white rounded-2xl shadow-lg py-6 px-8">
  //                 <div>
  //                   <img
  //                     src={ConfigureWrench}
  //                     alt="wrench"
  //                     className="w-16 h-16"
  //                   />
  //                 </div>
  //                 <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
  //                   Your organization has excel access
  //                 </h2>
  //                 <div className="flex flex-row justify-between mt-3">
  //                   <div className="flex flex-col text-gray-600 text-sm gap-2">
  //                     <p>
  //                       Upload your excel files in the datasets section.
  //                     </p>
  //                   </div>
  //                   {/* <button
  //                       type="button"
  //                       className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                       onClick={() => {
  //                         setEditMode(true);
  //                         setIsConfiguring(true);
  //                         setSnowUsername("");
  //                         setSnowPassword("");
  //                         setSnowAccountId("");
  //                       }}
  //                     >
  //                       <GrConfigure className="w-4 h-4 mr-2" />
  //                       <span className="text-sm">Configure</span>
  //                     </button> */}
  //                 </div>
  //               </div>

  //             </div>
  //           )}
  //           {/* ---------- SNOWFLAKE CREDENTIAL CARD ------------- */}
  //           {activeTab === "Snowflake" && (
  //             <div className="mt-8">
  //               {editMode ||
  //                 isConfiguring ||
  //                 (snowUsername && snowPassword && snowAccountId) ? (
  //                 /* -------------- FORM CARD -------------- */
  //                 <div className="bg-white rounded-2xl shadow-lg p-6">
  //                   <form className="space-y-10">
  //                     {/* Username */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="snowUsername"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         Username <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : snowUsernameVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="snowUsername"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={snowUsername}
  //                           onChange={handleSnowflakeChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="snowUsername"
  //                           >
  //                             {snowUsernameVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.snowUsername}
  //                       </p>
  //                     </div>

  //                     {/* Password */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="snowPassword"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         Password <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : snowPasswordVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="snowPassword"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={snowPassword}
  //                           onChange={handleSnowflakeChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="snowPassword"
  //                           >
  //                             {snowPasswordVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.snowPassword}
  //                       </p>
  //                     </div>

  //                     {/* Account ID */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="snowAccountId"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         Account ID <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : snowAccountIdVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="snowAccountId"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={snowAccountId}
  //                           onChange={handleSnowflakeChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="snowAccountId"
  //                           >
  //                             {snowAccountIdVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.snowAccountId}
  //                       </p>
  //                     </div>

  //                     <p className="text-sm text-red-600">
  //                       {formError.duplicateSnowflakeData}
  //                     </p>

  //                     {(editMode || isConfiguring) && (
  //                       <div className="mt-4 flex justify-end space-x-3">
  //                         <button
  //                           type="button"
  //                           className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
  //                           onClick={() => {
  //                             setEditMode(false);
  //                             setIsConfiguring(false);
  //                             setFormError({});
  //                             getSnowflakeConfig();
  //                           }}
  //                         >
  //                           Cancel
  //                         </button>
  //                         <button
  //                           type="button"
  //                           className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                           onClick={saveSnowflakeCredentials}
  //                         >
  //                           Save
  //                         </button>
  //                       </div>
  //                     )}
  //                   </form>
  //                 </div>
  //               ) : (
  //                 /* -------------- EMPTY-STATE CARD -------------- */
  //                 <div className="bg-white rounded-2xl shadow-lg py-6 px-8">
  //                   <div>
  //                     <img
  //                       src={ConfigureWrench}
  //                       alt="wrench"
  //                       className="w-16 h-16"
  //                     />
  //                   </div>
  //                   <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
  //                     Configure Snowflake credentials to get started
  //                   </h2>
  //                   <div className="flex flex-row justify-between mt-3">
  //                     <div className="flex flex-col text-gray-600 text-sm gap-2">
  //                       <p>Get started by configuring the tool.</p>
  //                       <p>
  //                         This will allow you to fully utilize all the features
  //                         of the dashboard.
  //                       </p>
  //                     </div>
  //                     <button
  //                       type="button"
  //                       className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                       onClick={() => {
  //                         setEditMode(true);
  //                         setIsConfiguring(true);
  //                         setSnowUsername("");
  //                         setSnowPassword("");
  //                         setSnowAccountId("");
  //                       }}
  //                     >
  //                       <GrConfigure className="w-4 h-4 mr-2" />
  //                       <span className="text-sm">Configure</span>
  //                     </button>
  //                   </div>
  //                 </div>
  //               )}
  //             </div>
  //           )}
  //           {/* ---------- MYSQL CREDENTIAL CARD ------------- */}
  //           {activeTab === "MySQL" && (
  //             <div className="mt-8">
  //               {editMode ||
  //                 isConfiguring ||
  //                 (mysqlUsername && mysqlPassword && mysqlHost) ? (
  //                 /* -------------- FORM CARD -------------- */
  //                 <div className="bg-white rounded-2xl shadow-lg p-6">
  //                   <form className="space-y-10">
  //                     {/* Username */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="mysqlUsername"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         Username <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : mysqlUsernameVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="mysqlUsername"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={mysqlUsername}
  //                           onChange={handleMysqlChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="mysqlUsername"
  //                           >
  //                             {mysqlUsernameVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.mysqlUsername}
  //                       </p>
  //                     </div>

  //                     {/* Password */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="mysqlPassword"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         Password <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : mysqlPasswordVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="mysqlPassword"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={mysqlPassword}
  //                           onChange={handleMysqlChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="mysqlPassword"
  //                           >
  //                             {mysqlPasswordVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.mysqlPassword}
  //                       </p>
  //                     </div>

  //                     {/* Host */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="mysqlHost"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         Host <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : mysqlHostVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="mysqlHost"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={mysqlHost}
  //                           onChange={handleMysqlChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="mysqlHost"
  //                           >
  //                             {mysqlHostVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.mysqlHost}
  //                       </p>
  //                     </div>

  //                     <p className="text-sm text-red-600">
  //                       {formError.duplicateMysqlData}
  //                     </p>

  //                     {(editMode || isConfiguring) && (
  //                       <div className="mt-4 flex justify-end space-x-3">
  //                         <button
  //                           type="button"
  //                           className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
  //                           onClick={() => {
  //                             setEditMode(false);
  //                             setIsConfiguring(false);
  //                             setFormError({});
  //                             getMysqlConfig();
  //                           }}
  //                         >
  //                           Cancel
  //                         </button>
  //                         <button
  //                           type="button"
  //                           className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                           onClick={saveMysqlCredentials}
  //                         >
  //                           Save
  //                         </button>
  //                       </div>
  //                     )}
  //                   </form>
  //                 </div>
  //               ) : (
  //                 /* -------------- EMPTY-STATE CARD -------------- */
  //                 <div className="bg-white rounded-2xl shadow-lg py-6 px-8">
  //                   <div>
  //                     <img
  //                       src={ConfigureWrench}
  //                       alt="wrench"
  //                       className="w-16 h-16"
  //                     />
  //                   </div>
  //                   <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
  //                     Configure MySQL credentials to get started
  //                   </h2>
  //                   <div className="flex flex-row justify-between mt-3">
  //                     <div className="flex flex-col text-gray-600 text-sm gap-2">
  //                       <p>Get started by configuring the tool.</p>
  //                       <p>
  //                         This will allow you to fully utilize all the features
  //                         of the dashboard.
  //                       </p>
  //                     </div>
  //                     <button
  //                       type="button"
  //                       className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                       onClick={() => {
  //                         setEditMode(true);
  //                         setIsConfiguring(true);
  //                         setMysqlUsername("");
  //                         setMysqlPassword("");
  //                         setMysqlHost("");
  //                       }}
  //                     >
  //                       <GrConfigure className="w-4 h-4 mr-2" />
  //                       <span className="text-sm">Configure</span>
  //                     </button>
  //                   </div>
  //                 </div>
  //               )}
  //             </div>
  //           )}
  //           {/* ---------- MSSQL CREDENTIAL CARD ------------- */}
  //           {activeTab === "MSSQL" && (
  //             <div className="mt-8">
  //               {editMode ||
  //                 isConfiguring ||
  //                 (mssqlUsername && mssqlPassword && mssqlServer) ? (
  //                 /* -------------- FORM CARD -------------- */
  //                 <div className="bg-white rounded-2xl shadow-lg p-6">
  //                   <form className="space-y-10">
  //                     {/* Username */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="mssqlUsername"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         Username <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : mssqlUsernameVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="mssqlUsername"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={mssqlUsername}
  //                           onChange={handleMssqlChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="mssqlUsername"
  //                           >
  //                             {mssqlUsernameVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.mssqlUsername}
  //                       </p>
  //                     </div>

  //                     {/* Password */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="mssqlPassword"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         Password <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : mssqlPasswordVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="mssqlPassword"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={mssqlPassword}
  //                           onChange={handleMssqlChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="mssqlPassword"
  //                           >
  //                             {mssqlPasswordVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.mssqlPassword}
  //                       </p>
  //                     </div>

  //                     {/* Server Name */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="mssqlServer"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         Server Name <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : mssqlServerVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="mssqlServer"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={mssqlServer}
  //                           onChange={handleMssqlChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="mssqlServer"
  //                           >
  //                             {mssqlServerVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.mssqlServer}
  //                       </p>
  //                     </div>

  //                     <p className="text-sm text-red-600">
  //                       {formError.duplicateMssqlData}
  //                     </p>

  //                     {(editMode || isConfiguring) && (
  //                       <div className="mt-4 flex justify-end space-x-3">
  //                         <button
  //                           type="button"
  //                           className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
  //                           onClick={() => {
  //                             setEditMode(false);
  //                             setIsConfiguring(false);
  //                             setFormError({});
  //                             getMssqlConfig();
  //                           }}
  //                         >
  //                           Cancel
  //                         </button>
  //                         <button
  //                           type="button"
  //                           className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                           onClick={saveMssqlCredentials}
  //                         >
  //                           Save
  //                         </button>
  //                       </div>
  //                     )}
  //                   </form>
  //                 </div>
  //               ) : (
  //                 /* -------------- EMPTY-STATE CARD -------------- */
  //                 <div className="bg-white rounded-2xl shadow-lg py-6 px-8">
  //                   <div>
  //                     <img
  //                       src={ConfigureWrench}
  //                       alt="wrench"
  //                       className="w-16 h-16"
  //                     />
  //                   </div>
  //                   <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
  //                     Configure MSSQL credentials to get started
  //                   </h2>
  //                   <div className="flex flex-row justify-between mt-3">
  //                     <div className="flex flex-col text-gray-600 text-sm gap-2">
  //                       <p>Get started by configuring the tool.</p>
  //                       <p>
  //                         This will allow you to fully utilize all the features
  //                         of the dashboard.
  //                       </p>
  //                     </div>
  //                     <button
  //                       type="button"
  //                       className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                       onClick={() => {
  //                         setEditMode(true);
  //                         setIsConfiguring(true);
  //                         setMssqlUsername("");
  //                         setMssqlPassword("");
  //                         setMssqlServer("");
  //                       }}
  //                     >
  //                       <GrConfigure className="w-4 h-4 mr-2" />
  //                       <span className="text-sm">Configure</span>
  //                     </button>
  //                   </div>
  //                 </div>
  //               )}
  //             </div>
  //           )}

  //           {/* ---------- LAKEHOUSE CREDENTIAL CARD ------------- */}
  //           {activeTab === "Lakehouse" && (
  //             <div className="mt-8">
  //               {editMode ||
  //                 isConfiguring ||
  //                 (lhAzureClientId &&
  //                   lhAzureClientSecret &&
  //                   // lhAzureTenantId &&
  //                   lhSqlServer &&
  //                   lhSqlDatabase) ? (
  //                 /* -------------- FORM CARD -------------- */
  //                 <div className="bg-white rounded-2xl shadow-lg p-6">
  //                   <form className="space-y-10">
  //                     {/* Azure Client ID */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="lhAzureClientId"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         Azure Client ID{" "}
  //                         <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : lhAzureClientIdVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="lhAzureClientId"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={lhAzureClientId}
  //                           onChange={handleLakehouseChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="lhAzureClientId"
  //                           >
  //                             {lhAzureClientIdVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.lhAzureClientId}
  //                       </p>
  //                     </div>

  //                     {/* Azure Client Secret */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="lhAzureClientSecret"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         Azure Client Secret{" "}
  //                         <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : lhAzureClientSecretVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="lhAzureClientSecret"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={lhAzureClientSecret}
  //                           onChange={handleLakehouseChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="lhAzureClientSecret"
  //                           >
  //                             {lhAzureClientSecretVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.lhAzureClientSecret}
  //                       </p>
  //                     </div>


  //                     {/* SQL Server */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="lhSqlServer"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         SQL Server <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : lhSqlServerVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="lhSqlServer"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={lhSqlServer}
  //                           onChange={handleLakehouseChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="lhSqlServer"
  //                           >
  //                             {lhSqlServerVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.lhSqlServer}
  //                       </p>
  //                     </div>

  //                     {/* SQL Database */}
  //                     <div className="flex items-center space-x-10">
  //                       <label
  //                         htmlFor="lhSqlDatabase"
  //                         className="w-36 text-sm font-medium text-gray-700"
  //                       >
  //                         SQL Database <span className="text-red-600">*</span>
  //                       </label>
  //                       <div className="flex-grow relative">
  //                         <input
  //                           type={
  //                             editMode || isConfiguring
  //                               ? "text"
  //                               : lhSqlDatabaseVisibility
  //                                 ? "text"
  //                                 : "password"
  //                           }
  //                           id="lhSqlDatabase"
  //                           readOnly={!editMode && !isConfiguring}
  //                           value={lhSqlDatabase}
  //                           onChange={handleLakehouseChange}
  //                           className={
  //                             editMode || isConfiguring
  //                               ? `block mt-2 w-full placeholder-gray-400/70 rounded-sm bg-${selectedColor}-50 px-5 py-2.5 text-gray-700 focus:border-${selectedColor}-400 focus:outline-none focus:ring focus:ring-${selectedColor}-300 focus:ring-opacity-40`
  //                               : `shadow-sm focus:ring-${selectedColor}-500 focus:border-${selectedColor}-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md`
  //                           }
  //                         />
  //                         {!editMode && !isConfiguring && (
  //                           <button
  //                             type="button"
  //                             className="absolute inset-y-0 right-0 pr-3 flex items-center"
  //                             onClick={handleToggleVisibility}
  //                             data-visibility-type="lhSqlDatabase"
  //                           >
  //                             {lhSqlDatabaseVisibility ? (
  //                               <HiOutlineEyeOff className="h-5 w-5 text-gray-400" />
  //                             ) : (
  //                               <HiOutlineEye className="h-5 w-5 text-gray-400" />
  //                             )}
  //                           </button>
  //                         )}
  //                       </div>
  //                       <p className="mt-1 text-sm text-red-600">
  //                         {formError.lhSqlDatabase}
  //                       </p>
  //                     </div>

  //                     <p className="text-sm text-red-600">
  //                       {formError.duplicateLakehouseData}
  //                     </p>

  //                     {(editMode || isConfiguring) && (
  //                       <div className="mt-4 flex justify-end space-x-3">
  //                         <button
  //                           type="button"
  //                           className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
  //                           onClick={() => {
  //                             setEditMode(false);
  //                             setIsConfiguring(false);
  //                             setFormError({});
  //                             getLakehouseConfig();
  //                           }}
  //                         >
  //                           Cancel
  //                         </button>
  //                         <button
  //                           type="button"
  //                           className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                           onClick={saveLakehouseCredentials}
  //                         >
  //                           Save
  //                         </button>
  //                       </div>
  //                     )}
  //                   </form>
  //                 </div>
  //               ) : (
  //                 /* -------------- EMPTY-STATE CARD -------------- */
  //                 <div className="bg-white rounded-2xl shadow-lg py-6 px-8">
  //                   <div>
  //                     <img
  //                       src={ConfigureWrench}
  //                       alt="wrench"
  //                       className="w-16 h-16"
  //                     />
  //                   </div>
  //                   <h2 className="mt-5 text-lg text-gray-900 capitalize font-medium">
  //                     Configure Lakehouse credentials to get started
  //                   </h2>
  //                   <div className="flex flex-row justify-between mt-3">
  //                     <div className="flex flex-col text-gray-600 text-sm gap-2">
  //                       <p>Get started by configuring the tool.</p>
  //                       <p>
  //                         This will allow you to fully utilize all the features
  //                         of the dashboard.
  //                       </p>
  //                     </div>
  //                     <button
  //                       type="button"
  //                       className={`inline-flex truncate justify-center items-center rounded-md bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
  //                       onClick={() => {
  //                         setEditMode(true);
  //                         setIsConfiguring(true);
  //                         setLhAzureClientId("");
  //                         setLhAzureClientSecret("");
  //                         // setLhAzureTenantId("");
  //                         setLhSqlServer("");
  //                         setLhSqlDatabase("");
  //                       }}
  //                     >
  //                       <GrConfigure className="w-4 h-4 mr-2" />
  //                       <span className="text-sm">Configure</span>
  //                     </button>
  //                   </div>
  //                 </div>
  //               )}
  //             </div>
  //           )}
  //         </div>
  //       </div>
  //     )}
  //   </>
  // );