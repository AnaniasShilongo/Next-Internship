import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faEnvelope,
  faLock,
  faArrowLeft,
  faSave,
  faTimes
} from "@fortawesome/free-solid-svg-icons";
import Logo from "./images/Logo.png";
import "./EditProfile.css";

const EditProfile = ({ userData, onBack, onSaveProfile }) => {
  const [formData, setFormData] = useState({
    name: userData?.companyName || userData?.displayName || "",
    email: userData?.email || "",
    about: userData?.about || "",
    password: "",
    confirmPassword: ""
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    if (formData.password && formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      setIsLoading(false);
      return;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (onSaveProfile) {
        await onSaveProfile(formData);
      }
      
      alert("Profile updated successfully!");
      onBack();
    } catch (error) {
      alert("Failed to update profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDiscard = () => {
    if (window.confirm("Are you sure you want to discard changes?")) {
      setFormData({
        name: userData?.companyName || userData?.displayName || "",
        email: userData?.email || "",
        about: userData?.about || "",
        password: "",
        confirmPassword: ""
      });
      onBack();
    }
  };

  return (
    <div className="edit-profile-container">
      <nav className="edit-profile-navbar">
        <div className="nav-left">
          <img src={Logo} alt="NextInternship" className="nav-logo" />
          <span className="nav-title">Edit Profile</span>
        </div>
        <button className="back-btn" onClick={onBack}>
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Dashboard
        </button>
      </nav>

      <div className="edit-profile-content">
        <div className="profile-header">
          <h1>Manage your profile</h1>
          <p>Update your company information and preferences</p>
        </div>

        <form className="profile-form" onSubmit={handleSubmit}>
          <div className="form-section">
            <h2 className="section-title">Company Information</h2>
            
            <div className="form-group">
              <label htmlFor="name" className="form-label">
                <FontAwesomeIcon icon={faUser} className="label-icon" />
                Company Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your company name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                <FontAwesomeIcon icon={faEnvelope} className="label-icon" />
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your company email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="about" className="form-label">
                About Your Company
              </label>
              <textarea
                id="about"
                name="about"
                value={formData.about}
                onChange={handleChange}
                className="form-textarea"
                placeholder="Tell us about your company (optional)"
                rows="4"
              />
            </div>
          </div>

          <div className="form-section">
            <h2 className="section-title">Security</h2>
            
            <div className="form-group">
              <label htmlFor="password" className="form-label">
                <FontAwesomeIcon icon={faLock} className="label-icon" />
                New Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter new password (leave blank to keep current)"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                <FontAwesomeIcon icon={faLock} className="label-icon" />
                Confirm New Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="form-input"
                placeholder="Confirm new password"
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="discard-btn"
              onClick={handleDiscard}
              disabled={isLoading}
            >
              <FontAwesomeIcon icon={faTimes} /> Discard Changes
            </button>
            <button
              type="submit"
              className="save-btn"
              disabled={isLoading}
            >
              <FontAwesomeIcon icon={faSave} spin={isLoading} />
              {isLoading ? " Saving..." : " Save Changes"}
            </button>
          </div>
        </form>

        <footer className="edit-profile-footer">
          <p>© 2024 NextInternship. Empowering students to kickstart their careers.</p>
        </footer>
      </div>
    </div>
  );
};

export default EditProfile;