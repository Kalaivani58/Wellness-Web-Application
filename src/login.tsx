import React, { useState, useEffect } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import theme from './theme';
import './Login.css';
import { TextField, Button, InputAdornment, Typography, Checkbox, Link, IconButton,Alert } from '@mui/material';
import { ArrowBack , Visibility, VisibilityOff } from '@mui/icons-material';

console.log("login");
const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [agreeError, setAgreeError] = useState('');
  const [qrImage, setQrImage] = useState('');
  const [isEmailContainerVisible, setIsEmailContainerVisible] = useState(true);
  const [isPswrdContainerVisible, setIsPswrdContainerVisible] = useState(false);
  const [isOldPwsrd, setIsOldPwsrd,] = useState(false);
  const [isNewPswrd, setIsNewPswrd] = useState(false);
  const [isErrorAlert, setIsErrorAlert] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(true);
  // const [showError, setShowError] = useState(false);
  // const [isVisible, setIsVisible] = useState(false);
  const [isPasswordValid, setIsPasswordValid] = useState(true);
  const [isEmailNotRegistered, setIsEmailNotRegistered] = useState(false);
  const [emailValidationError, setEmailValidationError] = useState('');
  const [passwordPageError, setPasswordPageError] = useState('');
  
  useEffect(() => {
    const fetchQrImage = async () => {
      try {
        const response = await fetch('https://example.com/api/qr-code');
        const data = await response.json();
        setQrImage(data.qrImageUrl);
      } catch (error) {
        console.error("Failed to load QR image", error);
      }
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


  const validateEmail = async (email: string) => {
    const emailPattern = /^(?!.*\.\.)[a-zA-Z0-9!#$%&'*+/=?^_{|}~-]+([.][a-zA-Z0-9!#$%&'*+/=?^_{|}~-]+)*@[a-zA-Z0-9-]+(\.[a-zA-Z]{2,})+$/;
  
    
    if (emailPattern.test(email)) {
      try {
        const response = await fetch('https://example.com/api/check-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email }),
        });
  
        const data = await response.json();
  
        if (response.ok) {
          setEmailError(''); 
          setIsPswrdContainerVisible(true);
          setIsOldPwsrd(true);
        } else {
          switch (data.code) {
            case 1001:
              setEmailError('');
              setEmailValidationError(data.message);
              setIsEmailNotRegistered(true);
              break;
            case 1002:
              // setError(data.message);
              setEmailError('');
              setIsPswrdContainerVisible(true);
              setIsNewPswrd(true);
              break;
            default:
              setEmailError('');
              setEmailValidationError("Unexpected error");
              setIsEmailNotRegistered(true);
          }
        }
      } catch (error) {
        setEmailError('');
        setEmailValidationError("Failed to validate email");
        setIsEmailNotRegistered(true);
      }
    } else {
      // console.log('email')
      setEmailError('Please enter a valid email'); 
    }
  };

  
  const handleEmailChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setNewPassword('');
      setConfirmNewPassword('');
      setPassword('');
      setIsErrorAlert(false);
      setAgree(false);
      setPasswordMatch(true);
      // console.log("emailllll");
      validateEmail(email);
      // setIsEmailContainerVisible(false);
      // setIsPswrdContainerVisible(true);
      // setIsOldPwsrd(true);
      // setIsNewPswrd(true);
      // setError('');
      // setEmailError('');
      
      
    } else {
      // setShowError(true);
      // setTimeout(() => {
      //   setShowError(true);
      // }, 10);
      setEmailError('Email is required');
    }
  };


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!password) {
      setError('Please enter the password.');
      return;
    }
  
    try {
      const response = await fetch('/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });
  
      const data = await response.json();
  
      if (response.ok && data.status.code === 200) {
        console.log('Login successful');
        setIsErrorAlert(false);
        setPasswordPageError('');
      } else if (data.status.code === 1005) {
        setIsErrorAlert(true);
        setPasswordPageError('Password incorrect');
      } else {
        setIsErrorAlert(true);
        setPasswordPageError('Unexpected error occurred');
      }
    } catch (error) {
      // console.error('Login failed:', error);
      setIsErrorAlert(true);
      setPasswordPageError('Login failed');
    }
  };

  const createAndLogin = async (e:React.FormEvent) => {
      e.preventDefault();
    // Check if any fields are empty or passwords don't match
    if (!email || !newPassword || !confirmNewPassword) {
      setError('Please fill out all fields.');
      console.log("error");
      return;
    }

    if(!agree){
      setAgreeError("Please check the terms and conditions to login");
      return;
    }

    if(!isPasswordValid){
      setError(
        'The password should have at least one uppercase, lowercase, number, and special character or space.'
      );
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordMatch(false);
      console.log('checked');
      return;
    }


    try {
      // Make API call to create the account
      const createResponse = await fetch('/api/create-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: newPassword }),
      });

      if (!createResponse.ok) {
        setIsErrorAlert(true);
        setPasswordPageError('Failed to create account');
        return;
      }

      // If account creation is successful, proceed to login
      const loginResponse = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: newPassword }),
      });

      if (!loginResponse.ok) {
        setIsErrorAlert(true);
        setPasswordPageError('Login failed');
      }

      const loginData = await loginResponse.json();
      console.log('Login successful:', loginData);
      // Handle successful login (e.g., navigate or show success message)

    } catch (error) {
      // console.error('Error:', (error as Error).message);
      setIsErrorAlert(true);
      setPasswordPageError((error as Error).message);
    }
  };

  const passwordStrength = (password: string) => {
    const isValidPassword = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<> ])/.test(password);

    if (!isValidPassword) {
      setError(
        'The password should have at least one uppercase, lowercase, number, and special character or space.'
      );
      setIsPasswordValid(false);
      // setStrengthColor('#E5433E');
    } else {
      setIsPasswordValid(true);
      setError('');
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewPassword(value);
    passwordStrength(value);
    // console.log("pswrd strngth");
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setConfirmNewPassword(value);

    // Check if the confirm password matches the new password
    setPasswordMatch(value === newPassword);
  };
  



  return (

  <ThemeProvider theme={theme}>

  <div className="login-container">
      <div className="main-container" style={{ fontFamily: 'Roboto, sans-serif', position:'relative' }}>
      <>{!isEmailContainerVisible && (
             <div style={{ position: 'absolute', top: '15px', left: '15px' }}>
             <ArrowBack
               onClick={() => {
                 // Define the back action to show the email container and adjust other states
                 setIsEmailContainerVisible(true);
                 setIsPswrdContainerVisible(false);
                 setIsOldPwsrd(false);
                 setIsNewPswrd(false);
               }}
               style={{
                 cursor: 'pointer',
                 fontSize: '24px', // Adjust the size as needed
                 color:'#000'
               }}
             />
           </div>
      )}
      </>
      <Typography variant="h4" style={{color:'#000'}}>
        Login
      </Typography>


    <>
    {isEmailContainerVisible && (
            <div className="container">
            <div className="left-container">
              <form className="login-form">
              <>{isEmailNotRegistered && (
                <Alert severity="error" style={{marginBottom:'0.5rem', padding:'1px 10px'}}>
                  {emailValidationError}
                </Alert>
              )}
              </>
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
                    // slotProps={{
                    //   input: {
                    //     startAdornment: (
                    //       <InputAdornment position="start">
                    //         <EmailIcon />
                    //       </InputAdornment>
                    //     ),
                    //   },
                    // }}
                  />
                </div>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleEmailChange}
                  fullWidth
                  style={{ marginTop: '1rem' }}
                >
                  Next
                </Button>
              </form>
            </div>
    
    
            <div className="right-container">
              {/* QR code loading */}
              {/* <img src={qrImage} alt="QR Code for login" className="qr-image" /> */}
              {/* Example placeholder */}
              <Typography style={{color:'black'}}>Loading QR...</Typography>
            </div>
      </div>
    )}
    </>


    <>{isPswrdContainerVisible && (

        <div className="container2">
        {/* <form className="login-form"> */}
        <>
        {isErrorAlert && (
              <Alert severity="error" style={{marginBottom:'2rem', padding:'1px 10px', width:'95%'}}>
                {passwordPageError}
              </Alert>
        )}
        </>


          <>{isOldPwsrd && (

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
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                label="Password"
                variant="outlined"
                fullWidth
                error={Boolean(error)}
                helperText={error} 
                slotProps={{
                  input: {
                    // startAdornment: (
                    //   <InputAdornment position="start">
                    //     <LockIcon />
                    //   </InputAdornment>
                    // ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={togglePasswordVisibility} edge="end">
                          {showPassword ? <Visibility /> : <VisibilityOff />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </div>

            <div className="options">
              <Typography variant="body2" color="primary" style={{ cursor: 'pointer' }}>
                Forget Password?
              </Typography>
            </div>

            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              onClick={handleLogin}
              style={{ marginTop: '1rem' }}
            >
              Log In
            </Button>
            </form>
          )}
          </>


          <>{isNewPswrd &&(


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
                    // slotProps={{
                    //   input: {
                    //     startAdornment: (
                    //       <InputAdornment position="start">
                    //         <EmailIcon />
                    //       </InputAdornment>
                    //     ),
                    //   },
                    // }}
                  />
                </div>
            <div className="field">
                <TextField
                  type={showNewPassword ? 'text' : 'password'}
                  placeholder="New Password"
                  value={newPassword}
                  onChange={handlePasswordChange}
                  label="New Password"
                  variant="outlined"
                  fullWidth
                  error={Boolean(error)}
                  helperText={error}
                  slotProps={{
                    input: {
                      // startAdornment: (
                      //   <InputAdornment position="start">
                      //     <LockIcon />
                      //   </InputAdornment>
                      // ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={toggleNewPasswordVisibility} edge="end">
                            {showNewPassword ? <Visibility /> : <VisibilityOff />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </div>

              <div className="field">
                <TextField
                  type={showConfirmNewPassword ? 'text' : 'password'}
                  placeholder="Confirm Password"
                  value={confirmNewPassword}
                  onChange={handleConfirmPasswordChange}
                  label="Confirm Password"
                  variant="outlined"
                  fullWidth
                  slotProps={{
                    input: {
                      // startAdornment: (
                      //   <InputAdornment position="start">
                      //     <LockIcon />
                      //   </InputAdornment>
                      // ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={toggleConfirmPasswordVisibility} edge="end">
                            {showConfirmNewPassword ? <Visibility /> : <VisibilityOff />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  error={!passwordMatch}
                  helperText={!passwordMatch ? "Passwords do not match." : ""}
                />
              </div>

              <div className="terms">
                <Checkbox
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  required
                  color="primary"
                  style={{padding:"0px" ,paddingRight:"9px"}}
                />
                <Typography variant="body2" style={{color:'#838383'}}>
                  I agree to the{' '}
                  <Link href="/terms" underline="hover" style={{color:'#000'}}>
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="#" underline="hover" style={{color:'#000'}}>
                    Privacy Policy
                  </Link>.
                </Typography>
              </div>
              {/* Display error message */}
              {!agree && (
                <Typography variant="body2" color="error" style={{ color:'#d32f2f',fontSize:'0.75rem' }}>
                  {agreeError}
                </Typography>
              )}

              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                onClick={createAndLogin}
                style={{ marginTop: '1rem' }}
              >
                Log In
                
              </Button>
            </form>
          )}
          </>



        {/* </form> */}
        </div>
    )}
    </>

    </div>
  </div>
  </ThemeProvider>
  

  );
};

export default Login;
