import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { baseURL } from "../../constants";
import ClientLogo from "./../../assets/org-logo-3.png";

import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import Button from "@mui/material/Button";
import { styled } from "@mui/material/styles";
import { DataGrid } from "@mui/x-data-grid";
import { HiOutlineUsers } from "react-icons/hi2";
import { SiAwsorganizations } from "react-icons/si";
import { useTheme } from "../../ThemeContext.jsx"; // Import useTheme
import FeaturesModal from "./FeaturesModal.jsx";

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

const OrgEdit = () => {
  const { selectedColor } = useTheme();
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  let { orgId } = useParams();
  const [adminInfo, setAdminInfo] = useState([]);
  const [orgInfo, setOrgInfo] = useState([]);
  const [orgIcon, setOrgIcon] = useState(ClientLogo);
  const [orgName, setOrgName] = useState("");
  const [domain, setDomain] = useState("");
  const [iconFile, setIconFile] = useState(null);
  const [isIconUpdated, setIsIconUpdated] = useState(false);
  const [fetchedIcon, setFetchedIcon] = useState(null);
  const [formError, setFormError] = useState({});
const [userLimit, setUserLimit] = useState("No Limit");
const [aiUserLimit, setAiUserLimit] = useState("No Limit");
const [landingPageFile , setLandingPageFile ] = useState(null);
const [landingPageImage , setLandingPageImage] = useState("");

const limitOptions = ["No Limit", 50, 100, 150, 200, 300, 400, 500];

  const handleChangeOrgName = (event) => {
    setOrgName(event.target.value);
  };

  const handleEditOrg = (orgObject) => {
    setOrgName(orgObject.company_name);
    setUserLimit(orgObject.total_user_bucket)
    setAiUserLimit(orgObject.ai_user_bucket)
  };

  const editLogo = () => {
    if (isIconUpdated) {
      uploadIcon();
    }
  };

  const editDomainName = () => {
    if (domain) {
      setFormError({});
      axios
        .put(`${baseURL}/updateOrgDomain/${orgId}`, {
          domain: domain,
        })
        .then((res) => {
          toast.success("Organization information updated successfully!");
          getOrgInfo();
          handleClose();
        })
        .catch((error) => {
          toast.error(
            "Failed to update organization information. Please try again."
          );
          // console.log(error);
        });
    } else {
      const err = {};
      if (!orgName) {
        err.orgName = "Org Name is mandatory";
      }
      if (!domain) {
        err.domain = "Domain is mandatory";
      }
      setFormError(err);
      toast.error("Please fill out all required fields.");
    }
  };
  const editUserLimit = () => {
  if (userLimit !== undefined && userLimit !== "") {
    setFormError({});
    axios
      .put(`${baseURL}/updateUserLimit/${orgId}`, {
        userLimit: userLimit, // can be "No Limit" or number
      })
      .then((res) => {
        toast.success("User limit updated successfully!");
        getOrgInfo();
        handleClose();
      })
      .catch((error) => {
        toast.error("Failed to update user limit. Please try again.");
        console.error(error);
      });
  } else {
    const err = {};
    err.userLimit = "User limit is mandatory";
    setFormError(err);
    toast.error("Please select a user limit.");
  }
};


const editAiUserLimit = () => {
  if (aiUserLimit !== undefined && aiUserLimit !== "") {
    setFormError({});
    axios
      .put(`${baseURL}/updateAiUserLimit/${orgId}`, {
        aiUserLimit: aiUserLimit, // can be "No Limit" or number
      })
      .then((res) => {
        toast.success("AI user limit updated successfully!");
        getOrgInfo();
        handleClose();
      })
      .catch((error) => {
        toast.error("Failed to update AI user limit. Please try again.");
        console.error(error);
      });
  } else {
    const err = {};
    err.aiUserLimit = "AI user limit is mandatory";
    setFormError(err);
    toast.error("Please select an AI user limit.");
  }
};

  const editOrgName = () => {
    if (orgName) {
      setFormError({});
      axios
        .put(`${baseURL}/organizationEdit`, {
          companyName: orgName,
          orgId: orgId,
        })
        .then((res) => {
          toast.success("Organization information updated successfully!");
          if (isIconUpdated) {
            uploadIcon();
          }
          getOrgInfo();
          handleClose();
        })
        .catch((error) => {
          toast.error(
            "Failed to update organization information. Please try again."
          );
          // console.log(error);
        });
    } else {
      const err = {};
      if (!orgName) {
        err.orgName = "Org Name is mandatory";
      }
      setFormError(err);
      toast.error("Please fill out all required fields.");
    }
  };
  function getOrgInfo() {
    // console.log("in getOrgInfo function");
    axios
      .get(`${baseURL}/getOrgInfoById/${orgId}`)
      .then(function (response) {
        setAdminInfo(response.data.adminInfo);
        setOrgInfo(response.data.orgInfo);
        setDomain(response.data.orgInfo[0].domain);
      })
      .catch(function (error) {
        // console.log(error);
      });
  }
  useEffect(() => {
    getOrgInfo();
  }, []);

  useEffect(() => {
    getOrgIcon();
    getLandingPageImage()
  }, []);

  const getOrgIcon = () => {
    axios.get(`${baseURL}/retrieveOrgIcon/${orgId}`).then((response) => {
      const orgIconUrl = response.data.dataUrl;
      checkImageExists(orgIconUrl)
        .then(() => {
          // console.log("Image exists");
          setOrgIcon(orgIconUrl);
          setFetchedIcon(orgIconUrl);
        })
        .catch(() => {
          // console.log("Image does not exist");
          setOrgIcon(ClientLogo);
        });
    });
  };
 const getLandingPageImage = async ( ) => {
  try {
    const response = await axios.post(`${baseURL}/retrieveLandingPageImage`, {
      orgId,
    });

    if (response.status === 200 && response.data?.dataUrl) {
      console.log("response from the backend" , response);
      setLandingPageImage(response.data.dataUrl);
    } else {
      console.warn("No landing page image found for org/domain");
      setLandingPageImage(null);
    }
  } catch (error) {
    console.error("Error fetching landing page image:", error);
    setLandingPageImage(null);
  }
};

const uploadLandingPageImage = async () => {
  if (!landingPageFile) {
    return toast.error("No image file is present to upload");
  }

  const formData = new FormData();
  formData.append("image", landingPageFile);
  formData.append("orgId", orgId); // ✅ include orgId

  try {
    const response = await axios.post(`${baseURL}/uploadLandingPageImage`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (response.status === 200) {
      toast.success("Landing page image updated successfully!");
    }
  } catch (error) {
    console.error("Error uploading landing page image:", error);
    toast.error("Failed to upload landing page image");
  }
};
 const handleLandingPageImageChange = async (event) => {
  const image = event.target.files[0];

  setLandingPageFile(image);
  const imageUrl = URL.createObjectURL(image)
  setLandingPageImage(imageUrl);
  event.target.value = null;
 }
  const handleOrgIconChange = (event) => {
    const iconValue = event.target.files[0];
    setIconFile(iconValue);
    // console.log(iconValue);
    setIsIconUpdated(true);
    let icon = URL.createObjectURL(iconValue);
    setOrgIcon(icon);
    event.target.value = null;
    // console.log(iconValue);
  };

  const uploadIcon = () => {
    const formData = new FormData();
    formData.append("image", iconFile);
    axios
      .post(`${baseURL}/uploadOrgIcon/${orgId}`, formData, {})
      .then((response) => {
        getOrgIcon();
        setIsIconUpdated(false);
      });
  };

  const handleModalClose = () => {
    // setOrgIcon(fetchedIcon);
    checkImageExists(fetchedIcon)
      .then(() => {
        // console.log("Image exists");
        setOrgIcon(fetchedIcon);
        // setFetchedIcon(orgIconUrl);
      })
      .catch(() => {
        // console.log("Image does not exist");
        setOrgIcon(ClientLogo);
      });
    setFormError({});
  };

  const checkImageExists = (imageUrl) => {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve();
      image.onerror = () => reject();
      image.src = imageUrl;
    });
  };

  const [activeTab, setActiveTab] = useState("organisationInformation");

  const handleTabClick = (tabName) => {
    setActiveTab(tabName);
    // console.log(tabName);
  };

  const columns = [
  {
    field: "index",
    headerName: "Id",
    width: 70,
    align: "left",
    headerAlign: "left",
  },
  { field: "company_name", headerName: "Organisation Name", flex: 1 },
  {
    field: "total_user_bucket",
    headerName: "User Limit",
    flex: 1,
    renderCell: (params) => (params.value === null ? "No Limit" : params.value),
  },
  {
    field: "ai_user_bucket",
    headerName: "AI User Limit",
    flex: 1,
    renderCell: (params) => (params.value === null ? "No Limit" : params.value),
  },
  {
    field: "status",
    headerName: "Status",
    flex: 1,
    renderCell: (params) => (params.value ? "Active" : "Inactive"),
  },
  {
    field: "action",
    headerName: "Action",
    width: 200,
    sortable: false,
    renderCell: (params) => (
      <Button
        variant="outlined"
        size="small"
        startIcon={<EditOutlinedIcon />}
        onClick={() => {
          handleEditOrg(params.row);
          handleShow();
        }}
      >
        Edit
      </Button>
    ),
  },
];


  const rows = orgInfo.map((org, index) => ({
  id: org.id,
  index: index + 1,
  company_name: org.company_name,
  total_user_bucket: org.total_user_bucket,   // ✅ new
  ai_user_bucket: org.ai_user_bucket,         // ✅ new
  status: org.status,
}));


  const columnsTwo = [
    {
      field: "id",
      headerName: "Id",
      width: 70,
      align: "center",
      headerAlign: "center",
    },
    { field: "adminName", headerName: "Admin Name", flex: 1 },
    { field: "jobTitle", headerName: "Job Title", flex: 1 },
    { field: "email", headerName: "Email", flex: 1 },
    { field: "phone", headerName: "Phone", flex: 1 },
  ];

  const rowsTwo = adminInfo.map((admin, index) => ({
    id: index + 1,
    adminName: `${admin.first_name} ${admin.last_name}`,
    jobTitle: admin.job_title,
    email: admin.work_email,
    phone: admin.phone,
  }));

  return (
    <>
      <label className="px-3 text-sm text-gray-900 capitalize py-1 flex items-center overflow-x-auto whitespace-nowrap">
        <Link to={"/dashboard/orgs"} className="text-gray-600 hover:underline">
          Manage Customers
        </Link>

        <span className="mx-3 text-gray-500 rtl:-scale-x-100">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </span>

        <p className={`text-${selectedColor}-600 hover:underline`}>
          Customers Information
        </p>
      </label>

      <div className="mt-8 flex justify-between items-center border-b border-gray-200">
        <div className="flex overflow-x-auto overflow-y-hidden whitespace-nowrap">
          <button
            className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${
              activeTab === "organisationInformation"
                ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                : "text-gray-700 border-b-2 border-transparent"
            } bg-transparent sm:px-4 whitespace-nowrap focus:outline-none hover:border-gray-400`}
            onClick={() => handleTabClick("organisationInformation")}
          >
            <SiAwsorganizations className="w-4 h-4 mx-1 sm:w-5 sm:h-5" />
            <span className="mx-1 text-xs sm:text-sm font-medium">
              Organisation Information
            </span>
          </button>

          <button
            className={`inline-flex items-center h-10 px-4 py-2 -mb-px text-center ${
              activeTab === "adminInformation"
                ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                : "text-gray-700 border-b-2 border-transparent"
            } bg-transparent sm:px-4 whitespace-nowrap focus:outline-none hover:border-gray-400`}
            onClick={() => handleTabClick("adminInformation")}
          >
            <HiOutlineUsers className="w-4 h-4 mx-1 sm:w-5 sm:h-5" />
            <span className="mx-1 text-xs sm:text-sm font-medium">
              Admin Information
            </span>
          </button>
        </div>
      </div>

      <div className="my-4 relative">
        {activeTab === "organisationInformation" && (
          <div style={{ height: "auto", width: "100%" }}>
            <StyledDataGrid
              rows={rows}
              columns={columns}
              rowHeight={45}
              columnHeaderHeight={50}
              autoHeight
              pageSizeOptions={[10, 25, 50]}
              // checkboxSelection
              disableSelectionOnClick
              disableRowSelectionOnClick
            />
          </div>
        )}
      </div>

      {show && (
        <FeaturesModal
          handleClose={handleClose}
          handleModalClose={handleModalClose}
          handleChangeOrgName={handleChangeOrgName}
          orgId={orgId}
          orgName={orgName}
          formError={formError}
          orgIcon={orgIcon}
          handleOrgIconChange={handleOrgIconChange}
          domain={domain}
          setDomain={setDomain}
          setFormError={setFormError}
          editOrgName={editOrgName}
          editLogo={editLogo}
          editDomainName={editDomainName}

          userLimit={userLimit} 
          setUserLimit={setUserLimit}

          aiUserLimit={aiUserLimit} 
          setAiUserLimit={setAiUserLimit}

          editAiUserLimit={editAiUserLimit}
          editUserLimit={editUserLimit}

          handleLandingPageImageChange={handleLandingPageImageChange}
          uploadLandingPageImage={uploadLandingPageImage}
          landingPageImage={landingPageImage}
        />
      )}

      <div className="my-4 relative">
        {activeTab === "adminInformation" && (
          <div style={{ height: "auto", width: "100%" }}>
            <StyledDataGrid
              rows={rowsTwo}
              columns={columnsTwo}
              rowHeight={45}
              columnHeaderHeight={50}
              autoHeight
              pageSizeOptions={[10, 25, 50]}
              disableRowSelectionOnClick
              // checkboxSelection
              // disableSelectionOnClick
            />
          </div>
        )}
      </div>
    </>
  );
};

export default OrgEdit;
