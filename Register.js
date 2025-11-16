import React, { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import "./Register.css";
import Logo from "./images/Logo.png";

const Register = ({ onRegister, onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    companyName: "",
    companyEmail: "",
    password: "",
    confirmPassword: "",
  });
  const [logoBase64, setLogoBase64] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 1 * 1024 * 1024) { // Reduced to 1MB for Firebase compatibility
      setError("Image too large. Please choose image under 1MB.");
      return;
    }

    if (!file.type.startsWith('image/')) {
      setError("Please select a valid image file.");
      return;
    }

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // Compress the image further if needed
        const base64String = reader.result;
        setLogoBase64(base64String);
        setError("");
      };
      reader.onerror = () => {
        setError("Failed to read image file.");
      };
    } catch (error) {
      setError("Failed to process image.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Client-side validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    if (!formData.companyName.trim()) {
      setError("Company name is required");
      setLoading(false);
      return;
    }

    if (!formData.companyEmail.trim()) {
      setError("Company email is required");
      setLoading(false);
      return;
    }

    try {
      console.log("🚀 Starting registration...");
      
      // 1. Create user in Firebase Auth (without logo first)
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.companyEmail,
        formData.password
      );
      
      const user = userCredential.user;
      console.log("✅ Firebase Auth completed - UID:", user.uid);

      // 2. Update user profile with display name only (skip photoURL if logo is too large)
      try {
        await updateProfile(user, {
          displayName: formData.companyName.trim(),
          // Don't set photoURL with base64 to avoid size limits
        });
        console.log("✅ User profile updated (without logo)");
      } catch (profileError) {
        console.warn("Could not update profile with logo, continuing without it:", profileError);
        // Continue even if profile update fails
      }

      // 3. Save company data to Firestore (logo is stored here)
      const companyData = {
        companyName: formData.companyName.trim(),
        companyEmail: formData.companyEmail.trim(),
        logoBase64: logoBase64 || "",
        createdAt: new Date(),
        userType: "business",
        status: "active",
        uid: user.uid
      };

      await setDoc(doc(db, "companies", user.uid), companyData);
      console.log("✅ Firestore data saved");

      // 4. Show success message
      alert(`✅ Successfully registered: ${formData.companyName}`);
      
      // 5. Call onRegister callback
      if (onRegister) {
        onRegister({
          companyName: formData.companyName,
          companyEmail: formData.companyEmail,
          logoBase64: logoBase64,
          uid: user.uid,
          status: "registered"
        });
      }

      console.log("✅ Registration process completed");

    } catch (error) {
      console.error("❌ Registration failed:", error);
      
      let errorMessage = "Registration failed. Please try again.";
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = "This email is already registered. Please use a different email or login.";
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = "Invalid email address.";
      } else if (error.code === 'auth/weak-password') {
        errorMessage = "Password is too weak.";
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = "Network error. Please check your connection.";
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage = "Email/password accounts are not enabled. Please contact support.";
      }
      
      setError(errorMessage);
      
      // If auth user was created but process failed, delete the user
      if (auth.currentUser) {
        try {
          await auth.currentUser.delete();
          console.log("Cleaned up failed registration user");
        } catch (deleteError) {
          console.error("Could not delete user:", deleteError);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const removeLogo = () => {
    setLogoBase64("");
  };

  // Compress image function (optional)
  const compressImage = (base64String, maxWidth = 200, quality = 0.7) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64String;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(base64String); // Return original if compression fails
    });
  };

  return (
    <div className="register-wrapper">
      <div className="register-header">
        <img src={Logo} alt="NextInternship" className="app-logo" />
        <button 
          className="back-btn" 
          onClick={onSwitchToLogin}
          disabled={loading}
        >
          Back to Login
        </button>
      </div>

      <div className="register-container">
        <h2 className="register-title">Company Registration</h2>
        <p className="register-subtitle">Register your company.</p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="register-form">
          <label>Company name*</label>
          <input
            type="text"
            name="companyName"
            placeholder="Company name"
            value={formData.companyName}
            onChange={handleChange}
            required
            disabled={loading}
          />

          <label>Company email*</label>
          <input
            type="email"
            name="companyEmail"
            placeholder="Company email"
            value={formData.companyEmail}
            onChange={handleChange}
            required
            disabled={loading}
          />

          <label>Company Logo (Optional - Max 1MB)</label>
          
          {logoBase64 ? (
            <div className="logo-preview">
              <img src={logoBase64} alt="Logo preview" className="preview-image" />
              <button 
                type="button" 
                onClick={removeLogo} 
                className="remove-logo-btn"
                disabled={loading}
              >
                Remove Logo
              </button>
            </div>
          ) : (
            <div className="logo-upload">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={loading}
              />
              <p className="file-hint">PNG, JPG, JPEG under 1MB</p>
            </div>
          )}

          <label>Password*</label>
          <input
            type="password"
            name="password"
            placeholder="Password (min. 6 characters)"
            value={formData.password}
            onChange={handleChange}
            required
            disabled={loading}
            minLength="6"
          />

          <label>Confirm Password*</label>
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            disabled={loading}
          />

          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register Company"}
          </button>
        </form>

        <div className="login-redirect">
          <p>Already have an account? </p>
          <button 
            onClick={onSwitchToLogin} 
            className="login-link"
            disabled={loading}
          >
            Login here
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;