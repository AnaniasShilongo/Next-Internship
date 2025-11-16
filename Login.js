// Login.js
import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import "./Login.css";
import Register from "./Register";
import StudentRegister from "./StudentRegister";
import Logo from "./images/Logo.png";

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({ 
    email: "", 
    password: "",
    userType: "student"
  });
  const [showRegister, setShowRegister] = useState(false);
  const [showRegistrationOptions, setShowRegistrationOptions] = useState(false);
  const [selectedUserType, setSelectedUserType] = useState("student");
  const [showStudentRegister, setShowStudentRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData({ 
      ...formData, 
      [name]: type === 'radio' ? value : value 
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      console.log("🚀 Starting login process...");
      console.log("📧 Email:", formData.email);
      console.log("👤 User type:", formData.userType);
      
      // Step 1: Firebase authentication
      const userCredential = await signInWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );
      
      const user = userCredential.user;
      console.log("✅ Firebase Auth successful - UID:", user.uid);

      // Step 2: Validate user type and fetch correct data
      let userData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || "",
        photoURL: user.photoURL || "",
      };

      let userFound = false;

      if (formData.userType === "business") {
        // Check if user exists in companies collection
        console.log("🔍 Checking companies collection...");
        const companyDoc = await getDoc(doc(db, "companies", user.uid));
        if (companyDoc.exists()) {
          userData = { 
            ...userData, 
            ...companyDoc.data(),
            userType: "business"
          };
          userFound = true;
          console.log("✅ Business data loaded:", userData);
        } else {
          console.log("❌ No business account found in companies collection");
        }
      } else {
        // Check if user exists in users collection (students)
        console.log("🔍 Checking users collection...");
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const userDocData = userDoc.data();
          console.log("📄 User document found:", userDocData);
          
          // Check if this is actually a student account
          if (userDocData.userType === "student") {
            userData = { 
              ...userData, 
              ...userDocData,
              userType: "student"
            };
            userFound = true;
            console.log("✅ Student data loaded:", userData);
          } else {
            console.log("❌ User document exists but userType is not 'student':", userDocData.userType);
          }
        } else {
          console.log("❌ No student account found in users collection");
        }
      }

      // If user not found in expected collection, try the other one
      if (!userFound) {
        console.log("🔄 User not found in expected collection, checking alternative...");
        
        if (formData.userType === "student") {
          // Check companies collection for business account
          const companyDoc = await getDoc(doc(db, "companies", user.uid));
          if (companyDoc.exists()) {
            const companyData = companyDoc.data();
            console.log("🔄 Found business account instead:", companyData);
            throw new Error(`This email is registered as a business account. Please login as business.`);
          }
        } else {
          // Check users collection for student account
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const userDocData = userDoc.data();
            if (userDocData.userType === "student") {
              console.log("🔄 Found student account instead:", userDocData);
              throw new Error(`This email is registered as a student account. Please login as student.`);
            }
          }
        }
        
        // If we get here, no account was found in either collection
        await auth.signOut();
        throw new Error("No account found with this email. Please register first.");
      }

      // Step 3: Additional validation - check if userType matches
      if (userData.userType !== formData.userType) {
        console.warn(`⚠️ User type mismatch: Expected ${formData.userType}, found ${userData.userType}`);
        // Show warning but allow login
        setError(`Note: You are logging in as ${userData.userType} (selected: ${formData.userType}).`);
        // Continue with login anyway
      }

      // Step 4: Save complete user data to localStorage
      localStorage.setItem("user", JSON.stringify(userData));
      console.log("💾 User data saved to localStorage");

      // Step 5: Call onLogin callback
      if (onLogin) {
        onLogin(userData);
      }

      console.log("✅ Login process completed successfully");

    } catch (error) {
      console.error("❌ Login error:", error);
      
      let errorMessage = "Login failed. Please try again.";
      
      switch (error.code) {
        case 'auth/user-not-found':
          errorMessage = "No account found with this email. Please register first.";
          break;
        case 'auth/wrong-password':
          errorMessage = "Incorrect password.";
          break;
        case 'auth/invalid-email':
          errorMessage = "Invalid email address.";
          break;
        case 'auth/too-many-requests':
          errorMessage = "Too many failed attempts. Please try again later.";
          break;
        case 'auth/invalid-credential':
          errorMessage = "Invalid email or password.";
          break;
        case 'auth/network-request-failed':
          errorMessage = "Network error. Please check your internet connection.";
          break;
        default:
          // Use custom error message or Firebase error message
          errorMessage = error.message || "Login failed. Please try again.";
      }
      
      setError(errorMessage);
      
      // Clean up: sign out if authentication succeeded but data loading failed
      if (auth.currentUser) {
        try {
          await auth.signOut();
          console.log("🔒 Signed out user after failed data loading");
        } catch (signOutError) {
          console.error("Error signing out:", signOutError);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Quick login buttons for testing
  const handleQuickLogin = (userType) => {
    setFormData(prev => ({ ...prev, userType }));
    // Submit the form after a brief delay
    setTimeout(() => {
      const fakeEvent = { preventDefault: () => {} };
      handleSubmit(fakeEvent);
    }, 100);
  };

  const handleRegisterOption = (userType) => {
    setSelectedUserType(userType);
    if (userType === 'student') {
      setShowStudentRegister(true);
    } else {
      setShowRegister(true);
    }
  };

  if (showStudentRegister) {
    return (
      <StudentRegister 
        onRegister={(userData) => {
          console.log("Student registered:", userData);
          setShowStudentRegister(false);
          // Auto-login after registration
          localStorage.setItem("user", JSON.stringify(userData));
          if (onLogin) onLogin(userData);
        }}
        onSwitchToLogin={() => setShowStudentRegister(false)}
      />
    );
  }

  if (showRegister) {
    return (
      <Register 
        onRegister={(userData) => {
          console.log("Business registered:", userData);
          setShowRegister(false);
          // Auto-login after registration
          localStorage.setItem("user", JSON.stringify(userData));
          if (onLogin) onLogin(userData);
        }}
        onSwitchToLogin={() => setShowRegister(false)}
        userType={selectedUserType}
      />
    );
  }

  if (showRegistrationOptions) {
    return (
      <div className="login-wrapper">
        <div className="login-left">
          <div className="login-content">
            <h2 className="welcome-text">Join as...</h2>
            
            <div className="registration-options">
              <button 
                className="register-option-btn student-btn"
                onClick={() => handleRegisterOption('student')}
              >
                <div className="option-icon">🎓</div>
                <div className="option-text">
                  <h3>Student</h3>
                  <p>Find internships and kickstart your career</p>
                </div>
              </button>
              
              <button 
                className="register-option-btn business-btn"
                onClick={() => handleRegisterOption('business')}
              >
                <div className="option-icon">💼</div>
                <div className="option-text">
                  <h3>Business</h3>
                  <p>Post internships and find talented students</p>
                </div>
              </button>
            </div>

            <p className="back-to-login">
              Already have an account?{" "}
              <span
                className="login-link"
                onClick={() => setShowRegistrationOptions(false)}
              >
                Sign In
              </span>
            </p>
          </div>
        </div>

        <div className="login-right">
          <img src={Logo} alt="Company Logo" className="login-logo" />
        </div>
      </div>
    );
  }

  return (
    <div className="login-wrapper">
      <div className="login-left">
        <div className="login-content">
          <h2 className="welcome-text">Welcome back!</h2>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
                className="form-input"
              />
            </div>

            <div className="user-type-selection">
              <label className="user-type-label">Login as:</label>
              <div className="radio-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="userType"
                    value="student"
                    checked={formData.userType === "student"}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  <span className="radio-custom"></span>
                  <span className="radio-text">🎓 Student</span>
                </label>
                
                <label className="radio-option">
                  <input
                    type="radio"
                    name="userType"
                    value="business"
                    checked={formData.userType === "business"}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  <span className="radio-custom"></span>
                  <span className="radio-text">💼 Business</span>
                </label>
              </div>
            </div>
            
            <button 
              type="submit" 
              className="login-btn"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Login"}
            </button>
          </form>

          {/* Quick Login Help Section */}
          <div className="quick-login-help">
            <p><strong>Trouble logging in?</strong> Try quick login:</p>
            <div className="quick-buttons">
              <button 
                className="quick-btn student-quick"
                onClick={() => handleQuickLogin('student')}
                disabled={loading}
              >
                Try as Student
              </button>
              <button 
                className="quick-btn business-quick"
                onClick={() => handleQuickLogin('business')}
                disabled={loading}
              >
                Try as Business
              </button>
            </div>
          </div>

          <p className="register-text">
            New User?{" "}
            <span
              className="register-link"
              onClick={() => setShowRegistrationOptions(true)}
            >
              Create Account
            </span>
          </p>
        </div>
      </div>

      <div className="login-right">
        <img src={Logo} alt="Company Logo" className="login-logo" />
      </div>
    </div>
  );
};

export default Login;