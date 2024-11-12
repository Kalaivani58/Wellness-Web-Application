import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Login.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faEnvelope, faLock,faTriangleExclamation,faEye,faEyeSlash } from '@fortawesome/free-solid-svg-icons';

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
  const [qrImage, setQrImage] = useState('');
  const [isEmailContainerVisible, setIsEmailContainerVisible] = useState(true);
  const [isPswrdContainerVisible, setIsPswrdContainerVisible] = useState(false);
  const [isOldPwsrd, setIsOldPwsrd,] = useState(false);
  const [isNewPswrd, setIsNewPswrd] = useState(false);
  const [pswrdStrength, setPswrdStrength] = useState('');
  const [strengthColor, setStrengthColor] = useState('');
  const [passwordMatch, setPasswordMatch] = useState(true);
  const [showError, setShowError] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isValidPassword, setIsValidPassword] = useState(true);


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
  const toggleConfirmNewPasswordVisibility = () => {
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
          setError(''); 
          setIsPswrdContainerVisible(true);
          setIsOldPwsrd(true);
        } else {
          switch (data.code) {
            case 404:
              setError(data.message);
              break;
            case 401:
              // setError(data.message);
              setIsNewPswrd(true);
              break;
            default:
              setError('Unexpected error occurred');
          }
        }
      } catch (error) {
        setError('Failed to validate email'); 
      }
    } else {
      setError('Please enter a valid email'); 
    }
  };

  
  const handleEmailChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      // console.log("emailllll");
      // validateEmail(email);
      setIsEmailContainerVisible(false);
      setIsPswrdContainerVisible(true);
      setIsOldPwsrd(true);
      // setIsNewPswrd(true);
      setError('');
      // setIsVisible(true);
      setTimeout(() => {
        setIsVisible(true);
      }, 100);
      
      
    } else {
      setShowError(true);
      // setTimeout(() => {
      //   setShowError(true);
      // }, 10);
      setError('Email is required');
    }
  };

  const handleLogin = (e:React.FormEvent) => {
    e.preventDefault();
    // console.log("errorrrrrr");

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    if (email === 'test@example.com' && password === 'password') {
      console.log('Login successful');
      setError('');
    } else {
      setError('Invalid email or password.');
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
      setError("Please check the terms and conditions to login");
      return;
    }

    if(!isValidPassword){
      setError("Please create a valid password");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match.');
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
        throw new Error('Failed to create account.');
      }

      // If account creation is successful, proceed to login
      const loginResponse = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: newPassword }),
      });

      if (!loginResponse.ok) {
        throw new Error('Login failed.');
      }

      const loginData = await loginResponse.json();
      console.log('Login successful:', loginData);
      // Handle successful login (e.g., navigate or show success message)

    } catch (error) {
      console.error('Error:', (error as Error).message);
      setError((error as Error).message);
    }
  };

  const passwordStrength = (password: string) => {
    const isValidPassword = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<> ])/.test(password);

    if (!isValidPassword) {
      setPswrdStrength(
        'The password should have at least one uppercase, lowercase, number, and special character or space.'
      );
      setIsValidPassword(false);
      setStrengthColor('#E5433E');
    } else {
      if (password.length >= 4 && password.length <= 8) {
        setPswrdStrength('Weak');
        setStrengthColor('#E5433E');
      } else if (password.length >= 9 && password.length <= 12) {
        setPswrdStrength('Medium');
        setStrengthColor('orange');
      } else if (password.length >= 13) {
        setPswrdStrength('Strong');
        setStrengthColor('green');
      }
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewPassword(value);
    passwordStrength(value);
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setConfirmNewPassword(value);

    // Check if the confirm password matches the new password
    setPasswordMatch(value === newPassword);
  };
  

  // const handleNext = () =>{
  //   setIsEmailContainerVisible(false);
  //   setIsPswrdContainerVisible(true);
  // }

  return (
    <div className="main-container">
      <h2>Welcome, Back!</h2>

      <>
      {isEmailContainerVisible && (
      <div className="container">
      <div className="left-container">
        <form className="login-form">
          
          {error && (
            <p className={`error ${error ? "show" : ""}`}>
              <FontAwesomeIcon icon={faTriangleExclamation} className='error-icon' />
              {error}
            </p>
          )}


        <div className="email-container">
          <div className="field">
            <p className='title'>Email</p>
            <div className="input-container">
              <FontAwesomeIcon icon={faEnvelope} className="input-icon" />
              <input
                type="email"
                placeholder="example@gmail.com"
                value={email}
                // onChange={handleEmailChange}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
          <button className="next" onClick={handleEmailChange}>
            Next
            <FontAwesomeIcon icon={faArrowRight} className='arrow-right' />
          </button>
        </div>
  
        </form>
      </div>

      <div className="or-divider">(OR)</div>

      <div className="right-container">
        {qrImage ? <img src={qrImage} alt="QR Code for login" className="qr-image" /> : <p>Loading QR...</p>}
      </div>
    </div>
   )}
    </>



   <>{isPswrdContainerVisible && (
    <div className={`container2 ${isVisible ? 'visible' : ''}`}>

        <form className="login-form">

          {error && (
            <p className={`error ${error ? "show" : ""}`}>
              <FontAwesomeIcon icon={faTriangleExclamation} className='error-icon' />
              {error}
            </p>
          )}
   

          <div className="field">
            <p className='title'>Email</p>
            <div className="input-container">
              <FontAwesomeIcon icon={faEnvelope} className="input-icon" />
              <input
                type="email"
                // placeholder="example@gmail.com"
                value={email}
                // onChange={handleEmailChange}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <>{isOldPwsrd && (
            <div className="oldpswrd">

            <div className="field">
                  <p className="title">Password</p>
                  <div className="input-container">
                    <FontAwesomeIcon icon={faLock} className="input-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-field"
                    />
                    <FontAwesomeIcon
                      icon={showPassword ? faEye : faEyeSlash}
                      className="eye-icon"
                      onClick={togglePasswordVisibility}
                    />
                  </div>
                </div>
          

          <div className="options">
            <a href="#" className="forgot-password">Forget Password?</a>
          </div>

          

          <button type='submit' className="next" onClick={handleLogin}>
            Log In
            <FontAwesomeIcon icon={faArrowRight} className='arrow-right' />
          </button>
            </div>
          )}
          </>


          <>{isNewPswrd && (
            <div className="oldpswrd">
                        {/* <div className="field">
            <p className="title">Password</p>
            <div className="input-container">
            <FontAwesomeIcon icon={faLock} className="input-icon"/>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
            />
          </div>
          </div> */}

                <div className="field">
                  <p className="title">New Password</p>
                  <div className="input-container">
                    <FontAwesomeIcon icon={faLock} className="input-icon" />
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      placeholder="New Password"
                      value={newPassword}
                      onChange={handlePasswordChange}
                      className="input-field"
                    />
                    <FontAwesomeIcon
                      icon={showNewPassword ? faEye : faEyeSlash}
                      className="eye-icon"
                      onClick={toggleNewPasswordVisibility}
                    />
                  </div>
                    <p
                      className="pswrdStrength"
                      style={{
                        display: pswrdStrength ? 'block' : 'none',
                        color: strengthColor,
                      }}
                    >
                      {pswrdStrength}
                    </p>
                </div>


                <div className="field">
                  <p className="title">Confirm Password</p>
                  <div className="input-container">
                    <FontAwesomeIcon icon={faLock} className="input-icon" />
                    <input
                      type={showConfirmNewPassword ? 'text' : 'password'}
                      placeholder="Confirm Password"
                      value={confirmNewPassword}
                      onChange={handleConfirmPasswordChange}
                      className="input-field"
                    />
                    <FontAwesomeIcon
                      icon={showConfirmNewPassword ? faEye : faEyeSlash}
                      className="eye-icon"
                      onClick={toggleConfirmNewPasswordVisibility}
                    />
                  </div>
                  {!passwordMatch && (
                    <p className= "passwordMatchError">
                      Passwords do not match.
                    </p>
                  )}
                </div>

          <div className="terms">
                <label className={`checkbox-label ${agree ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                    className="checkbox-input"
                    required
                  />
                  I agree to the 
                  <Link to="/terms" className="service">Terms of Services</Link>
                  and 
                  <a href="#" className="service">Privacy Policy</a>.
                </label>
          </div>
          

          <button type='submit' className="next" onClick={createAndLogin}>
           Create and Log In
            <FontAwesomeIcon icon={faArrowRight} className='arrow-right' />
          </button>
            </div>
          )}
          </>

          {/* <button type="submit" className="login-button">
            Log In
            <span className="arrow-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512">
                <path d="M438.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-160-160c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L338.8 224 32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l306.7 0L233.4 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l160-160z"/>
              </svg>
            </span>
          </button> */}
        </form>
    </div>

   )}
   </>

    </div>
  );
};

export default Login;
