import { useEffect, useState } from "react";
import axios from "axios";
import { baseURL } from "../../constants";
import { FiEdit } from "react-icons/fi";
import { IconDeviceFloppy, IconProgressCheck } from "@tabler/icons-react";
import DomainInput from "../domainInput/DomainInput";
const FeaturesModal = ({
  handleClose,
  handleModalClose,
  handleChangeOrgName,
  orgId,
  orgName,
  formError,
  orgIcon,
  handleOrgIconChange,
  domain,
  setDomain,
  setFormError,
  editOrgName,
  editLogo,
  editDomainName,
  userLimit,
  setUserLimit,
  aiUserLimit,
  setAiUserLimit,
  editAiUserLimit,
  editUserLimit,
  handleLandingPageImageChange,
  uploadLandingPageImage,
  landingPageImage
}) => {
  const limitOptions = ["No Limit", 50, 100, 150, 200, 300, 400, 500];

  const [activeTab, setActiveTab] = useState("orgTab");
  const [features, setFeatures] = useState(null);

  useEffect(() => {
    const fetchFeatures = async () => {
      const featuresListResponse = await axios.get(
        `${baseURL}/v1/features/org/${orgId}`
      );

      console.log("featuresListResponse", featuresListResponse);
      setFeatures(featuresListResponse.data);
    };

    fetchFeatures();
  }, []);
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
      <div className="relative w-full max-w-lg p-4 mx-auto bg-white rounded-lg shadow-lg">
        {/* Header */}
        <div className="px-2 py-2 flex justify-between items-center border-b sticky top-0 bg-white z-10">
          <h2 className="text-lg font-semibold text-gray-800">
            Update Organisation Info
          </h2>
          <button
            className="text-gray-400 hover:text-gray-500"
            onClick={() => {
              handleClose();
              handleModalClose();
            }}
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

        {/* Modal Tabs */}
        <div className="mt-4 flex border-b">
          <button
            className={`flex-1 py-2 text-sm font-medium ${
              activeTab === "orgTab"
                ? "border-b-2 border-blue-500 text-blue-600"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("orgTab")}
          >
            Organisation Info
          </button>
          <button
            className={`flex-1 py-2 text-sm font-medium ${
              activeTab === "featuresTab"
                ? "border-b-2 border-blue-500 text-blue-600"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("featuresTab")}
          >
            Features
          </button>
        </div>

        {/* Body */}
        <div className="mt-4 h-[500px] overflow-auto">
          {activeTab === "orgTab" && (
            <>
              <form className="flex flex-col items-start">
                {/* Company Name */}
                <div className="mt-4 w-full">
                  <div className="flex gap-2">
                    <label htmlFor="companyName" className="text-gray-700">
                      Company Name <span className="text-red-500">*</span>
                    </label>
                    <IconProgressCheck
                      style={{ cursor: "pointer" }}
                      onClick={editOrgName}
                    />
                  </div>
                  <input
                    type="text"
                    name="companyName"
                    onChange={handleChangeOrgName}
                    value={orgName}
                    className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-blue-400 focus:ring-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring"
                    placeholder="Company Name"
                    id="companyName"
                  />
                  <p className="mt-1 text-xs text-red-500">
                    {formError.orgName}
                  </p>
                </div>
                <div className="mt-4 w-full">
                  <div className="flex gap-2">
                    <label htmlFor="companyName" className="text-gray-700">
                      Domain<span className="text-red-500">*</span>
                    </label>
                    <IconProgressCheck
                      style={{ cursor: "pointer" }}
                      onClick={editDomainName}
                    />
                  </div>
                  <DomainInput
                    domain={domain}
                    setDomain={setDomain}
                    formError={formError}
                    setFormError={setFormError}
                    hideLabel={true}
                  />
                </div>

                {/* Company Logo */}
                <div className="mt-4 w-full">
                  <div className="flex gap-2">
                    <label htmlFor="companyLogo" className="text-gray-700">
                      Company Logo
                    </label>
                    <IconProgressCheck
                      style={{ cursor: "pointer" }}
                      onClick={editLogo}
                    />
                  </div>
                  <div className="mt-2 relative w-40 h-40 border border-gray-300 rounded-md">
                    <img
                      src={orgIcon}
                      alt="Company logo"
                      className="object-cover w-full h-full rounded-md"
                    />
                    <label
                      htmlFor="profilePic"
                      className="absolute bottom-0 right-0 p-1 bg-gray-200 rounded-tl-md cursor-pointer"
                    >
                      <FiEdit size={15} className="text-gray-500" />
                    </label>
                    <input
                      type="file"
                      style={{ visibility: "hidden" }}
                      accept=".jpg, .jpeg, .png"
                      id="profilePic"
                      onChange={handleOrgIconChange}
                    />
                  </div>
                </div>
                {/* Landing Page Image */}
                <div className="mt-4 w-full">
                  <div className="flex gap-2">
                    <label htmlFor="landingPageImage" className="text-gray-700">
                      Landing Page Image
                    </label>
                    <IconProgressCheck
                      style={{ cursor: "pointer" }}
                      onClick={uploadLandingPageImage}
                    />
                  </div>
                  <div className="mt-2 relative w-40 h-40 border border-gray-300 rounded-md">
                    {landingPageImage && (
                      <img
                        src={landingPageImage} // pass from parent state
                        alt="Landing Page"
                        className="object-cover w-full h-full rounded-md"
                      />
                    )}
                    {
                      !landingPageImage && <div>
                        Upload Image
                      </div>
                    }
                    <label
                      htmlFor="landingPageImgInput"
                      className="absolute bottom-0 right-0 p-1 bg-gray-200 rounded-tl-md cursor-pointer"
                    >
                      <FiEdit size={15} className="text-gray-500" />
                    </label>
                    <input
                      type="file"
                      style={{ visibility: "hidden" }}
                      accept=".jpg, .jpeg, .png"
                      id="landingPageImgInput"
                      onChange={(e) =>
                        handleLandingPageImageChange(e)
                      }
                    />
                  </div>
                </div>

                {/* User Limit */}
                <div className="mt-4 w-full">
                  <div className="flex gap-2">
                    <label htmlFor="userLimit" className="text-gray-700">
                      User Limit <span className="text-red-500">*</span>
                    </label>
                    <IconProgressCheck
                      style={{ cursor: "pointer" }}
                      onClick={editUserLimit}
                    />
                  </div>
                  <select
                    id="userLimit"
                    name="userLimit"
                    value={userLimit}
                    onChange={(e) => setUserLimit(e.target.value)}
                    className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-blue-400 focus:ring-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring"
                  >
                    {limitOptions.map((limit) => (
                      <option key={limit} value={limit}>
                        {limit}
                      </option>
                    ))}
                  </select>
                </div>

                {/* AI User Limit */}
                <div className="mt-4 w-full">
                  <div className="flex gap-2">
                    <label htmlFor="aiUserLimit" className="text-gray-700">
                      AI User Limit <span className="text-red-500">*</span>
                    </label>
                    <IconProgressCheck
                      style={{ cursor: "pointer" }}
                      onClick={editAiUserLimit}
                    />
                  </div>
                  <select
                    id="aiUserLimit"
                    name="aiUserLimit"
                    value={aiUserLimit}
                    onChange={(e) => setAiUserLimit(e.target.value)}
                    className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-blue-400 focus:ring-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring"
                  >
                    {limitOptions.map((limit) => (
                      <option key={limit} value={limit}>
                        {limit}
                      </option>
                    ))}
                  </select>
                </div>
              </form>
              <div className="flex justify-end border-t border-gray-200 sticky bottom-0 bg-white z-10 gap-4 pt-4 mt-4">
                {/* <button
                  className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                  onClick={() => {
                    handleModalClose();
                    handleClose();
                  }}
                >
                  Cancel
                </button>
                <button
                  className="inline-flex justify-center items-center rounded bg-blue-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 hover:bg-blue-600"
                  onClick={handleSave}
                >
                  Save
                </button> */}
              </div>
            </>
          )}

          {activeTab === "featuresTab" && (
            <div className="mt-2">
              <table className="min-w-full border border-gray-300 rounded-lg">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 text-left text-gray-700 font-semibold border-b">
                      Feature
                    </th>
                    <th className="px-4 py-2 text-left text-gray-700 font-semibold border-b">
                      Category
                    </th>
                    <th className="px-4 py-2 text-center text-gray-700 font-semibold border-b">
                      Enabled
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {features.map((feature) => (
                    <tr
                      key={feature.orgFeatureId}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="px-4 py-2 text-gray-700">
                        {feature.featureName}
                      </td>
                      <td className="px-4 py-2 text-gray-700">
                        {feature.categoryName}
                      </td>
                      <td className="px-4 py-2 text-center">
                        <button
                          onClick={async () => {
                            const toggleFeatureResponse = await axios.put(
                              `${baseURL}/v1/features/org/${orgId}/feature/${feature.orgFeatureId}/toggle`
                            );

                            if (toggleFeatureResponse.status === 200) {
                              console.log(
                                "toggleFeatureResponse.data.enabled",
                                toggleFeatureResponse.data.enabled
                              );
                              setFeatures((prev) =>
                                prev.map((f) =>
                                  f.orgFeatureId === feature.orgFeatureId
                                    ? {
                                        ...f,
                                        enabled:
                                          toggleFeatureResponse.data.enabled,
                                      }
                                    : f
                                )
                              );
                            }
                          }}
                          className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors duration-300 ${
                            feature.enabled ? "bg-blue-600" : "bg-gray-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-300 ${
                              feature.enabled
                                ? "translate-x-6"
                                : "translate-x-1"
                            }`}
                          />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeaturesModal;
