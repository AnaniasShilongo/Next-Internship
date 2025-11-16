// src/StudentRegister.js
import React, { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import "./Register.css";
import "./StudentRegister.css";
import Logo from "./images/Logo.png";

const StudentRegister = ({ onRegister, onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    academicField: "",
    password: "",
    confirmPassword: "",
    skills: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Academic fields with their corresponding skills
  const academicFields = {
    "": { name: "Select your field", skills: [] },
    "Computer Science": {
      skills: [
        "Programming (Python/Java/C++)",
        "Web Development",
        "Database Management",
        "Data Structures & Algorithms",
        "Machine Learning",
        "Software Engineering",
        "Cybersecurity",
        "Mobile App Development",
        "Cloud Computing",
        "DevOps",
        "UI/UX Design",
        "Testing & QA"
      ]
    },
    "Business Administration": {
      skills: [
        "Strategic Planning",
        "Financial Management",
        "Marketing Strategy",
        "Human Resources",
        "Operations Management",
        "Business Analytics",
        "Leadership",
        "Project Management",
        "Negotiation",
        "Market Research",
        "Supply Chain Management",
        "Entrepreneurship"
      ]
    },
    "Education": {
      skills: [
        "Curriculum Development",
        "Classroom Management",
        "Educational Technology",
        "Student Assessment",
        "Lesson Planning",
        "Special Education",
        "Educational Psychology",
        "Teaching Methods",
        "Parent Communication",
        "Educational Research",
        "Classroom Technology",
        "Student Counseling"
      ]
    },
    "Accounting": {
      skills: [
        "Bookkeeping",
        "Financial Reporting",
        "Auditing",
        "Tax Preparation",
        "MS Excel (Advanced)",
        "QuickBooks",
        "Sage Accounting",
        "Budget Analysis",
        "Financial Analysis",
        "Payroll Management",
        "Internal Controls",
        "GAAP Knowledge"
      ]
    },
    "Marketing": {
      skills: [
        "Social Media Management",
        "Content Creation",
        "SEO/SEM",
        "Graphic Design",
        "Copywriting",
        "Market Research",
        "Digital Advertising",
        "Brand Management",
        "Email Marketing",
        "Analytics & Reporting",
        "Influencer Marketing",
        "CRM Tools"
      ]
    },
    "Engineering": {
      skills: [
        "AutoCAD",
        "MATLAB",
        "Technical Drawing",
        "Quality Control",
        "Project Management",
        "CAD/CAM",
        "Structural Analysis",
        "Electrical Systems",
        "Mechanical Design",
        "Thermodynamics",
        "Fluid Mechanics",
        "Engineering Mathematics"
      ]
    },
    "Nursing": {
      skills: [
        "Patient Care",
        "Medical Terminology",
        "Clinical Skills",
        "Emergency Response",
        "Medication Administration",
        "Health Assessment",
        "Patient Education",
        "Medical Records",
        "Infection Control",
        "Vital Signs Monitoring",
        "Nursing Ethics",
        "Healthcare Technology"
      ]
    },
    "Social Work": {
      skills: [
        "Case Management",
        "Counseling",
        "Crisis Intervention",
        "Community Outreach",
        "Social Services",
        "Client Assessment",
        "Group Facilitation",
        "Cultural Competency",
        "Advocacy",
        "Program Development",
        "Family Therapy",
        "Social Policy"
      ]
    },
    "Media Studies": {
      skills: [
        "Video Production",
        "Photography",
        "Journalism",
        "Digital Media",
        "Audio Production",
        "Screenwriting",
        "Media Analysis",
        "Content Strategy",
        "Broadcasting",
        "Social Media",
        "Film Production",
        "Media Ethics"
      ]
    },
    "Tourism & Hospitality": {
      skills: [
        "Customer Service",
        "Event Planning",
        "Hotel Management",
        "Tour Guiding",
        "Travel Planning",
        "Hospitality Management",
        "Food & Beverage",
        "Revenue Management",
        "Tourism Marketing",
        "Cultural Awareness",
        "Reservation Systems",
        "Destination Knowledge"
      ]
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "academicField") {
      // Reset skills when field changes
      setFormData({
        ...formData,
        academicField: value,
        skills: []
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
    setError("");
  };

  const handleSkillChange = (skill) => {
    const currentSkills = formData.skills;
    let updatedSkills;
    
    if (currentSkills.includes(skill)) {
      // Remove skill
      updatedSkills = currentSkills.filter(s => s !== skill);
    } else {
      // Add skill
      updatedSkills = [...currentSkills, skill];
    }
    
    setFormData({
      ...formData,
      skills: updatedSkills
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

    if (!formData.fullName.trim()) {
      setError("Full name is required");
      setLoading(false);
      return;
    }

    if (!formData.email.trim()) {
      setError("Email is required");
      setLoading(false);
      return;
    }

    if (!formData.academicField) {
      setError("Please select your academic field");
      setLoading(false);
      return;
    }

    try {
      console.log("🚀 Starting student registration...");
      
      // 1. Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );
      
      const user = userCredential.user;
      console.log("✅ Firebase Auth completed - UID:", user.uid);

      // 2. Update user profile
      try {
        await updateProfile(user, {
          displayName: formData.fullName.trim(),
        });
        console.log("✅ User profile updated");
      } catch (profileError) {
        console.warn("Could not update profile:", profileError);
      }

      // 3. Save student data to Firestore (keeping same structure)
      const studentData = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        academicField: formData.academicField,
        skills: formData.skills,
        createdAt: new Date(),
        userType: "student",
        status: "active",
        uid: user.uid,
        profileCompleted: true
      };

      // Save to "users" collection as before
      await setDoc(doc(db, "users", user.uid), studentData);
      console.log("✅ Firestore data saved to 'users' collection");

      // 4. Show success message
      alert(`✅ Successfully registered as student: ${formData.fullName}`);
      
      // 5. Call onRegister callback
      if (onRegister) {
        onRegister({
          fullName: formData.fullName,
          email: formData.email,
          academicField: formData.academicField,
          skills: formData.skills,
          uid: user.uid,
          status: "registered",
          userType: "student"
        });
      }

      console.log("✅ Student registration process completed");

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

  const currentFieldSkills = academicFields[formData.academicField]?.skills || [];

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
        <h2 className="register-title">Student Registration</h2>
        <p className="register-subtitle">Create your student account and showcase your skills.</p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="register-form">
          <label>Full Name*</label>
          <input
            type="text"
            name="fullName"
            placeholder="Enter your full name"
            value={formData.fullName}
            onChange={handleChange}
            required
            disabled={loading}
          />

          <label>Email*</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
            disabled={loading}
          />

          <label>Academic Field*</label>
          <select
            name="academicField"
            value={formData.academicField}
            onChange={handleChange}
            required
            disabled={loading}
          >
            {Object.keys(academicFields).map(field => (
              <option key={field} value={field}>
                {academicFields[field].name || field}
              </option>
            ))}
          </select>

          {formData.academicField && currentFieldSkills.length > 0 && (
            <div className="skills-section">
              <label>Select Your Skills ({formData.skills.length} selected)</label>
              <p className="skills-description">
                Choose the skills you have experience with. This will help companies find you.
              </p>
              <div className="skills-grid">
                {currentFieldSkills.map((skill, index) => (
                  <div key={index} className="skill-checkbox">
                    <input
                      type="checkbox"
                      id={`skill-${index}`}
                      checked={formData.skills.includes(skill)}
                      onChange={() => handleSkillChange(skill)}
                      disabled={loading}
                    />
                    <label htmlFor={`skill-${index}`}>{skill}</label>
                  </div>
                ))}
              </div>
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
            {loading ? "Registering..." : "Register as Student"}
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

export default StudentRegister;