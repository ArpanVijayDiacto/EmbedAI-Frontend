import { React, useEffect, useState } from 'react';
import { HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';
import { MdOutlineErrorOutline } from "react-icons/md";
import { Link, useNavigate } from 'react-router-dom';
import { baseURL } from '../../constants';
import axios from 'axios';
import { useCookies } from 'react-cookie';
import jwt_decode from "jwt-decode";
import Bg from '../../assets/Diacto-Logo.jpg'
// testing 
const Login = () => {
    const [showError, setShowError] = useState(false);
    const [directToLanding, setDirectToLanding] = useState(false);
    let navigate = useNavigate();
    const [cookies, setCookie] = useCookies(["auth"]);

    const [userName, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [formError, setFormError] = useState({});
    const [passwordVisible, setPasswordVisible] = useState(false);

    // 👇 new state for landing page image
    const [landingImg, setLandingImg] = useState(null);
    const [loadingImg, setLoadingImg] = useState(true);

    const togglePasswordVisibility = () => {
        setPasswordVisible(!passwordVisible);
    };

    const handleChangeUsername = (event) => {
        setUsername(event.target.value);
    };

    const handleChangePassword = (event) => {
        setPassword(event.target.value);
    };

    const handleLogin = () => {
        const auth = localStorage.getItem("auth");

        if (auth) {
            const decoded = jwt_decode(auth);
            if (decoded) {
                const redirectTimeout = 200;
                if (decoded.role === 0) {
                    setTimeout(() => navigate("/dashboard/orgs"), redirectTimeout);
                } else if (decoded.role === 1) {
                    setTimeout(() => navigate("/dashboard/settings/configure"), redirectTimeout);
                } else if (decoded.role === 2) {
                    setTimeout(() => navigate("/dashboard/user-assets"), redirectTimeout);
                }
            }
        }
    };

    // 👉 fetch landing page image on mount
    useEffect(() => {
        handleLogin();

        const fetchLandingImage = async () => {
            try {
                const domain = window.location.hostname;
                const response = await axios.post(`${baseURL}/retrieveLandingPageImage`, {
                    domain 
                });

                if (response.data?.dataUrl) {
                    setLandingImg(response.data.dataUrl);
                }
            } catch (err) {
                console.error("Error fetching landing image:", err);
            } finally {
                setLoadingImg(false);
            }
        };

        fetchLandingImage();
    }, []);

    const logIn = (event) => {
        event.preventDefault();
        const err = {};

        if (!userName) {
            err.userName = "Username is mandatory";
        }
        if (!password) {
            err.password = "Password is mandatory";
        }

        if (Object.keys(err).length > 0) {
            setFormError(err);
            return;
        }

        let finalDomain = window.location.hostname;

        axios
            .post(`${baseURL}/login`, {
                domain: finalDomain,
                workEmail: userName,
                password: password,
            })
            .then(function (response) {
                if (
                    response.data === "User not found" ||
                    response.data === "Password not set yet" ||
                    response.data === "Invalid Credentials"
                ) {
                    const err = {};
                    err.userNotFound = response.data;
                    setFormError(err);
                    setShowError(true);
                    setDirectToLanding(false);
                } else {
                    setFormError({});
                    setShowError(false);
                    setDirectToLanding(true);
                    setCookie("auth", response.data, { path: "/" });
                    const decoded = jwt_decode(response.data);

                    localStorage.setItem("auth", response.data);
                    axios.post(`${baseURL}/logEvent`, {
                        eventType: "Login",
                        dashboardId: null,
                        userId: decoded.adminId,
                    });

                    const redirectTimeout = 500;
                    if (decoded.role === 0) {
                        setTimeout(() => navigate("/dashboard/orgs"), redirectTimeout);
                    } else if (decoded.role === 1) {
                        setTimeout(() => navigate("/dashboard/settings/configure"), redirectTimeout);
                    } else if (decoded.role === 2) {
                        setTimeout(() => navigate("/dashboard/user-assets"), redirectTimeout);
                    }
                }
            })
            .catch(function (error) {
                if (
                    error.response?.data === "User not found" ||
                    error.response?.data === "Password not set yet" ||
                    error.response?.data === "Invalid Credentials"
                ) {
                    const err = {};
                    err.userNotFound = error.response.data;
                    setFormError(err);
                    setShowError(true);
                    setDirectToLanding(false);
                }
            });
    };

    return (
        <div className="flex justify-center h-screen bg-gray-50">
            <div className="w-1/2 h-full bg-cover lg:block bg-white flex items-center justify-center">
                {loadingImg ? (
                    // 🔹 skeleton loader
                    <div className="animate-pulse bg-gray-200 w-6/12 h-3/4 rounded-md"></div>
                ) : (
                    <img
                        className="object-contain w-6/12 2xl:w-6/12 h-full mx-auto"
                        src={landingImg || Bg } // fallback if no image
                        alt="Landing"
                    />
                )}
            </div>

            <div className="w-2/3 flex items-center max-w-lg mx-auto lg:w-2/3 h-max my-auto p-12" style={{ width: '64rem' }}>
                <div className="flex-1">
                    <div className="text-left mt-4">
                        <h2 className="text-3xl font-bold text-gray-700">Log In</h2>
                        <p className="mt-2 text-gray-500">Enter your email and password to log in!</p>
                    </div>
                    {formError.userNotFound && (
                        <div className="flex justify-center mt-4">
                            <div className="w-3/5 px-3 py-2 text-red-600 bg-red-100 border border-red-200 rounded-sm">
                                <div className="flex items-center justify-center">
                                    <MdOutlineErrorOutline className="mr-1" />
                                    <span className="text-sm">{formError.userNotFound}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="mt-6">
                        <form onSubmit={logIn}>
                            <div className="mt-4">
                                <label htmlFor="email" className="block mb-2 text-sm text-gray-600">
                                    Email <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    id="email"
                                    value={userName}
                                    onChange={handleChangeUsername}
                                    placeholder="Enter email"
                                    className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md focus:border-blue-400 focus:ring-blue-400"
                                />
                                {formError.userName && (
                                    <div className="flex items-center mt-1 text-red-500">
                                        <MdOutlineErrorOutline className="mr-1" />
                                        <span className="text-sm">{formError.userName}</span>
                                    </div>
                                )}
                            </div>

                            <div className="mt-4">
                                <div className="flex justify-between">
                                    <label htmlFor="password" className="block text-sm text-gray-600">
                                        Password <span className="text-red-600">*</span>
                                    </label>
                                </div>

                                <div className="relative">
                                    <input
                                        type={passwordVisible ? 'text' : 'password'}
                                        name="password"
                                        id="password"
                                        value={password}
                                        onChange={handleChangePassword}
                                        placeholder="Enter password"
                                        className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md focus:border-blue-400 focus:ring-blue-400"
                                    />
                                    <button
                                        type="button"
                                        onClick={togglePasswordVisibility}
                                        className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-600"
                                    >
                                        {passwordVisible ? <HiOutlineEyeOff /> : <HiOutlineEye />}
                                    </button>
                                </div>
                                {formError.password && (
                                    <div className="flex items-center mt-1 text-red-500">
                                        <MdOutlineErrorOutline className="mr-1" />
                                        <span className="text-sm">{formError.password}</span>
                                    </div>
                                )}

                                <div className="flex justify-end mt-2">
                                    <Link to="/reset-password" className="text-sm text-gray-400 hover:text-red-500">
                                        Forgot password?
                                    </Link>
                                </div>
                            </div>

                            <div className="mt-4">
                                <button
                                    type="submit"
                                    className="w-full px-4 py-3 text-white bg-blue-500 rounded-md hover:bg-blue-400 focus:ring focus:ring-blue-300"
                                >
                                    Log in
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;


// /////////////////////////////////////////////////////
/////////// Upgraded UI Version Below ///////////////////////
/////////////////////////////////////////////////////


// import React, { useEffect, useState } from 'react';
// import { HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';
// import { MdOutlineErrorOutline } from "react-icons/md";
// import { Link, useNavigate } from 'react-router-dom';
// import { baseURL } from '../../constants';
// import axios from 'axios';
// import { useCookies } from 'react-cookie';
// import jwt_decode from "jwt-decode";
// import Bg from '../../assets/Diacto-Logo.jpg';

// const Login = () => {
//     const [showError, setShowError] = useState(false);
//     const [directToLanding, setDirectToLanding] = useState(false);
//     let navigate = useNavigate();
//     const [cookies, setCookie] = useCookies(["auth"]);

//     const [userName, setUsername] = useState("");
//     const [password, setPassword] = useState("");
//     const [formError, setFormError] = useState({});
//     const [passwordVisible, setPasswordVisible] = useState(false);

//     const [landingImg, setLandingImg] = useState(null);
//     const [loadingImg, setLoadingImg] = useState(true);

//     const togglePasswordVisibility = () => {
//         setPasswordVisible(!passwordVisible);
//     };

//     const handleChangeUsername = (event) => {
//         setUsername(event.target.value);
//     };

//     const handleChangePassword = (event) => {
//         setPassword(event.target.value);
//     };

//     const handleLogin = () => {
//         const auth = localStorage.getItem("auth");

//         if (auth) {
//             const decoded = jwt_decode(auth);
//             if (decoded) {
//                 const redirectTimeout = 200;
//                 if (decoded.role === 0) {
//                     setTimeout(() => navigate("/dashboard/orgs"), redirectTimeout);
//                 } else if (decoded.role === 1) {
//                     setTimeout(() => navigate("/dashboard/settings/configure"), redirectTimeout);
//                 } else if (decoded.role === 2) {
//                     setTimeout(() => navigate("/dashboard/user-assets"), redirectTimeout);
//                 }
//             }
//         }
//     };

//     useEffect(() => {
//         handleLogin();

//         const fetchLandingImage = async () => {
//             try {
//                 const domain = window.location.hostname;
//                 const response = await axios.post(`${baseURL}/retrieveLandingPageImage`, {
//                     domain
//                 });

//                 if (response.data?.dataUrl) {
//                     setLandingImg(response.data.dataUrl);
//                 }
//             } catch (err) {
//                 console.error("Error fetching landing image:", err);
//             } finally {
//                 setLoadingImg(false);
//             }
//         };

//         fetchLandingImage();
//     }, []);

//     const logIn = (event) => {
//         event.preventDefault();
//         const err = {};

//         if (!userName) {
//             err.userName = "Username is mandatory";
//         }
//         if (!password) {
//             err.password = "Password is mandatory";
//         }

//         if (Object.keys(err).length > 0) {
//             setFormError(err);
//             return;
//         }

//         let finalDomain = window.location.hostname;

//         axios
//             .post(`${baseURL}/login`, {
//                 domain: finalDomain,
//                 workEmail: userName,
//                 password: password,
//             })
//             .then(function (response) {
//                 if (
//                     response.data === "User not found" ||
//                     response.data === "Password not set yet" ||
//                     response.data === "Invalid Credentials"
//                 ) {
//                     const err = {};
//                     err.userNotFound = response.data;
//                     setFormError(err);
//                     setShowError(true);
//                     setDirectToLanding(false);
//                 } else {
//                     setFormError({});
//                     setShowError(false);
//                     setDirectToLanding(true);
//                     setCookie("auth", response.data, { path: "/" });
//                     const decoded = jwt_decode(response.data);

//                     localStorage.setItem("auth", response.data);
//                     axios.post(`${baseURL}/logEvent`, {
//                         eventType: "Login",
//                         dashboardId: null,
//                         userId: decoded.adminId,
//                     });

//                     const redirectTimeout = 500;
//                     if (decoded.role === 0) {
//                         setTimeout(() => navigate("/dashboard/orgs"), redirectTimeout);
//                     } else if (decoded.role === 1) {
//                         setTimeout(() => navigate("/dashboard/settings/configure"), redirectTimeout);
//                     } else if (decoded.role === 2) {
//                         setTimeout(() => navigate("/dashboard/user-assets"), redirectTimeout);
//                     }
//                 }
//             })
//             .catch(function (error) {
//                 if (
//                     error.response?.data === "User not found" ||
//                     error.response?.data === "Password not set yet" ||
//                     error.response?.data === "Invalid Credentials"
//                 ) {
//                     const err = {};
//                     err.userNotFound = error.response.data;
//                     setFormError(err);
//                     setShowError(true);
//                     setDirectToLanding(false);
//                 }
//             });
//     };

//     return (
//         <div
//             style={{ 
//                 minHeight: '100vh',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 padding: '24px',
//                 background: 'linear-gradient(135deg, #d4d8e1 0%, #e8eaf0 50%, #dfe3ea 100%)',
//             }}
//         >
//             {/* Glass Container with TWO COLUMNS */}
//            <div 
//                 style={{ 
//                     display: 'flex',
//                     width: '100%',
//                     maxWidth: '1200px',
//                     minHeight: '600px',
//                     background: 'rgba(255, 255, 255, 0.25)',
//                     backdropFilter: 'blur(20px) saturate(180%)',
//                     WebkitBackdropFilter: 'blur(20px) saturate(180%)',
//                     borderRadius: '24px',
//                     border: '1px solid rgba(255, 255, 255, 0.3)',
//                     boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15), inset 0 1px 1px 0 rgba(255, 255, 255, 0.6)',
//                     overflow: 'hidden'
//                 }}
//             >
//                 {/* LEFT COLUMN - Logo & Welcome */}
//                 <div 
//                     style={{ 
//                         width: '50%',
//                         display: 'flex',
//                         flexDirection: 'column',
//                         alignItems: 'center',
//                         justifyContent: 'center',
//                         padding: '48px',
//                         borderRight: '1px solid rgba(255, 255, 255, 0.15)'
//                     }}
//                 >
//                     {loadingImg ? (
//                         <div 
//                             style={{ 
//                                 width: '200px',
//                                 height: '200px',
//                                 backgroundColor: 'rgba(255, 255, 255, 0.3)',
//                                 borderRadius: '8px',
//                                 marginBottom: '32px',
//                                 animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
//                             }}
//                         ></div>
//                     ) : (
//                         <img
//                             src={landingImg || Bg}
//                             alt="Logo"
//                             style={{
//                                 width: '200px',
//                                 height: '200px',
//                                 objectFit: 'contain',
//                                 marginBottom: '32px'
//                             }}
//                         />
//                     )}
                    
//                 </div>

//                 {/* RIGHT COLUMN - Login Form */}
//                 <div 
//                     style={{ 
//                         width: '50%',
//                         padding: '48px',
//                         display: 'flex',
//                         flexDirection: 'column',
//                         justifyContent: 'center'
//                     }}
//                 >
//                     <div style={{ marginBottom: '24px' }}>
//                         <h2 
//                             style={{ 
//                                 fontSize: '32px',
//                                 fontWeight: '700',
//                                 color: '#3a3f4f',
//                                 marginBottom: '8px'
//                             }}
//                         >
//                             Log In
//                         </h2>
//                         <p 
//                             style={{ 
//                                 fontSize: '14px',
//                                 color: '#6a6f7f'
//                             }}
//                         >
//                             Enter your email and password to log in!
//                         </p>
//                     </div>

//                     {formError.userNotFound && (
//                         <div 
//                             style={{
//                                 width: '100%',
//                                 padding: '12px',
//                                 marginBottom: '16px',
//                                 fontSize: '14px',
//                                 backgroundColor: 'rgba(254, 226, 226, 0.7)',
//                                 border: '1px solid rgba(252, 165, 165, 0.4)',
//                                 color: '#991b1b',
//                                 borderRadius: '8px',
//                                 display: 'flex',
//                                 alignItems: 'center',
//                                 justifyContent: 'center'
//                             }}
//                         >
//                             <MdOutlineErrorOutline style={{ marginRight: '8px' }} size={18} />
//                             <span>{formError.userNotFound}</span>
//                         </div>
//                     )}

//                     <form onSubmit={logIn}>
//                         <div style={{ marginBottom: '20px' }}>
//                             <label 
//                                 htmlFor="email"
//                                 style={{ 
//                                     display: 'block',
//                                     marginBottom: '8px',
//                                     fontSize: '14px',
//                                     fontWeight: '500',
//                                     color: '#4a4f5f'
//                                 }}
//                             >
//                                 Email <span style={{ color: '#dc2626' }}>*</span>
//                             </label>
//                             <input
//                                 type="email"
//                                 name="email"
//                                 id="email"
//                                 value={userName}
//                                 onChange={handleChangeUsername}
//                                 placeholder="Enter email"
//                                 style={{
//                                     display: 'block',
//                                     width: '100%',
//                                     padding: '12px 16px',
//                                     fontSize: '14px',
//                                     backgroundColor: 'rgba(255, 255, 255, 0.6)',
//                                     border: '1px solid rgba(255, 255, 255, 0.3)',
//                                     borderRadius: '8px',
//                                     color: '#2a2f3f',
//                                     outline: 'none',
//                                     transition: 'all 0.2s'
//                                 }}
//                                 onFocus={(e) => {
//                                     e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
//                                     e.target.style.borderColor = 'rgba(91, 158, 255, 0.5)';
//                                     e.target.style.boxShadow = '0 0 0 3px rgba(91, 158, 255, 0.15)';
//                                 }}
//                                 onBlur={(e) => {
//                                     e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.6)';
//                                     e.target.style.borderColor = 'rgba(255, 255, 255, 0.3)';
//                                     e.target.style.boxShadow = 'none';
//                                 }}
//                             />
//                             {formError.userName && (
//                                 <div style={{ display: 'flex', alignItems: 'center', marginTop: '8px', color: '#dc2626' }}>
//                                     <MdOutlineErrorOutline style={{ marginRight: '4px' }} size={16} />
//                                     <span style={{ fontSize: '12px' }}>{formError.userName}</span>
//                                 </div>
//                             )}
//                         </div>

//                         <div style={{ marginBottom: '16px' }}>
//                             <label 
//                                 htmlFor="password"
//                                 style={{ 
//                                     display: 'block',
//                                     marginBottom: '8px',
//                                     fontSize: '14px',
//                                     fontWeight: '500',
//                                     color: '#4a4f5f'
//                                 }}
//                             >
//                                 Password <span style={{ color: '#dc2626' }}>*</span>
//                             </label>
//                             <div style={{ position: 'relative' }}>
//                                 <input
//                                     type={passwordVisible ? 'text' : 'password'}
//                                     name="password"
//                                     id="password"
//                                     value={password}
//                                     onChange={handleChangePassword}
//                                     placeholder="Enter password"
//                                     style={{
//                                         display: 'block',
//                                         width: '100%',
//                                         padding: '12px 48px 12px 16px',
//                                         fontSize: '14px',
//                                         backgroundColor: 'rgba(255, 255, 255, 0.6)',
//                                         border: '1px solid rgba(255, 255, 255, 0.3)',
//                                         borderRadius: '8px',
//                                         color: '#2a2f3f',
//                                         outline: 'none',
//                                         transition: 'all 0.2s'
//                                     }}
//                                     onFocus={(e) => {
//                                         e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
//                                         e.target.style.borderColor = 'rgba(91, 158, 255, 0.5)';
//                                         e.target.style.boxShadow = '0 0 0 3px rgba(91, 158, 255, 0.15)';
//                                     }}
//                                     onBlur={(e) => {
//                                         e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.6)';
//                                         e.target.style.borderColor = 'rgba(255, 255, 255, 0.3)';
//                                         e.target.style.boxShadow = 'none';
//                                     }}
//                                 />
//                                 <button
//                                     type="button"
//                                     onClick={togglePasswordVisibility}
//                                     style={{
//                                         position: 'absolute',
//                                         top: '50%',
//                                         right: '16px',
//                                         transform: 'translateY(-50%)',
//                                         background: 'none',
//                                         border: 'none',
//                                         cursor: 'pointer',
//                                         color: '#6b7280',
//                                         padding: 0
//                                     }}
//                                 >
//                                     {passwordVisible ? <HiOutlineEyeOff size={20} /> : <HiOutlineEye size={20} />}
//                                 </button>
//                             </div>
//                             {formError.password && (
//                                 <div style={{ display: 'flex', alignItems: 'center', marginTop: '8px', color: '#dc2626' }}>
//                                     <MdOutlineErrorOutline style={{ marginRight: '4px' }} size={16} />
//                                     <span style={{ fontSize: '12px' }}>{formError.password}</span>
//                                 </div>
//                             )}
//                         </div>

//                         <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
//                             <Link 
//                                 to="/reset-password"
//                                 style={{ 
//                                     fontSize: '14px',
//                                     color: '#6a6f7f',
//                                     textDecoration: 'none',
//                                     transition: 'color 0.2s'
//                                 }}
//                                 onMouseEnter={(e) => e.target.style.color = '#5b9eff'}
//                                 onMouseLeave={(e) => e.target.style.color = '#6a6f7f'}
//                             >
//                                 Forgot password?
//                             </Link>
//                         </div>

//                         <div style={{ marginBottom: '20px' }}>
//                             <button
//                                 type="submit"
//                                 style={{
//                                     width: '100%',
//                                     padding: '12px 16px',
//                                     fontSize: '16px',
//                                     fontWeight: '500',
//                                     color: '#ffffff',
//                                     backgroundColor: '#5b9eff',
//                                     border: 'none',
//                                     borderRadius: '8px',
//                                     cursor: 'pointer',
//                                     boxShadow: '0 4px 15px 0 rgba(91, 158, 255, 0.35)',
//                                     transition: 'all 0.2s'
//                                 }}
//                                 onMouseEnter={(e) => {
//                                     e.target.style.backgroundColor = '#4a8eef';
//                                     e.target.style.transform = 'translateY(-1px)';
//                                     e.target.style.boxShadow = '0 6px 20px 0 rgba(91, 158, 255, 0.45)';
//                                 }}
//                                 onMouseLeave={(e) => {
//                                     e.target.style.backgroundColor = '#5b9eff';
//                                     e.target.style.transform = 'translateY(0)';
//                                     e.target.style.boxShadow = '0 4px 15px 0 rgba(91, 158, 255, 0.35)';
//                                 }}
//                             >
//                                 Log in
//                             </button>
//                         </div>

//                         <p 
//                             style={{ 
//                                 fontSize: '14px',
//                                 textAlign: 'center',
//                                 color: '#5a5f6f'
//                             }}
//                         >
//                             Don't have an account?{' '}
//                             <Link 
//                                 to="/signup"
//                                 style={{ 
//                                     fontWeight: '500',
//                                     color: '#5b9eff',
//                                     textDecoration: 'none',
//                                     transition: 'text-decoration 0.2s'
//                                 }}
//                                 onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
//                                 onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
//                             >
//                                 Sign up
//                             </Link>
//                         </p>
//                     </form>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default Login;