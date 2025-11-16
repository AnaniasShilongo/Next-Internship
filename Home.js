import React, { useState, useEffect } from "react";
import "./Home.css";
import Logo from "./images/Logo.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faUser, 
  faSearch, 
  faBookmark, 
  faShare, 
  faBriefcase,
  faMapMarkerAlt,
  faCalendar,
  faFileAlt,
  faTasks,
  faListUl,
  faEnvelope,
  faCheckCircle
} from "@fortawesome/free-solid-svg-icons";
import { db } from "./firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";

const Home = ({ onNavigate, onProfileClick, userData, onLogout }) => {
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("All Locations");
  const [facultyFilter, setFacultyFilter] = useState("All Faculties");
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInternships();
  }, []);

  const loadInternships = async () => {
    try {
      const internshipsQuery = query(
        collection(db, "internships"),
        orderBy("createdAt", "desc")
      );
      
      const querySnapshot = await getDocs(internshipsQuery);
      const internshipsData = [];
      
      querySnapshot.forEach((doc) => {
        internshipsData.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      setInternships(internshipsData);
      if (internshipsData.length > 0) {
        setSelectedInternship(internshipsData[0]);
      }
    } catch (error) {
      console.error("Error loading internships:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filter internships based on search and filters
  const filteredInternships = internships.filter(internship => {
    const matchesSearch = internship.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         internship.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         internship.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLocation = locationFilter === "All Locations" || internship.location === locationFilter;
    const matchesFaculty = facultyFilter === "All Faculties" || internship.faculty === facultyFilter;
    
    return matchesSearch && matchesLocation && matchesFaculty;
  });

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    if (filteredInternships.length > 0) {
      setSelectedInternship(filteredInternships[0]);
    }
  };

  const handleLocationChange = (e) => {
    setLocationFilter(e.target.value);
    if (filteredInternships.length > 0) {
      setSelectedInternship(filteredInternships[0]);
    }
  };

  const handleFacultyChange = (e) => {
    setFacultyFilter(e.target.value);
    if (filteredInternships.length > 0) {
      setSelectedInternship(filteredInternships[0]);
    }
  };

  const handleApply = () => {
    if (selectedInternship) {
      if (userData) {
        alert(`🎉 Applying for ${selectedInternship.title} at ${selectedInternship.companyName}`);
      } else {
        setShowLoginPrompt(true);
      }
    }
  };

  const handleLoginConfirm = () => {
    setShowLoginPrompt(false);
    onProfileClick();
  };

  const handleLoginCancel = () => {
    setShowLoginPrompt(false);
  };

  const handleResumesClick = (e) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate('resumes');
    }
  };

  const handleSaveForLater = () => {
    if (selectedInternship) {
      alert(`💾 Saved ${selectedInternship.title} at ${selectedInternship.companyName} for later`);
    }
  };

  const handleShare = () => {
    if (selectedInternship) {
      alert(`📤 Sharing ${selectedInternship.title} at ${selectedInternship.companyName}`);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setLocationFilter("All Locations");
    setFacultyFilter("All Faculties");
    if (filteredInternships.length > 0) {
      setSelectedInternship(filteredInternships[0]);
    }
  };

  // Simple date display - just show the date as entered
  const displayDate = (dateString) => {
    if (!dateString) return "Not specified";
    
    // If it's a Firestore timestamp, convert it
    if (dateString.toDate) {
      return dateString.toDate().toLocaleDateString();
    }
    
    // If it's already a string, just return it as is
    return dateString;
  };

  // Helper function to render list items from text
  const renderListItems = (text) => {
    if (!text) return <p className="no-data">No information provided.</p>;
    
    let items = [];
    if (Array.isArray(text)) {
      items = text.filter(item => item.trim());
    } else {
      items = text.split('\n').filter(item => item.trim());
    }
    
    if (items.length === 0) return <p className="no-data">No information provided.</p>;
    
    return (
      <ul className="detail-list">
        {items.map((item, index) => (
          <li key={index} className="detail-list-item">
            <FontAwesomeIcon icon={faCheckCircle} className="list-icon" />
            <span>{item.trim()}</span>
          </li>
        ))}
      </ul>
    );
  };

  if (loading) {
    return (
      <div className="home-loading">
        <div className="loading-spinner"></div>
        <div>Loading internships...</div>
      </div>
    );
  }

  return (
    <div className="home-container">
      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="login-prompt-overlay">
          <div className="login-prompt-modal">
            <div className="login-prompt-header">
              <h3>Sign In Required</h3>
            </div>
            <div className="login-prompt-body">
              <p>You need to sign in or create an account to apply for internships.</p>
              <p>This helps us keep your application process secure and organized.</p>
            </div>
            <div className="login-prompt-actions">
              <button className="login-prompt-cancel" onClick={handleLoginCancel}>
                Cancel
              </button>
              <button className="login-prompt-confirm" onClick={handleLoginConfirm}>
                Sign In / Register
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="header">
        <div className="logo">
          <img src={Logo} alt="NextInternship" />
        </div>
        <nav className="nav-menu">
          <a href="#internships" className="active">Internships</a>
          <a href="#resumes" onClick={handleResumesClick}>Resumes</a>
          {userData ? (
            <div className="user-menu">
              <span className="user-greeting">
                Welcome, {userData.fullName || userData.displayName || 'User'}!
              </span>
              <button className="logout-btn" onClick={onLogout}>
                Logout
              </button>
            </div>
          ) : (
            <button className="profile-btn" onClick={onProfileClick}>
              <div className="icon-circle">
                <FontAwesomeIcon icon={faUser} className="user-icon" />
              </div>
            </button>
          )}
        </nav>
        <button className="mobile-menu-btn">
          <span className="menu-icon"></span>
        </button>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h2>Find Your Dream Internship</h2>
          <p>Browse through our curated listings and kickstart your career</p>
        </div>
      </section>

      {/* Search & Filters */}
      <div className="search-filter">
        <div className="search-box">
          <input 
            type="text" 
            placeholder="Search internships..." 
            value={searchTerm}
            onChange={handleSearch}
          />
          <button className="search-btn">
            <FontAwesomeIcon icon={faSearch} />
          </button>
        </div>
        <select 
          className="filter-select" 
          value={locationFilter}
          onChange={handleLocationChange}
        >
          <option>All Locations</option>
          <option>Windhoek</option>
          <option>Swakopmund</option>
          <option>Walvis Bay</option>
          <option>Otjiwarongo</option>
          <option>Oshakati</option>
          <option>Rundu</option>
        </select>
        <select 
          className="filter-select" 
          value={facultyFilter}
          onChange={handleFacultyChange}
        >
          <option>All Faculties</option>
          <option>Faculty: Agri, Engineering & Nat Sci</option>
          <option>Faculty: Commerce, Mgmt & Law</option>
          <option>Faculty: Education & Human Sci</option>
          <option>Faculty: Health Sciences & Vet Med</option>
        </select>
        {(searchTerm || locationFilter !== "All Locations" || facultyFilter !== "All Faculties") && (
          <button className="clear-filters-btn" onClick={clearFilters}>
            Clear Filters
          </button>
        )}
      </div>

      {/* Main Content - Dashboard Style */}
      <div className="dashboard-body">
        {/* Left Column - Internship List */}
        <div className="sidebar">
          <div className="sidebar-header">
            <h2>Available Internships ({filteredInternships.length})</h2>
          </div>

          {filteredInternships.length === 0 ? (
            <div className="no-internships">
              <div className="no-internships-icon">
                <FontAwesomeIcon icon={faBriefcase} />
              </div>
              <h3>No internships found</h3>
              <p>Try adjusting your search criteria or check back later for new opportunities.</p>
              <button className="clear-filters-btn" onClick={clearFilters}>
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="internship-list">
              {filteredInternships.map((internship) => (
                <div
                  key={internship.id}
                  className={`intern-card ${
                    selectedInternship?.id === internship.id ? "active" : ""
                  }`}
                  onClick={() => setSelectedInternship(internship)}
                >
                  <div className="logo-card">
                    {internship.companyLogo ? (
                      <img 
                        src={internship.companyLogo} 
                        alt={`${internship.companyName} logo`}
                        className="company-logo-large"
                      />
                    ) : (
                      <div className="logo-placeholder">
                        <FontAwesomeIcon icon={faBriefcase} />
                      </div>
                    )}
                    <div className="logo-card-title">
                      <h4>{internship.title || "Untitled Internship"}</h4>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column - Internship Details */}
        <div className="intern-detail">
          {selectedInternship ? (
            <div className="detail-card">
              <div className="detail-header">
                <div className="detail-title-section">
                  <h3>{selectedInternship.title || "Untitled Internship"}</h3>
                  <button className="apply-btn-top" onClick={handleApply}>
                    Apply Now ↗
                  </button>
                </div>
                <p className="company-name">
                  {selectedInternship.companyName}
                </p>
                <div className="internship-meta">
                  <span className="location">
                    <FontAwesomeIcon icon={faMapMarkerAlt} /> {selectedInternship.location || "Remote"}
                  </span>
                  <span className="posted-date">
                    <FontAwesomeIcon icon={faCalendar} /> Due date: {displayDate(selectedInternship.dueDate)}
                  </span>
                </div>
              </div>

              <div className="detail-sections">
                {/* Internship Description */}
                <div className="detail-section">
                  <h4>
                    <FontAwesomeIcon icon={faFileAlt} /> Internship Description
                  </h4>
                  <div className="section-content">
                    {selectedInternship.description ? (
                      <p>{selectedInternship.description}</p>
                    ) : (
                      <p className="no-data">No description provided.</p>
                    )}
                  </div>
                </div>

                {/* Roles & Responsibilities */}
                <div className="detail-section">
                  <h4>
                    <FontAwesomeIcon icon={faTasks} /> Roles & Responsibilities
                  </h4>
                  <div className="section-content">
                    {renderListItems(selectedInternship.roles || selectedInternship.responsibilities)}
                  </div>
                </div>

                {/* Requirements */}
                <div className="detail-section">
                  <h4>
                    <FontAwesomeIcon icon={faListUl} /> Requirements
                  </h4>
                  <div className="section-content">
                    {renderListItems(selectedInternship.requirements)}
                  </div>
                </div>

                {/* Contact Information */}
                <div className="detail-section">
                  <h4>
                    <FontAwesomeIcon icon={faEnvelope} /> Contact Information
                  </h4>
                  <div className="section-content">
                    <p>
                      <FontAwesomeIcon icon={faEnvelope} /> {selectedInternship.contactEmail || "No contact email provided"}
                    </p>
                  </div>
                </div>
              </div>

              
            </div>
          ) : filteredInternships.length > 0 ? (
            <div className="no-selection">
              <div className="no-selection-icon">
                <FontAwesomeIcon icon={faFileAlt} />
              </div>
              <h3>Select an internship to view details</h3>
              <p>Choose from the list on the left to see full details and requirements.</p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Footer */}
      <footer className="dashboard-footer">
        <p>© 2024 NextInternship. Empowering students to kickstart their careers.</p>
      </footer>
    </div>
  );
};

export default Home;