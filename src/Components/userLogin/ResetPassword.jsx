import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiOutlineEye, HiOutlineEyeOff } from "react-icons/hi";
import { MdOutlineErrorOutline } from "react-icons/md";
import axios from "axios";
import { useCookies } from "react-cookie";
import { baseURL } from "../../constants";
import Bg from "../../assets/Diacto-Logo.jpg";
import Robot from "../../assets/robot.png";
import blur from "../../assets/blur.jpg";
import blur2 from "../../assets/blur2.jpg";
import {
    TbEye,
    TbEyeOff,
    TbInfoCircle,
} from '../../icons/Icons.jsx';


const ResetPassword = () => {
    const navigate = useNavigate();

    // UI/Layout (match Login.jsx)
    const [landingImg, setLandingImg] = useState(null);
    const [loadingImg, setLoadingImg] = useState(true);

    // Flow: verify email -> enter OTP & new password
    const [stage, setStage] = useState("verify"); // 'verify' | 'reset' | 'done'
    const [formError, setFormError] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isResending, setIsResending] = useState(false);

    // Verify form
    const [email, setEmail] = useState("");

    // Reset form
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Resend OTP cooldown
    const [counter, setCounter] = useState(60);
    const [canResend, setCanResend] = useState(false);

    // Success redirect
    const [resetSuccess, setResetSuccess] = useState(false);
    const [redirectCountdown, setRedirectCountdown] = useState(5);

    // auth cleanup
    const [, , removeCookie] = useCookies(["auth"]);

    // timers
    const intervalRef = useRef(null);

    // Fetch tenant landing image (same as login)
    useEffect(() => {
        (async () => {
            try {
                const domain = window.location.hostname;
                const { data } = await axios.post(`${baseURL}/retrieveLandingPageImage`, { domain });
                if (data?.dataUrl) setLandingImg(data.dataUrl);
            } catch (e) {
                console.error("Error fetching landing image:", e);
            } finally {
                setLoadingImg(false);
            }
        })();
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

    // Stage-based counters
    useEffect(() => {
        if (stage !== "reset") return;
        if (counter === 0) {
            setCanResend(true);
            return;
        }
        setCanResend(false);
        const id = setTimeout(() => setCounter((c) => c - 1), 1000);
        return () => clearTimeout(id);
    }, [counter, stage]);

    const validateEmail = (value) => /^\S+@\S+\.\S+$/.test(value.trim());

    // Submit: Verify email -> send OTP
    const onVerify = async (e) => {
        e.preventDefault();
        const err = {};
        if (!email.trim()) err.email = "Please enter your email";
        else if (!validateEmail(email)) err.email = "Enter a valid email";
        if (Object.keys(err).length) return setFormError(err);

        setIsSubmitting(true);
        setFormError({});
        try {
            const domain = window.location.hostname;
            const { data } = await axios.post(`${baseURL}/generate-otp`, { domain, email: email.trim() });
            if (data === "OTP Sent") {
                setStage("reset");
                setCounter(60);
                setCanResend(false);
            } else if (data === "User not found") {
                setFormError({ email: data });
            } else {
                setFormError({ email: "Something went wrong. Please try again." });
            }
        } catch (errResp) {
            setFormError({ email: "Unable to send OTP. Please try again." });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Submit: OTP + new password
    const onReset = async (e) => {
        e.preventDefault();
        const err = {};
        if (!otp) err.otp = "Please enter a valid OTP";
        if (!newPassword) err.newPassword = "Password cannot be empty";
        if (!confirmPassword) err.confirmPassword = "Password cannot be empty";
        if (newPassword && newPassword.length < 8)
            err.newPassword = "Password must be at least 8 characters";
        if (newPassword && confirmPassword && newPassword !== confirmPassword)
            err.confirmPassword = "Passwords do not match";
        if (Object.keys(err).length) return setFormError(err);

        setIsSubmitting(true);
        setFormError({});
        try {
            const domain = window.location.hostname;
            const { data } = await axios.post(`${baseURL}/verify-otp`, {
                domain,
                email: email.trim(),
                otp,
                password: newPassword,
            });

            if (data?.message === "Password reset successfully") {
                // clear auth
                removeCookie("auth");
                localStorage.removeItem("auth");
                setResetSuccess(true);
                setStage("done");

                // start redirect countdown
                let countDown = 5;
                setRedirectCountdown(countDown);
                intervalRef.current = setInterval(() => {
                    countDown -= 1;
                    setRedirectCountdown(countDown);
                    if (countDown <= 0) {
                        clearInterval(intervalRef.current);
                        intervalRef.current = null;
                        navigate("/");
                    }
                }, 1000);
            } else {
                setFormError({ otp: data?.message || "Invalid or expired OTP" });
            }
        } catch (error) {
            const msg = error?.response?.data?.message || "Unable to reset password. Try again.";
            setFormError({ otp: msg });
        } finally {
            setIsSubmitting(false);
        }
    };

    const onResend = async () => {
        if (!canResend || isResending) return;
        setIsResending(true);
        try {
            await axios.post(`${baseURL}/generate-otp`, {
                domain: window.location.hostname,
                email: email.trim(),
            });
            // Regardless of response text, restart timer
            setCounter(60);
            setCanResend(false);
        } catch {
            // soft fail; let them try again when timer allows
        } finally {
            setIsResending(false);
        }
    };

    return (
        <main role="main" className="min-h-screen flex items-center justify-center bg-white px-4" style={{ backgroundImage: `url(${blur2})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
            <div
                className="w-full max-w-[600px] rounded-2xl bg-gray-600 bg-clip-padding backdrop-filter backdrop-blur
                 bg-opacity-10 backdrop-saturate-100 backdrop-contrast-100 overflow-hidden px-8 md:px-10 py-12 md:py-14"
            >
                <header className="text-center mb-8">
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">Reset Password</h1>
                    <p className="text-sm text-gray-700">
                        {stage === "verify"
                            ? "Enter your email to receive a one-time code."
                            : stage === "reset"
                                ? "Enter the OTP and set a new password."
                                : "Password updated successfully."}
                    </p>
                </header>

                {/* Success state */}
                {resetSuccess && stage === "done" ? (
                    <>
                        <div className="flex flex-col items-center justify-center text-center">
                            <div className="w-24 h-24 mb-4 rounded-full bg-green-100 flex items-center justify-center animate-bounce motion-reduce:animate-none">
                                <svg className="w-16 h-16 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-green-600 mb-2">Password Updated</h2>
                            <p className="text-gray-600">Redirecting in {redirectCountdown} seconds…</p>
                        </div>
                        <div className="mt-6 text-center">
                            <Link to="/" className="text-sm text-blue-600 hover:underline">
                                Back to Login
                            </Link>
                        </div>
                    </>
                ) : (
                    <>
                        {/* VERIFY EMAIL */}
                        {stage === "verify" && (
                            <form onSubmit={onVerify} noValidate className="mx-auto max-w-md">
                                <div className="mb-5">
                                    <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-700">
                                        Email <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        inputMode="email"
                                        autoComplete="username"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@company.com"
                                        aria-invalid={!!formError.email}
                                        aria-describedby={formError.email ? "email-error" : undefined}
                                        className="block w-full px-4 py-3 text-sm bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-200"
                                    />
                                    {formError.email && (
                                        <div id="email-error" role="alert" className="flex items-center mt-1 text-red-600 text-xs">
                                            <TbInfoCircle className="mr-1" size={16} />
                                            <span>{formError.email}</span>
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-3 px-4 text-base font-medium text-white bg-blue-500 rounded-md hover:bg-blue-600 transition-all shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? "Sending OTP..." : "Verify"}
                                </button>

                                <div className="mt-4 text-center">
                                    <Link to="/" className="text-sm text-blue-600 hover:underline">
                                        Back to Login
                                    </Link>
                                </div>
                            </form>
                        )}

                        {/* ENTER OTP + NEW PASSWORD */}
                        {stage === "reset" && (
                            <form onSubmit={onReset} noValidate className="mx-auto max-w-md">
                                <div className="mb-5">
                                    <label htmlFor="otp" className="block mb-2 text-sm font-medium text-gray-700">
                                        Enter OTP <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        id="otp"
                                        name="otp"
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={6}
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                                        placeholder="6-digit code"
                                        aria-invalid={!!formError.otp}
                                        aria-describedby={formError.otp ? "otp-error" : undefined}
                                        className="block w-full px-3 py-2 text-xs 2xl:px-4 2xl:py-3 2xl:text-sm bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                    />
                                    {formError.otp && (
                                        <div id="otp-error" role="alert" className="flex items-center mt-1 text-red-600 text-xs">
                                            <TbInfoCircle className="mr-1" size={16} />
                                            <span>{formError.otp}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="mb-4">
                                    <label htmlFor="newPassword" className="block mb-2 text-sm font-medium text-gray-700">
                                        New Password <span className="text-red-600">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="newPassword"
                                            name="newPassword"
                                            type={showPassword ? "text" : "password"}
                                            autoComplete="new-password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="At least 8 characters"
                                            aria-invalid={!!formError.newPassword}
                                            aria-describedby={formError.newPassword ? "newPassword-error" : undefined}
                                            className="block w-full px-3 pr-12 py-2 text-xs 2xl:px-4 2xl:py-3 2xl:text-sm bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((v) => !v)}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                            aria-pressed={showPassword}
                                            className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                        >
                                            {showPassword ? <TbEyeOff size={20} /> : <TbEye size={20} />}
                                        </button>
                                    </div>
                                    {formError.newPassword && (
                                        <div id="newPassword-error" role="alert" className="flex items-center mt-1 text-red-600 text-xs">
                                            <TbInfoCircle className="mr-1" size={16} />
                                            <span>{formError.newPassword}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="mb-4">
                                    <label htmlFor="confirmPassword" className="block mb-2 text-sm font-medium text-gray-700">
                                        Confirm Password <span className="text-red-600">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            type={showConfirmPassword ? "text" : "password"}
                                            autoComplete="new-password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="Re-enter new password"
                                            aria-invalid={!!formError.confirmPassword}
                                            aria-describedby={formError.confirmPassword ? "confirmPassword-error" : undefined}
                                            className="block w-full px-3 pr-12 py-2 text-xs 2xl:px-4 2xl:py-3 2xl:text-sm bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword((v) => !v)}
                                            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                            aria-pressed={showConfirmPassword}
                                            className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                        >
                                            {showConfirmPassword ? <TbEyeOff size={20} /> : <TbEye size={20} />}
                                        </button>
                                    </div>
                                    {formError.confirmPassword && (
                                        <div id="confirmPassword-error" role="alert" className="flex items-center mt-1 text-red-600 text-xs">
                                            <TbInfoCircle className="mr-1" size={16} />
                                            <span>{formError.confirmPassword}</span>
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-3 px-4 text-base font-medium text-white bg-blue-500 rounded-md hover:bg-blue-600 transition-all shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? "Resetting…" : "Reset Password"}
                                </button>

                                <div className="mt-6 flex items-center justify-center gap-3 text-sm">
                                    <div className="flex 2xl:flex-col 2xl:gap-4 items-center justify-center w-full">
                                        {!canResend && <span className="text-gray-500 tabular-nums">{counter}s</span>}
                                        <button
                                            type="button"
                                            onClick={onResend}
                                            disabled={!canResend || isResending}
                                            className={`${canResend ? "text-blue-600 hover:underline" : "text-gray-400 cursor-not-allowed"} disabled:opacity-60 ml-2`}
                                        >
                                            {isResending ? "Resending…" : "Resend OTP"}
                                        </button>
                                        <Link
                                            to="/"
                                            className="text-sm text-blue-600 hover:underline ml-2"
                                            style={{ display: "inline-block", verticalAlign: "middle" }}
                                        >
                                            Back to Login
                                        </Link>
                                    </div>
                                </div>
                            </form>
                        )}
                    </>
                )}
            </div>
        </main>
    );

};

export default ResetPassword;
