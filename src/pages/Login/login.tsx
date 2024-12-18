import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import CustomAlert from "../../components/Alert/CustomAlert";
import { EMAIL_PATTERN } from "../../constants/RegexPattern";
import * as API from "../../constants/Api";
import { apiGet, apiPost } from '../../services/ApiServices';
import "./Login.scss";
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
  const [isOldPassword, setIsOldPassword] = useState(false);
  const [isNewPassword, setIsNewPassword] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(true);
  const [isPasswordValid, setIsPasswordValid] = useState(true);
  const [oldPasswordError, setOldPasswordError] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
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

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const [isForgetPasswordDisabled, setIsForgetPasswordDisabled] =
    useState(false);
  const navigate = useNavigate();

  // useEffect(() => {
  //   const fetchQrImage = () => {
  //     setLoading(true);

  //     axios
  //       .get(API.GENERATE_QR_API, { responseType: "blob" })
  //       .then((response) => {
  //         const qrImageUrl = URL.createObjectURL(response.data);
  //         setQrImage(qrImageUrl);
  //       })
  //       .catch(() => {
  //         setQrImage(null);
  //       })
  //       .finally(() => {
  //         setLoading(false);
  //       });
  //   };

  //   fetchQrImage();
  // }, []);



  useEffect(() => {
    const fetchQrImage = () => {
      setLoading(true);
      apiGet(API.GENERATE_QR_API, { responseType: 'blob' })
        .then((data: Blob) => {
          const qrImageUrl = URL.createObjectURL(data);
          setQrImage(qrImageUrl);
        })
        .catch(() => {
          setQrImage(null);
        })
        .finally(() => {
          setLoading(false);
        });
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

  // const validateEmail = (email: string) => {
  //   const emailPattern = EMAIL_PATTERN;

  //   if (emailPattern.test(email)) {
  //     axios
  //       .post(API.CHECK_EMAIL_API, { email })
  //       .then((response) => {
  //         const data = response.data;

  //         switch (data.status.code) {
  //           case 1000:
  //             setIsEmailContainerVisible(false);
  //             setEmailError("");
  //             setIsPswrdContainerVisible(true);
  //             setIsOldPassword(true);
  //             break;
  //           case 1001:
  //             setEmailError("");
  //             showAlert(data.status.message, "error");
  //             break;
  //           case 1002:
  //             setEmailError("");
  //             showAlert(data.status.message, "info");
  //             setIsEmailContainerVisible(false);
  //             setIsPswrdContainerVisible(true);
  //             setIsNewPassword(true);
  //             break;
  //           default:
  //             setEmailError("");
  //             showAlert("Unexpected error occurred", "error");
  //         }
  //       })
  //       .catch(() => {
  //         setEmailError("");
  //         showAlert("Failed to validate email", "error");
  //       });
  //   } else {
  //     setEmailError("Please enter a valid email");
  //   }
  // };


  const validateEmail = (email: string) => {
    const emailPattern = EMAIL_PATTERN;
  
    if (emailPattern.test(email)) {
      apiPost(API.CHECK_EMAIL_API, { email })
        .then((data) => {
          switch (data.status.code) {
            case 1000:
              setIsEmailContainerVisible(false);
              setEmailError("");
              setIsPswrdContainerVisible(true);
              setIsOldPassword(true);
              break;
            case 1001:
              setEmailError("");
              showAlert(data.status.message, "error");
              break;
            case 1002:
              setEmailError("");
              showAlert(data.status.message, "info");
              setIsEmailContainerVisible(false);
              setIsPswrdContainerVisible(true);
              setIsNewPassword(true);
              break;
            default:
              setEmailError("");
              showAlert("Unexpected error occurred", "error");
          }
        })
        .catch((errorMessage) => {
          setEmailError("");
          showAlert(errorMessage || "Failed to validate email", "error");
        });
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

  // const handleLogin = (e: React.FormEvent) => {
  //   e.preventDefault();

  //   if (!password) {
  //     setOldPasswordError("Please enter the password.");
  //     return;
  //   }

  //   axios
  //     .post(API.LOGIN_API, { email, password })
  //     .then((response) => {
  //       const data = response.data;

  //       switch (data.status.code) {
  //         case 1000:
  //           setOldPasswordError("");
  //           showAlert("Login successful", "success");

  //           Cookies.set("access_token", data.data.access_token, {
  //             secure: true,
  //             sameSite: "strict",
  //           });

  //           const role = data.data.role;
  //           Cookies.set("user_role", role, {
  //             secure: true,
  //             sameSite: "strict",
  //           });

  //           const roleToRoute: { [key: string]: string } = {
  //             "finance manager": "/dashboard/finance-dashboard",
  //             "center manager": "/dashboard/center-manager-dashboard",
  //             fom: "/dashboard/fom-dashboard",
  //             admin: "/dashboard/admin-dashboard",
  //             owner: "/dashboard/owner-dashboard",
  //             user: "/dashboard/trainer-dashboard",
  //           };

  //           const route = roleToRoute[role];
  //           if (route) {
  //             navigate(route);
  //           } else {
  //             navigate("/login");
  //           }
  //           break;

  //         case 1005:
  //           setOldPasswordError("");
  //           showAlert("Incorrect Password", "error");
  //           break;

  //         default:
  //           setOldPasswordError("");
  //           showAlert("Unexpected error occurred", "error");
  //           break;
  //       }
  //     })
  //     .catch((error) => {
  //       setOldPasswordError("");
  //       showAlert("Login failed", "error");
  //     });
  // };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!password) {
      setOldPasswordError("Please enter the password.");
      return;
    }
  
    apiPost(API.LOGIN_API, { email, password })
      .then((data) => {
        switch (data.status.code) {
          case 1000:
            setOldPasswordError("");
            showAlert("Login successful", "success");
  
            Cookies.set("access_token", data.data.access_token, {
              secure: true,
              sameSite: "strict",
            });
  
            const role = data.data.role;
            Cookies.set("user_role", role, {
              secure: true,
              sameSite: "strict",
            });
  
            const roleToRoute: { [key: string]: string } = {
              "finance manager": "/dashboard/finance-dashboard",
              "center manager": "/dashboard/center-manager-dashboard",
              "fom": "/dashboard/fom-dashboard",
              "admin": "/dashboard/admin-dashboard",
              "owner": "/dashboard/owner-dashboard",
              "user": "/dashboard/trainer-dashboard",
            };
  
            const route = roleToRoute[role];
            if (route) {
              navigate(route);
            } else {
              navigate("/login");
            }
            break;
  
          case 1005:
            setOldPasswordError("");
            showAlert("Incorrect Password", "error");
            break;
  
          default:
            setOldPasswordError("");
            showAlert("Unexpected error occurred", "error");
            break;
        }
      })
      .catch(() => {
        setOldPasswordError("");
        showAlert("Login failed", "error");
      });
  };

  
  // const createAndLogin = (e: React.FormEvent) => {
  //   e.preventDefault();

  //   if (!email || !newPassword || !confirmNewPassword) {
  //     setNewPasswordError("Please fill out all fields.");
  //     return;
  //   }

  //   if (!agree) {
  //     setAgreeError("Please check the terms and conditions to login.");
  //     return;
  //   }

  //   if (!isPasswordValid) {
  //     setNewPasswordError(
  //       "The password should have at least one uppercase, lowercase, number, and special character or space."
  //     );
  //     return;
  //   }

  //   if (newPassword !== confirmNewPassword) {
  //     setPasswordMatch(false);
  //     return;
  //   }

  //   axios
  //     .post(API.CREATE_PASSWORD_API, {
  //       email,
  //       password: newPassword,
  //     })
  //     .then((response) => {
  //       const data = response.data;

  //       switch (data.status.code) {
  //         case 1000:
  //           setNewPasswordError("");
  //           setAgreeError("");
  //           showAlert("Password created and logged in successfully", "success");

  //           Cookies.set("access_token", data.data.access_token, {
  //             secure: true,
  //             sameSite: "strict",
  //           });

  //           const role = data.data.role;
  //           Cookies.set("user_role", role, {
  //             secure: true,
  //             sameSite: "strict",
  //           });

  //           const roleToRoute: { [key: string]: string } = {
  //             "finance manager": "/dashboard/finance-dashboard",
  //             "center manager": "/dashboard/center-manager-dashboard",
  //             fom: "/dashboard/fom-dashboard",
  //             admin: "/dashboard/admin-dashboard",
  //             owner: "/dashboard/owner-dashboard",
  //             user: "/dashboard/trainer-dashboard",
  //           };

  //           const route = roleToRoute[role];
  //           if (route) {
  //             navigate(route);
  //           } else {
  //             navigate("/login");
  //           }
  //           break;

  //         case 1005:
  //           setAgreeError("");
  //           setNewPasswordError("");
  //           showAlert("Incorrect Password", "error");
  //           break;

  //         default:
  //           setAgreeError("");
  //           setNewPasswordError("");
  //           showAlert("Unexpected error occurred", "error");
  //           break;
  //       }
  //     })
  //     .catch((error) => {
  //       setAgreeError("");
  //       setNewPasswordError("");
  //       showAlert("Something went wrong. Please try again later.", "error");
  //     });
  // };

  const createAndLogin = (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!email || !newPassword || !confirmNewPassword) {
      setNewPasswordError("Please fill out all fields.");
      return;
    }
  
    if (!agree) {
      setAgreeError("Please check the terms and conditions to login.");
      return;
    }
  
    if (!isPasswordValid) {
      setNewPasswordError(
        "The password should have at least one uppercase, lowercase, number, and special character or space."
      );
      return;
    }
  
    if (newPassword !== confirmNewPassword) {
      setPasswordMatch(false);
      return;
    }
  
    apiPost(API.CREATE_PASSWORD_API, {
      email,
      password: newPassword,
    })
      .then((data) => {
        switch (data.status.code) {
          case 1000:
            setNewPasswordError("");
            setAgreeError("");
            showAlert("Password created and logged in successfully", "success");
  
            Cookies.set("access_token", data.data.access_token, {
              secure: true,
              sameSite: "strict",
            });
  
            const role = data.data.role;
            Cookies.set("user_role", role, {
              secure: true,
              sameSite: "strict",
            });
  
            const roleToRoute: { [key: string]: string } = {
              "finance manager": "/dashboard/finance-dashboard",
              "center manager": "/dashboard/center-manager-dashboard",
              "fom": "/dashboard/fom-dashboard",
              "admin": "/dashboard/admin-dashboard",
              "owner": "/dashboard/owner-dashboard",
              "user": "/dashboard/trainer-dashboard",
            };
  
            const route = roleToRoute[role];
            if (route) {
              navigate(route);
            } else {
              navigate("/login");
            }
            break;
  
          case 1005:
            setAgreeError("");
            setNewPasswordError("");
            showAlert("Incorrect Password", "error");
            break;
  
          default:
            setAgreeError("");
            setNewPasswordError("");
            showAlert("Unexpected error occurred", "error");
            break;
        }
      })
      .catch(() => {
        setAgreeError("");
        setNewPasswordError("");
        showAlert("Something went wrong. Please try again later.", "error");
      });
  };
  
  // const resetAndLogin = (e: React.FormEvent) => {
  //   e.preventDefault();

  //   if (!email || !newPassword || !confirmNewPassword) {
  //     setNewPasswordError("Please fill out all fields.");
  //     return;
  //   }

  //   if (!isPasswordValid) {
  //     setNewPasswordError(
  //       "The password should have at least one uppercase, lowercase, number, and special character or space."
  //     );
  //     return;
  //   }

  //   if (newPassword !== confirmNewPassword) {
  //     setPasswordMatch(false);
  //     return;
  //   }

  //   axios
  //     .post(API.CREATE_PASSWORD_API, {
  //       email,
  //       password: newPassword,
  //     })
  //     .then((response) => {
  //       const data = response.data;

  //       switch (data.status.code) {
  //         case 1000:
  //           setNewPasswordError("");
  //           setAgreeError("");
  //           showAlert("Password reset and logged in successfully", "success");

  //           Cookies.set("access_token", data.data.access_token, {
  //             secure: true,
  //             sameSite: "strict",
  //           });

  //           const role = data.data.role;
  //           Cookies.set("user_role", role, {
  //             secure: true,
  //             sameSite: "strict",
  //           });

  //           const roleToRoute: { [key: string]: string } = {
  //             "finance manager": "/dashboard/finance-dashboard",
  //             "center manager": "/dashboard/center-manager-dashboard",
  //             fom: "/dashboard/fom-dashboard",
  //             admin: "/dashboard/admin-dashboard",
  //             owner: "/dashboard/owner-dashboard",
  //             user: "/dashboard/trainer-dashboard",
  //           };

  //           const route = roleToRoute[role];
  //           if (route) {
  //             navigate(route);
  //           } else {
  //             navigate("/login");
  //           }
  //           break;

  //         case 1005:
  //           setAgreeError("");
  //           setNewPasswordError("");
  //           showAlert("Incorrect Password", "error");
  //           break;

  //         default:
  //           setAgreeError("");
  //           setNewPasswordError("");
  //           showAlert("Unexpected error occurred", "error");
  //           break;
  //       }
  //     })
  //     .catch((error) => {
  //       setAgreeError("");
  //       setNewPasswordError("");
  //       showAlert("Something went wrong. Please try again later.", "error");
  //     });
  // };

  const resetAndLogin = (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!email || !newPassword || !confirmNewPassword) {
      setNewPasswordError("Please fill out all fields.");
      return;
    }
  
    if (!isPasswordValid) {
      setNewPasswordError(
        "The password should have at least one uppercase, lowercase, number, and special character or space."
      );
      return;
    }
  
    if (newPassword !== confirmNewPassword) {
      setPasswordMatch(false);
      return;
    }
  
    apiPost(API.CREATE_PASSWORD_API, {
      email,
      password: newPassword,
    })
      .then((data) => {
        switch (data.status.code) {
          case 1000:
            setNewPasswordError("");
            setAgreeError("");
            showAlert("Password reset and logged in successfully", "success");
  
            Cookies.set("access_token", data.data.access_token, {
              secure: true,
              sameSite: "strict",
            });
  
            const role = data.data.role;
            Cookies.set("user_role", role, {
              secure: true,
              sameSite: "strict",
            });
  
            const roleToRoute: { [key: string]: string } = {
              "finance manager": "/dashboard/finance-dashboard",
              "center manager": "/dashboard/center-manager-dashboard",
              "fom": "/dashboard/fom-dashboard",
              "admin": "/dashboard/admin-dashboard",
              "owner": "/dashboard/owner-dashboard",
              "user": "/dashboard/trainer-dashboard",
            };
  
            const route = roleToRoute[role];
            if (route) {
              navigate(route);
            } else {
              navigate("/login");
            }
            break;
  
          case 1005:
            setAgreeError("");
            setNewPasswordError("");
            showAlert("Incorrect Password", "error");
            break;
  
          default:
            setAgreeError("");
            setNewPasswordError("");
            showAlert("Unexpected error occurred", "error");
            break;
        }
      })
      .catch(() => {
        setAgreeError("");
        setNewPasswordError("");
        showAlert("Something went wrong. Please try again later.", "error");
      });
  };
  
  const passwordStrength = (password: string) => {
    const isValidPassword =
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<> ])/.test(
        password
      );

    if (!isValidPassword) {
      setNewPasswordError(
        "The password should have at least one uppercase, lowercase, number, and special character or space."
      );
      setIsPasswordValid(false);
    } else {
      setIsPasswordValid(true);
      setNewPasswordError("");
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

  // const handleGenerateOtp = (email: string): void => {
  //   setOldPasswordError("");
  //   setIsForgetPasswordDisabled(true);

  //   axios
  //     .post(
  //       API.FORGOT_PASSWORD_API,
  //       { email },
  //       {
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //       }
  //     )
  //     .then((response) => {
  //       const result: {
  //         status: { code: number; message: string };
  //         data?: { message: string };
  //       } = response.data;

  //       if (result.status.code === 1000) {
  //         setIsForgetPassword(true);
  //         setIsOldPassword(false);
  //         setIsForgetPasswordDisabled(false);
  //         showAlert(
  //           `OTP sent successfully. Please check the registered email: ${maskEmail(
  //             email
  //           )}`,
  //           "success"
  //         );
  //       } else {
  //         setIsForgetPasswordDisabled(false);
  //         showAlert(result.status.message, "error");
  //       }
  //     })
  //     .catch((error) => {
  //       setIsForgetPasswordDisabled(false);

  //       const errorMessage =
  //         axios.isAxiosError(error) && error.response
  //           ? error.response.data?.status?.message
  //           : "Something went wrong. Please try again later.";

  //       showAlert(errorMessage, "error");
  //     });
  // };

  const handleGenerateOtp = (email: string): void => {
    setOldPasswordError("");
    setIsForgetPasswordDisabled(true);
  
    apiPost(
      API.FORGOT_PASSWORD_API,
      { email }
    )
      .then((result) => {
        if (result.status.code === 1000) {
          setIsForgetPassword(true);
          setIsOldPassword(false);
          setIsForgetPasswordDisabled(false);
          showAlert(
            `OTP sent successfully. Please check the registered email: ${maskEmail(
              email
            )}`,
            "success"
          );
        } else {
          setIsForgetPasswordDisabled(false);
          showAlert(result.status.message, "error");
        }
      })
      .catch((error) => {
        setIsForgetPasswordDisabled(false);
  
        const errorMessage =
          axios.isAxiosError(error) && error.response
            ? error.response.data?.status?.message
            : "Something went wrong. Please try again later.";
  
        showAlert(errorMessage, "error");
      });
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

  // const handleVerifyOtp = (email: string, otp: string): void => {
  //   if (!otp) {
  //     setOtpError("OTP required");
  //     return;
  //   }

  //   axios
  //     .post(
  //       API.VALIDATE_OTP_API,
  //       { email, otp },
  //       {
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //       }
  //     )
  //     .then((response) => {
  //       const result: {
  //         status: { code: number; message: string };
  //         data?: { message: string };
  //       } = response.data;

  //       if (result.status.code === 1000) {
  //         setOtpError("");
  //         showAlert(
  //           "OTP validated successfully. You can now reset your password",
  //           "success"
  //         );
  //         setIsFirstTime(false);
  //         setIsNewPassword(true);
  //         setIsForgetPassword(false);
  //       } else {
  //         setOtpError("");
  //         showAlert(result.status.message, "error");
  //       }
  //     })
  //     .catch((error) => {
  //       setOtpError("");

  //       const errorMessage =
  //         axios.isAxiosError(error) && error.response
  //           ? error.response.data?.status?.message
  //           : "Something went wrong. Please try again later.";

  //       showAlert(errorMessage, "error");
  //     });
  // };

  const handleVerifyOtp = (email: string, otp: string): void => {
    if (!otp) {
      setOtpError("OTP required");
      return;
    }
  
    apiPost(
      API.VALIDATE_OTP_API,
      { email, otp }
    )
      .then((result) => {
        if (result.status.code === 1000) {
          setOtpError("");
          showAlert(
            "OTP validated successfully. You can now reset your password",
            "success"
          );
          setIsFirstTime(false);
          setIsNewPassword(true);
          setIsForgetPassword(false);
        } else {
          setOtpError("");
          showAlert(result.status.message, "error");
        }
      })
      .catch((error) => {
        setOtpError("");
  
        const errorMessage =
          axios.isAxiosError(error) && error.response
            ? error.response.data?.status?.message
            : "Something went wrong. Please try again later.";
  
        showAlert(errorMessage, "error");
      });
  };
  
  const handleBackButtonClick = () => {
    if (isOldPassword || (isNewPassword && isFirstTime)) {
      setIsOldPassword(false);
      setIsNewPassword(false);
      setOldPasswordError("");
      setNewPasswordError("");
      setPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setIsPswrdContainerVisible(false);
      setIsEmailContainerVisible(true);
    } else if (isForgetPassword) {
      setIsForgetPassword(false);
      setOtpError("");
      setOtp("");
      setOldPasswordError("");
      setPassword("");
      setIsOldPassword(true);
    } else if (isNewPassword && !isFirstTime) {
      setNewPasswordError("");
      setPassword("");
      setOldPasswordError("");
      setNewPassword("");
      setConfirmNewPassword("");
      setIsNewPassword(false);
      setIsOldPassword(true);
    }
  };

  return (
    <div className="login-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <div className="main-container">
        <>
          {!isEmailContainerVisible && (
            <div className="back-arrow-container">
              <ArrowBack
                onClick={handleBackButtonClick}
                className="back-arrow"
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
                  <div className="input-field">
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
                    className="button"
                  >
                    Next
                  </Button>
                </form>
              </div>

              <div className="qr-container">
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
            <div className="password-container">
              <>
                {isOldPassword && (
                  <form className="login-form">
                    <div className="input-field">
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
                    <div className="input-field">
                      <TextField
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        label="Password"
                        variant="outlined"
                        fullWidth
                        error={Boolean(oldPasswordError)}
                        helperText={oldPasswordError}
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
                      className="button"
                    >
                      Log In
                    </Button>
                  </form>
                )}
              </>

              <>
                {isForgetPassword && (
                  <form className="login-form">
                    <div className="input-field">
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
                      className="button"
                    >
                      Verify OTP
                    </Button>
                  </form>
                )}
              </>

              <>
                {isNewPassword && (
                  <form className="login-form">
                    <div className="input-field">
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
                    <div className="input-field">
                      <TextField
                        type={showNewPassword ? "text" : "password"}
                        placeholder="New Password"
                        value={newPassword}
                        onChange={handlePasswordChange}
                        label="New Password"
                        variant="outlined"
                        fullWidth
                        error={Boolean(newPasswordError)}
                        helperText={newPasswordError}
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

                    <div className="input-field">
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
                        <div className="agreement-section">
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
                              className="agree-error"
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
                            className="button"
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
                          className="button"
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
  );
};

export default Login;
