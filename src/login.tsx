import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import theme from "./theme";
import CustomAlert from "./common-components/Alert/customAlert";
import "./login.css";
import {
  TextField,
  Button,
  InputAdornment,
  Typography,
  Checkbox,
  Link,
  IconButton,
} from "@mui/material";
import { ArrowBack, Visibility, VisibilityOff } from "@mui/icons-material";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [isOldPwsrd, setIsOldPwsrd] = useState(false);
  const [isNewPswrd, setIsNewPswrd] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(true);
  const [isPasswordValid, setIsPasswordValid] = useState(true);
  const [oldPswrdError, setOldPswrdError] = useState("");
  const [newPswrdError, setNewPswrdError] = useState("");
  const [agree, setAgree] = useState(false);
  const [agreeError, setAgreeError] = useState("");
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isEmailContainerVisible, setIsEmailContainerVisible] = useState(true);
  const [isPswrdContainerVisible, setIsPswrdContainerVisible] = useState(false);
  const [isForgetPassword, setIsForgetPassword] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(true);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [timer, setTimer] = useState(60);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");
  const [isForgetPasswordDisabled, setIsForgetPasswordDisabled] =
    useState(false);
  const navigate = useNavigate();

  // useEffect(() => {
  //   const fetchQrImage = async () => {
  //     try {
  //       setLoading(true);
  //       const response = await fetch("http://127.0.0.1:8000/generate-qr");
  //       if (!response.ok) {
  //         throw new Error("Failed to fetch QR image");
  //       }
  //       const blob = await response.blob();
  //       const qrImageUrl = URL.createObjectURL(blob);
  //       setQrImage(qrImageUrl);
  //     } catch (error) {
  //       setQrImage(null);
  //     }
  //     setLoading(false);
  //   };

  //   fetchQrImage();
  // }, []);

  useEffect(() => {
    const fetchQrImage = async () => {
      try {
        setLoading(true);
        const response = await axios.get("http://127.0.0.1:8000/generate-qr", {
          responseType: "blob",
        });
        const qrImageUrl = URL.createObjectURL(response.data);
        setQrImage(qrImageUrl);
      } catch (error) {
        console.error("Error fetching QR image:", error);
        setQrImage(null);
      }
      setLoading(false);
    };

    fetchQrImage();
  }, []);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleNewPasswordVisibility = () => {
    setShowNewPassword(!showNewPassword);
  };
  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmNewPassword(!showConfirmNewPassword);
  };

  // const validateEmail = async (email: string) => {
  //   const emailPattern =
  //     /^(?!.*\.\.)[a-zA-Z0-9!#$%&'*+/=?^_{|}~-]+([.][a-zA-Z0-9!#$%&'*+/=?^_{|}~-]+)*@[a-zA-Z0-9-]+(\.[a-zA-Z]{2,})+$/;

  //   if (emailPattern.test(email)) {
  //     try {
  //       const response = await fetch("http://127.0.0.1:8000/check-email", {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify({ email }),
  //       });

  //       const data = await response.json();

  //       switch (data.status.code) {
  //         case 1000:
  //           setIsEmailContainerVisible(false);
  //           setEmailError("");
  //           setIsPswrdContainerVisible(true);
  //           setIsOldPwsrd(true);
  //           break;
  //         case 1001:
  //           setEmailError("");
  //           setIsAlertVisible(true);
  //           setAlertSeverity("error");
  //           setAlertMessage(data.status.message);
  //           break;
  //         case 1002:
  //           setEmailError("");
  //           setIsEmailContainerVisible(false);
  //           setIsPswrdContainerVisible(true);
  //           setIsNewPswrd(true);
  //           break;
  //         default:
  //           setEmailError("");
  //           setIsAlertVisible(true);
  //           setAlertSeverity("error");
  //           setAlertMessage("Unexpected error occurred.");
  //       }
  //     } catch (error) {
  //       setEmailError("");
  //       setIsAlertVisible(true);
  //       setAlertSeverity("error");
  //       setAlertMessage("Failed to validate email");
  //     }
  //   } else {
  //     setEmailError("Please enter a valid email");
  //   }
  // };

  const validateEmail = async (email: string) => {
    const emailPattern =
      /^(?!.*\.\.)[a-zA-Z0-9!#$%&'*+/=?^_{|}~-]+([.][a-zA-Z0-9!#$%&'*+/=?^_{|}~-]+)*@[a-zA-Z0-9-]+(\.[a-zA-Z]{2,})+$/;

    if (emailPattern.test(email)) {
      try {
        const response = await axios.post("http://127.0.0.1:8000/check-email", {
          email,
        });

        const data = response.data;

        switch (data.status.code) {
          case 1000:
            setIsEmailContainerVisible(false);
            setEmailError("");
            setIsPswrdContainerVisible(true);
            setIsOldPwsrd(true);
            break;
          case 1001:
            setEmailError("");
            setIsAlertVisible(true);
            setAlertSeverity("error");
            setAlertMessage(data.status.message);
            break;
          case 1002:
            setEmailError("");
            setIsEmailContainerVisible(false);
            setIsPswrdContainerVisible(true);
            setIsNewPswrd(true);
            break;
          default:
            setEmailError("");
            setIsAlertVisible(true);
            setAlertSeverity("error");
            setAlertMessage("Unexpected error occurred.");
        }
      } catch (error: any) {
        setEmailError("");
        setIsAlertVisible(true);
        setAlertSeverity("error");
        setAlertMessage("Failed to validate email");
      }
    } else {
      setEmailError("Please enter a valid email");
    }
  };

  const handleEmailChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      validateEmail(email);
    } else {
      setEmailError("Email is required");
    }
  };

  // const handleLogin = async (e: React.FormEvent) => {
  //   e.preventDefault();

  //   if (!password) {
  //     setOldPswrdError("Please enter the password.");
  //     return;
  //   }

  //   try {
  //     const response = await fetch("http://127.0.0.1:8000/login", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({
  //         email,
  //         password,
  //       }),
  //     });

  //     const data = await response.json();

  //     switch (data.status.code) {
  //       case 1000:
  //         setOldPswrdError("");
  //         setIsAlertVisible(true);
  //         setAlertSeverity("success");
  //         setAlertMessage("Login successful");

  //         const role = data.data.role;
  //         switch (role) {
  //           case "user":
  //             navigate("/trainer-dashboard");
  //             break;
  //           case "center manager":
  //             navigate("/trainer-dashboard");
  //             break;
  //           case "fom":
  //             navigate("/trainer-dashboard");
  //             break;
  //           case "admin":
  //             navigate("/trainer-dashboard");
  //             break;
  //           case "owner":
  //             navigate("/trainer-dashboard");
  //             break;
  //           case "finance manager":
  //             navigate("/trainer-dashboard");
  //             break;
  //           default:
  //             return;
  //         }
  //         break;
  //       case 1005:
  //         setOldPswrdError("");
  //         setIsAlertVisible(true);
  //         setAlertSeverity("error");
  //         setAlertMessage(data.status.message || "Password incorrect");
  //         break;
  //       default:
  //         setOldPswrdError("");
  //         setIsAlertVisible(true);
  //         setAlertSeverity("error");
  //         setAlertMessage(data.status.message || "Unexpected error occurred");
  //         break;
  //     }
  //   } catch (error) {
  //     setOldPswrdError("");
  //     setIsAlertVisible(true);
  //     setAlertSeverity("error");
  //     setAlertMessage("Login failed");
  //   }
  // };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!password) {
      setOldPswrdError("Please enter the password.");
      return;
    }

    try {
      const response = await axios.post("http://127.0.0.1:8000/login", {
        email,
        password,
      });

      const data = response.data;

      switch (data.status.code) {
        case 1000:
          setOldPswrdError("");
          setIsAlertVisible(true);
          setAlertSeverity("success");
          setAlertMessage("Login successful");

          Cookies.set("access_token", data.data.access_token, {
            secure: true,
            sameSite: "strict",
          });

          const role = data.data.role;
          switch (role) {
            case "finance manager":
            case "center manager":
            case "fom":
            case "admin":
            case "owner":
            case "user":
              navigate("/trainer-dashboard");
              break;
            default:
              return;
          }
          break;
        case 1005:
          setOldPswrdError("");
          setIsAlertVisible(true);
          setAlertSeverity("error");
          setAlertMessage(data.status.message || "Password incorrect");
          break;
        default:
          setOldPswrdError("");
          setIsAlertVisible(true);
          setAlertSeverity("error");
          setAlertMessage(data.status.message || "Unexpected error occurred");
          break;
      }
    } catch (error: any) {
      setOldPswrdError("");
      setIsAlertVisible(true);
      setAlertSeverity("error");
      setAlertMessage(error.response?.data?.message || "Login failed");
    }
  };

  // const createAndLogin = async (e: React.FormEvent) => {
  //   e.preventDefault();

  //   if (!email || !newPassword || !confirmNewPassword) {
  //     setNewPswrdError("Please fill out all fields.");
  //     return;
  //   }

  //   if (!agree) {
  //     setAgreeError("Please check the terms and conditions to login.");
  //     return;
  //   }

  //   if (!isPasswordValid) {
  //     setNewPswrdError(
  //       "The password should have at least one uppercase, lowercase, number, and special character or space."
  //     );
  //     return;
  //   }

  //   if (newPassword !== confirmNewPassword) {
  //     setPasswordMatch(false);
  //     return;
  //   }

  //   try {
  //     const response = await fetch("http://127.0.0.1:8000/create-password", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ email, password: newPassword }),
  //     });

  //     if (!response.ok) {
  //       throw new Error(`HTTP error! status: ${response.status}`);
  //     }

  //     const responseData = await response.json();

  //     if (responseData.status.code === 1000) {
  //       const { role, message } = responseData.data || {};
  //       setAgreeError("");
  //       setNewPswrdError("");
  //       setIsAlertVisible(true);
  //       setAlertSeverity("success");
  //       setAlertMessage(
  //         message || "Password created and logged in successfully."
  //       );

  //       switch (role) {
  //         case "user":
  //           navigate("/trainer-dashboard");
  //           break;
  //         case "center manager":
  //           navigate("/trainer-dashboard");
  //           break;
  //         case "fom":
  //           navigate("/trainer-dashboard");
  //           break;
  //         case "admin":
  //           navigate("/trainer-dashboard");
  //           break;
  //         case "owner":
  //           navigate("/trainer-dashboard");
  //           break;
  //         case "finance manager":
  //           navigate("/trainer-dashboard");
  //           break;
  //         default:
  //           return;
  //       }
  //     } else {
  //       setAgreeError("");
  //       setNewPswrdError("");
  //       setIsAlertVisible(true);
  //       setAlertSeverity("error");
  //       setAlertMessage("Unexpected error occurred.");
  //     }
  //   } catch (error) {
  //     setAgreeError("");
  //     setNewPswrdError("");
  //     setIsAlertVisible(true);
  //     setAlertSeverity("error");
  //     setAlertMessage("Something went wrong. Please try again later.");
  //   }
  // };

  const createAndLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !newPassword || !confirmNewPassword) {
      setNewPswrdError("Please fill out all fields.");
      return;
    }

    if (!agree) {
      setAgreeError("Please check the terms and conditions to login.");
      return;
    }

    if (!isPasswordValid) {
      setNewPswrdError(
        "The password should have at least one uppercase, lowercase, number, and special character or space."
      );
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordMatch(false);
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/create-password",
        {
          email,
          password: newPassword,
        }
      );

      const responseData = response.data;

      if (responseData.status.code === 1000) {
        const { role, message } = responseData.data || {};
        setAgreeError("");
        setNewPswrdError("");
        setIsAlertVisible(true);
        setAlertSeverity("success");
        setAlertMessage(
          message || "Password created and logged in successfully."
        );

        Cookies.set("access_token", responseData.data.access_token, {
          secure: true,
          sameSite: "strict",
        });

        switch (role) {
          case "finance manager":
          case "center manager":
          case "fom":
          case "admin":
          case "owner":
          case "user":
            navigate("/trainer-dashboard");
            break;
          default:
            return;
        }
      } else {
        setAgreeError("");
        setNewPswrdError("");
        setIsAlertVisible(true);
        setAlertSeverity("error");
        setAlertMessage("Unexpected error occurred.");
      }
    } catch (error: any) {
      setAgreeError("");
      setNewPswrdError("");
      setIsAlertVisible(true);
      setAlertSeverity("error");
      setAlertMessage(
        error.response?.data?.message ||
          "Something went wrong. Please try again later."
      );
    }
  };

  // const resetAndLogin = async (e: React.FormEvent) => {
  //   e.preventDefault();

  //   if (!email || !newPassword || !confirmNewPassword) {
  //     setNewPswrdError("Please fill out all fields.");
  //     return;
  //   }

  //   if (!isPasswordValid) {
  //     setNewPswrdError(
  //       "The password should have at least one uppercase, lowercase, number, and special character or space."
  //     );
  //     return;
  //   }

  //   if (newPassword !== confirmNewPassword) {
  //     setPasswordMatch(false);
  //     return;
  //   }

  //   try {
  //     const response = await fetch("http://127.0.0.1:8000/create-password", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ email, password: newPassword }),
  //     });

  //     if (!response.ok) {
  //       throw new Error(`HTTP error! status: ${response.status}`);
  //     }

  //     const responseData = await response.json();

  //     if (responseData.status.code === 1000) {
  //       const { role, message } = responseData.data || {};
  //       setNewPswrdError("");
  //       setIsAlertVisible(true);
  //       setAlertSeverity("success");
  //       setAlertMessage(
  //         message || "Password created and logged in successfully."
  //       );

  //       switch (role) {
  //         case "user":
  //           navigate("/trainer-dashboard");
  //           break;
  //         case "center manager":
  //           navigate("/trainer-dashboard");
  //           break;
  //         case "fom":
  //           navigate("/trainer-dashboard");
  //           break;
  //         case "admin":
  //           navigate("/trainer-dashboard");
  //           break;
  //         case "owner":
  //           navigate("/trainer-dashboard");
  //           break;
  //         case "finance manager":
  //           navigate("/trainer-dashboard");
  //           break;
  //         default:
  //           return;
  //       }
  //     } else {
  //       setNewPswrdError("");
  //       setIsAlertVisible(true);
  //       setAlertSeverity("error");
  //       setAlertMessage("Unexpected error occurred.");
  //     }
  //   } catch (error) {
  //     setNewPswrdError("");
  //     setIsAlertVisible(true);
  //     setAlertSeverity("error");
  //     setAlertMessage("Something went wrong. Please try again later.");
  //   }
  // };

  const resetAndLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !newPassword || !confirmNewPassword) {
      setNewPswrdError("Please fill out all fields.");
      return;
    }

    if (!isPasswordValid) {
      setNewPswrdError(
        "The password should have at least one uppercase, lowercase, number, and special character or space."
      );
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordMatch(false);
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/create-password",
        {
          email,
          password: newPassword,
        }
      );

      const responseData = response.data;

      if (responseData.status.code === 1000) {
        const { role, message } = responseData.data || {};
        setNewPswrdError("");
        setIsAlertVisible(true);
        setAlertSeverity("success");
        setAlertMessage(
          message || "Password created and logged in successfully."
        );

        Cookies.set("access_token", responseData.data.access_token, {
          secure: true,
          sameSite: "strict",
        });

        switch (role) {
          case "finance manager":
          case "center manager":
          case "fom":
          case "admin":
          case "owner":
          case "user":
            navigate("/trainer-dashboard");
            break;
          default:
            return;
        }
      } else {
        setNewPswrdError("");
        setIsAlertVisible(true);
        setAlertSeverity("error");
        setAlertMessage("Unexpected error occurred.");
      }
    } catch (error: any) {
      setNewPswrdError("");
      setIsAlertVisible(true);
      setAlertSeverity("error");
      setAlertMessage(
        error.response?.data?.message ||
          "Something went wrong. Please try again later."
      );
    }
  };

  const passwordStrength = (password: string) => {
    const isValidPassword =
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<> ])/.test(
        password
      );

    if (!isValidPassword) {
      setNewPswrdError(
        "The password should have at least one uppercase, lowercase, number, and special character or space."
      );
      setIsPasswordValid(false);
    } else {
      setIsPasswordValid(true);
      setNewPswrdError("");
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewPassword(value);
    passwordStrength(value);
  };

  const handleConfirmPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setConfirmNewPassword(value);

    setPasswordMatch(value === newPassword);
  };

  const maskEmail = (email: string): string => {
    const [localPart, domain] = email.split("@");
    if (localPart.length > 3) {
      return `${localPart.slice(0, 3)}...@${domain}`;
    }
    return `${localPart}@${domain}`;
  };

  const handleGenerateOtp = async (email: string): Promise<void> => {
    setOldPswrdError("");
    setIsForgetPasswordDisabled(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: {
        status: { code: number; message: string };
        data?: { message: string };
      } = await response.json();

      if (result.status.code === 1000) {
        setIsForgetPassword(true);
        setIsOldPwsrd(false);
        setIsForgetPasswordDisabled(false);
        setIsAlertVisible(true);
        setAlertSeverity("success");
        setAlertMessage(
          `OTP sent successfully. Please check the registered email: ${maskEmail(
            email
          )}.`
        );
      } else {
        setIsForgetPasswordDisabled(false);
        setIsAlertVisible(true);
        setAlertSeverity("error");
        setAlertMessage(result.status.message);
      }
    } catch (error) {
      setIsForgetPasswordDisabled(false);
      setIsAlertVisible(true);
      setAlertSeverity("error");
      setAlertMessage("Something went wrong. Please try again later.");
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secondsLeft = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(secondsLeft).padStart(
      2,
      "0"
    )} s`;
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    if (isButtonDisabled && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsButtonDisabled(false);
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [timer, isButtonDisabled]);

  const handleVerifyOtp = async (email: string, otp: string): Promise<void> => {
    if (!otp) {
      setOtpError("OTP required");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/validate-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, otp }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: {
        status: { code: number; message: string };
        data?: { message: string };
      } = await response.json();

      if (result.status.code === 1000) {
        setOtpError("");
        setIsAlertVisible(true);
        setAlertSeverity("success");
        setAlertMessage(
          "OTP validated successfully. You can now reset your password."
        );
        setIsFirstTime(false);
        setIsNewPswrd(true);
        setIsForgetPassword(false);
      } else {
        setOtpError("");
        setIsAlertVisible(true);
        setAlertSeverity("error");
        setAlertMessage(result.status.message);
      }
    } catch (error) {
      setOtpError("");
      setIsAlertVisible(true);
      setAlertSeverity("error");
      setAlertMessage("Something went wrong. Please try again later.");
    }
  };

  const handleBackButtonClick = () => {
    if (isOldPwsrd || (isNewPswrd && isFirstTime)) {
      setIsOldPwsrd(false);
      setIsNewPswrd(false);
      setOldPswrdError("");
      setNewPswrdError("");
      setPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setIsPswrdContainerVisible(false);
      setIsEmailContainerVisible(true);
    } else if (isForgetPassword) {
      setIsForgetPassword(false);
      setOtpError("");
      setOtp("");
      setOldPswrdError("");
      setPassword("");
      setIsOldPwsrd(true);
    } else if (isNewPswrd && !isFirstTime) {
      setNewPswrdError("");
      setPassword("");
      setOldPswrdError("");
      setNewPassword("");
      setConfirmNewPassword("");
      setIsNewPswrd(false);
      setIsOldPwsrd(true);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <div className="login-container">
        <CustomAlert
          message={alertMessage}
          severity={alertSeverity}
          isVisible={isAlertVisible}
          onClose={() => setIsAlertVisible(false)}
        />
        <div
          className="main-container"
          style={{ fontFamily: "Roboto, sans-serif", position: "relative" }}
        >
          <>
            {!isEmailContainerVisible && (
              <div style={{ position: "absolute", top: "1rem", left: "1rem" }}>
                <ArrowBack
                  onClick={handleBackButtonClick}
                  style={{
                    cursor: "pointer",
                    fontSize: "1.5rem",
                    color: "#000",
                  }}
                />
              </div>
            )}
          </>
          <Typography variant="h4" style={{ color: "#000" }}>
            Login
          </Typography>

          <>
            {isEmailContainerVisible && (
              <div className="container">
                <div className="left-container">
                  <form className="login-form">
                    <div className="field">
                      <TextField
                        type="email"
                        placeholder="Enter email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        label="Email Address"
                        variant="outlined"
                        fullWidth
                        required
                        error={!!emailError}
                        helperText={emailError}
                      />
                    </div>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={handleEmailChange}
                      fullWidth
                      style={{ marginTop: "1rem" }}
                    >
                      Next
                    </Button>
                  </form>
                </div>

                <div className="right-container">
                  {loading ? (
                    <Typography style={{ color: "black" }}>
                      Loading QR...
                    </Typography>
                  ) : qrImage ? (
                    <div style={{ textAlign: "center" }}>
                      <img
                        src={qrImage}
                        alt="QR Code for login"
                        className="qr-image"
                        style={{ width: "21.8rem", height: "21.8rem" }}
                      />
                      <Typography
                        style={{ marginTop: "0.625rem", color: "black" }}
                      >
                        Scan QR to login
                      </Typography>
                    </div>
                  ) : null}
                </div>
              </div>
            )}
          </>

          <>
            {isPswrdContainerVisible && (
              <div className="container2">
                <>
                  {isOldPwsrd && (
                    <form className="login-form">
                      <div className="field">
                        <TextField
                          type="email"
                          placeholder="example@gmail.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          label="Email Address"
                          variant="outlined"
                          fullWidth
                          disabled
                        />
                      </div>
                      <div className="field">
                        <TextField
                          type={showPassword ? "text" : "password"}
                          placeholder="Password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          label="Password"
                          variant="outlined"
                          fullWidth
                          error={Boolean(oldPswrdError)}
                          helperText={oldPswrdError}
                          slotProps={{
                            input: {
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    onClick={togglePasswordVisibility}
                                    edge="end"
                                  >
                                    {showPassword ? (
                                      <Visibility />
                                    ) : (
                                      <VisibilityOff />
                                    )}
                                  </IconButton>
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                      </div>

                      <div className="options">
                        <Typography
                          variant="body2"
                          color={isForgetPasswordDisabled ? "grey" : "primary"}
                          sx={{
                            cursor: isForgetPasswordDisabled
                              ? "not-allowed"
                              : "pointer",
                            "&:hover": {
                              textDecoration: isForgetPasswordDisabled
                                ? "none"
                                : "underline",
                            },
                          }}
                          onClick={() => {
                            if (!isForgetPasswordDisabled) {
                              handleGenerateOtp(email);
                            }
                          }}
                        >
                          Forget Password?
                        </Typography>
                      </div>

                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        fullWidth
                        onClick={handleLogin}
                        style={{ marginTop: "1rem" }}
                      >
                        Log In
                      </Button>
                    </form>
                  )}
                </>

                <>
                  {isForgetPassword && (
                    <form className="login-form">
                      <div className="field">
                        <TextField
                          type="text"
                          placeholder="Enter OTP"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          label="OTP"
                          variant="outlined"
                          fullWidth
                          error={Boolean(otpError)}
                          helperText={otpError}
                          slotProps={{
                            input: {
                              inputProps: {
                                maxLength: 6,
                              },
                            },
                          }}
                        />
                      </div>

                      <div className="options">
                        <Typography
                          variant="body2"
                          color={isButtonDisabled ? "grey" : "primary"}
                          style={{
                            cursor: isButtonDisabled ? "default" : "pointer",
                          }}
                          onClick={
                            !isButtonDisabled
                              ? () => handleGenerateOtp(email)
                              : undefined
                          }
                        >
                          {isButtonDisabled
                            ? `Resend OTP in ${formatTime(timer)}`
                            : "Resend OTP"}
                        </Typography>
                      </div>

                      <Button
                        type="button"
                        variant="contained"
                        color="primary"
                        fullWidth
                        onClick={() => handleVerifyOtp(email, otp)}
                        style={{ marginTop: "1rem" }}
                      >
                        Verify OTP
                      </Button>
                    </form>
                  )}
                </>

                <>
                  {isNewPswrd && (
                    <form className="login-form">
                      <div className="field">
                        <TextField
                          type="email"
                          placeholder="example@gmail.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          label="Email Address"
                          variant="outlined"
                          fullWidth
                          disabled
                        />
                      </div>
                      <div className="field">
                        <TextField
                          type={showNewPassword ? "text" : "password"}
                          placeholder="New Password"
                          value={newPassword}
                          onChange={handlePasswordChange}
                          label="New Password"
                          variant="outlined"
                          fullWidth
                          error={Boolean(newPswrdError)}
                          helperText={newPswrdError}
                          slotProps={{
                            input: {
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    onClick={toggleNewPasswordVisibility}
                                    edge="end"
                                  >
                                    {showNewPassword ? (
                                      <Visibility />
                                    ) : (
                                      <VisibilityOff />
                                    )}
                                  </IconButton>
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                      </div>

                      <div className="field">
                        <TextField
                          type={showConfirmNewPassword ? "text" : "password"}
                          placeholder="Confirm Password"
                          value={confirmNewPassword}
                          onChange={handleConfirmPasswordChange}
                          label="Confirm Password"
                          variant="outlined"
                          fullWidth
                          slotProps={{
                            input: {
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    onClick={toggleConfirmPasswordVisibility}
                                    edge="end"
                                  >
                                    {showConfirmNewPassword ? (
                                      <Visibility />
                                    ) : (
                                      <VisibilityOff />
                                    )}
                                  </IconButton>
                                </InputAdornment>
                              ),
                            },
                          }}
                          error={!passwordMatch}
                          helperText={
                            !passwordMatch ? "Passwords do not match." : ""
                          }
                        />
                      </div>

                      <>
                        {isFirstTime && (
                          <div
                            style={{
                              display: "flex",
                              gap: "1rem",
                              flexDirection: "column",
                            }}
                          >
                            <div className="terms">
                              <Checkbox
                                checked={agree}
                                onChange={(e) => setAgree(e.target.checked)}
                                required
                                color="primary"
                                style={{
                                  padding: "0rem",
                                  paddingRight: "0.563rem",
                                }}
                              />
                              <Typography
                                variant="body2"
                                style={{ color: "#838383" }}
                              >
                                I agree to the{" "}
                                <Link
                                  href="/terms-of-service"
                                  underline="hover"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ color: "#000" }}
                                >
                                  Terms of Service
                                </Link>{" "}
                                and{" "}
                                <Link
                                  href="/privacy-policy"
                                  underline="hover"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ color: "#000" }}
                                >
                                  Privacy Policy
                                </Link>
                                .
                              </Typography>
                            </div>

                            {!agree && (
                              <Typography
                                variant="body2"
                                color="error"
                                style={{
                                  color: "#d32f2f",
                                  fontSize: "0.75rem",
                                }}
                              >
                                {agreeError}
                              </Typography>
                            )}

                            <Button
                              type="submit"
                              variant="contained"
                              color="primary"
                              fullWidth
                              onClick={createAndLogin}
                              style={{ marginTop: "1rem" }}
                            >
                              Log In
                            </Button>
                          </div>
                        )}
                      </>

                      <>
                        {!isFirstTime && (
                          <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                            onClick={resetAndLogin}
                            style={{ marginTop: "1rem" }}
                          >
                            Log In
                          </Button>
                        )}
                      </>
                    </form>
                  )}
                </>
              </div>
            )}
          </>
        </div>
      </div>
    </ThemeProvider>
  );
};

export default Login;
