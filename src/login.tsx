import React, { useState, useEffect } from 'react';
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
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [qrImage, setQrImage] = useState('');
  const [isEmailContainerVisible, setIsEmailContainerVisible] = useState(true);
  const [isPswrdContainerVisible, setIsPswrdContainerVisible] = useState(false);
  const [isOldPwsrd, setIsOldPwsrd,] = useState(false);
  const [isNewPswrd, setIsNewPswrd] = useState(false);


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
      setIsEmailContainerVisible(false);
      setIsPswrdContainerVisible(true);
      // setIsOldPwsrd(true);
      setIsNewPswrd(true);
      // validateEmail(email);
    } else {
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
            <p className="error">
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
    <div className="container2">

        <form className="login-form">

          {error && (
            <p className="error">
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
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="input-field"
                    />
                    <FontAwesomeIcon
                      icon={showNewPassword ? faEye : faEyeSlash}
                      className="eye-icon"
                      onClick={toggleNewPasswordVisibility}
                    />
                  </div>
                </div>


                <div className="field">
                  <p className="title">Confirm Password</p>
                  <div className="input-container">
                    <FontAwesomeIcon icon={faLock} className="input-icon" />
                    <input
                      type={showConfirmNewPassword ? 'text' : 'password'}
                      placeholder="Confirm Password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="input-field"
                    />
                    <FontAwesomeIcon
                      icon={showConfirmNewPassword ? faEye : faEyeSlash}
                      className="eye-icon"
                      onClick={toggleConfirmNewPasswordVisibility}
                    />
                  </div>
                </div>

          <div className="terms">
                <label className={`checkbox-label ${rememberMe ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="checkbox-input"
                    required
                  />
                  I agree to the 
                  <a href="#" className="service"> Terms of Services </a> 
                  and 
                  <a href="#" className="policy">Privacy Policy</a>.
                </label>
          </div>
          

          <button type='submit' className="next" onClick={handleLogin}>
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
