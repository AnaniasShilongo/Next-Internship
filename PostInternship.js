// src/PostInternship.js
import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { doc, collection, addDoc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import "./PostInternship.css";

const PostInternship = ({ onBack, userData }) => {
  const [formData, setFormData] = useState({
    title: "",
    faculty: "",
    town: "",
    description: "",
    roles: "",
    requirements: "",
    email: "",
    due: "",
  });
  const [loading, setLoading] = useState(false);
  const [companyData, setCompanyData] = useState(null);

  // Fetch company data to get the logo
  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
        const companyRef = doc(db, "companies", userData.uid);
        const companySnapshot = await getDoc(companyRef);
        if (companySnapshot.exists()) {
          setCompanyData(companySnapshot.data());
        }
      } catch (err) {
        console.error("Error fetching company data:", err);
      }
    };

    if (userData?.uid) {
      fetchCompanyData();
    }
  }, [userData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Create internship data with company logo
      const internshipData = {
        title: formData.title,
        faculty: formData.faculty,
        location: formData.town,
        description: formData.description,
        roles: formData.roles.split('\n').filter(role => role.trim() !== ''),
        requirements: formData.requirements.split('\n').filter(req => req.trim() !== ''),
        contactEmail: formData.email,
        dueDate: formData.due,
        companyId: userData.uid,
        companyName: userData.companyName || userData.displayName,
        companyEmail: userData.companyEmail || userData.email,
        // ADD COMPANY LOGO HERE - this is the key fix
        companyLogo: companyData?.logoBase64 || userData.logoBase64 || null,
        createdAt: new Date(),
        status: "active"
      };

      // Add to Firestore in the internships collection
      await addDoc(collection(db, "internships"), internshipData);

      alert("Internship posted successfully!");
      onBack(); // Go back to dashboard
      
    } catch (error) {
      console.error("Error posting internship:", error);
      alert("Failed to post internship. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="post-page">
      {/* NAVBAR */}
      <nav className="post-navbar">
        <h2 className="logo">next<span>Internship.</span></h2>
        <button className="back-btn" onClick={onBack} disabled={loading}>
          <FontAwesomeIcon icon={faArrowLeft} /> Back
        </button>
      </nav>

      {/* HEADER */}
      <header className="post-header">
        <h1>New Post</h1>
        <p>Post new internship opportunities here!</p>
      </header>

      {/* FORM */}
      <form className="post-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Position title*</label>
          <input
            type="text"
            name="title"
            placeholder="e.g. Software Developer"
            value={formData.title}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label>Select Faculty*</label>
          <select
            name="faculty"
            value={formData.faculty}
            onChange={handleChange}
            required
            disabled={loading}
          >
            <option value="">Select Faculty</option>
            <option value="Agri, Engineering & Nat Sci">
              Agri, Engineering & Nat Sci
            </option>
            <option value="Humanities & Social Sciences">
              Humanities & Social Sciences
            </option>
            <option value="Education & Law">Education & Law</option>
            <option value="Economics & Management">Economics & Management</option>
          </select>
        </div>

        <div className="form-group">
          <label>Town*</label>
          <select
            name="town"
            value={formData.town}
            onChange={handleChange}
            required
            disabled={loading}
          >
            <option value="">Select Town</option>
            <option value="Windhoek">Windhoek</option>
            <option value="Swakopmund">Swakopmund</option>
            <option value="Walvis Bay">Walvis Bay</option>
            <option value="Otjiwarongo">Otjiwarongo</option>
          </select>
        </div>

        <div className="form-group">
          <label>Internship Description*</label>
          <textarea
            name="description"
            placeholder="Internship Description"
            value={formData.description}
            onChange={handleChange}
            required
            disabled={loading}
          ></textarea>
        </div>

        <div className="form-group">
          <label>Roles & Responsibilities*</label>
          <textarea
            name="roles"
            placeholder="Enter each role on a new line"
            value={formData.roles}
            onChange={handleChange}
            required
            disabled={loading}
          ></textarea>
          <small>Enter each role on a separate line</small>
        </div>

        <div className="form-group">
          <label>Requirements*</label>
          <textarea
            name="requirements"
            placeholder="Enter each requirement on a new line"
            value={formData.requirements}
            onChange={handleChange}
            required
            disabled={loading}
          ></textarea>
          <small>Enter each requirement on a separate line</small>
        </div>

        <div className="form-group">
          <label>Email*</label>
          <input
            type="email"
            name="email"
            placeholder="email"
            value={formData.email}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label>Due date*</label>
          <input
            type="text"
            name="due"
            placeholder="DD-MM-YYYY"
            value={formData.due}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? "Posting..." : "Submit"}
        </button>
      </form>
    </div>
  );
};

export default PostInternship;