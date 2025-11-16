import React, { useEffect, useState, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faPlus,
  faRightFromBracket,
  faRefresh,
  faBriefcase,
  faFileAlt,
  faCalendar,
  faMapMarkerAlt,
  faTrash,
  faBuilding,
  faListUl,
  faCheckCircle,
  faTasks,
  faClock,
  faEnvelope,
  faEye,
  faChartLine,
  faDownload,
  faPhone,
  faComments,
  faUsers,
  faCircle,
  faCheckDouble,
  faEnvelopeOpen,
  faRobot,
  faStar,
  faBolt,
  faClipboardList,
  faHourglassHalf,
  faList,
  faTimesCircle,
  faThumbsUp,
  faGraduationCap,
  faLaptopCode,
  faChartBar,
  faBook,
  faBullhorn,
  faCalculator,
  faCogs,
  faHeartbeat,
  faHandsHelping,
  faFilm,
  faUmbrellaBeach
} from "@fortawesome/free-solid-svg-icons";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  deleteDoc,
  updateDoc,
  query,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import Logo from "./images/Logo.png";
import "./BusinessDashboard.css";

const BusinessDashboard = ({ userData, onLogout, onPostInternship, onEditProfile }) => {
  const [companyData, setCompanyData] = useState(null);
  const [internships, setInternships] = useState([]);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [activeTab, setActiveTab] = useState("internships");
  const [deletingApplication, setDeletingApplication] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(null);
  const tooltipTimeoutRef = useRef(null);

  // Academic fields with their corresponding skills (same as student registration)
  const academicFields = {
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
      ],
      icon: faLaptopCode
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
      ],
      icon: faChartBar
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
      ],
      icon: faBook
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
      ],
      icon: faCalculator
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
      ],
      icon: faBullhorn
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
      ],
      icon: faCogs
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
      ],
      icon: faHeartbeat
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
      ],
      icon: faHandsHelping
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
      ],
      icon: faFilm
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
      ],
      icon: faUmbrellaBeach
    }
  };

  // Application status options
  const statusOptions = [
    { value: "received", label: "Received", icon: faEnvelope, color: "#6b7280" },
    { value: "under_review", label: "Under Review", icon: faClipboardList, color: "#3b82f6" },
    { value: "shortlisted", label: "Shortlisted", icon: faList, color: "#f59e0b" },
    { value: "rejected", label: "Rejected", icon: faTimesCircle, color: "#ef4444" },
    { value: "accepted", label: "Accepted", icon: faThumbsUp, color: "#10b981" }
  ];

  // Fetch company details
  const fetchCompanyDetails = async () => {
    try {
      const companyRef = doc(db, "companies", userData.uid);
      const companySnapshot = await getDoc(companyRef);
      
      if (companySnapshot.exists()) {
        setCompanyData(companySnapshot.data());
      } else {
        setCompanyData(userData);
      }
    } catch (err) {
      console.error("Error fetching company details:", err);
      setCompanyData(userData);
    }
  };

  // Fetch internships
  const fetchInternships = async () => {
    try {
      const q = query(
        collection(db, "internships"), 
        where("companyId", "==", userData.uid)
      );
      
      const querySnapshot = await getDocs(q);
      const internshipsData = querySnapshot.docs.map((doc) => ({ 
        id: doc.id, 
        ...doc.data() 
      }));
      
      const sortedInternships = internshipsData.sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt) || new Date(0);
        const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt) || new Date(0);
        return dateB - dateA;
      });
      
      setInternships(sortedInternships);
      
      if (sortedInternships.length > 0) {
        setSelectedInternship(sortedInternships[0]);
      }
    } catch (err) {
      console.error("Error fetching internships:", err);
    }
  };

  // Fetch applications for all company internships
  const fetchApplications = async () => {
    try {
      // Get all internship IDs for this company
      const internshipIds = internships.map(internship => internship.id);
      
      if (internshipIds.length === 0) {
        setApplications([]);
        return;
      }

      // Fetch applications for each internship
      const allApplications = [];
      
      for (const internshipId of internshipIds) {
        const applicationsQuery = query(
          collection(db, "applications"),
          where("internshipId", "==", internshipId)
        );
        
        const applicationsSnapshot = await getDocs(applicationsQuery);
        applicationsSnapshot.forEach((doc) => {
          const applicationData = {
            id: doc.id,
            ...doc.data(),
            internship: internships.find(internship => internship.id === internshipId)
          };
          allApplications.push(applicationData);
        });
      }

      // Sort by AI match score (highest first), then by submission date
      const sortedApplications = allApplications.sort((a, b) => {
        // Sort by AI match score (descending)
        const scoreA = a.matchScore || 0;
        const scoreB = b.matchScore || 0;
        if (scoreB !== scoreA) {
          return scoreB - scoreA;
        }
        // If scores are equal, sort by submission date (newest first)
        const dateA = a.submittedAt?.toDate?.() || new Date(a.submittedAt) || new Date(0);
        const dateB = b.submittedAt?.toDate?.() || new Date(b.submittedAt) || new Date(0);
        return dateB - dateA;
      });

      setApplications(sortedApplications);
    } catch (err) {
      console.error("Error fetching applications:", err);
      setApplications([]);
    }
  };

  // Load data
  const loadData = async () => {
    if (!userData || !userData.uid) {
      setLoading(false);
      return;
    }
    
    try {
      await fetchCompanyDetails();
      await fetchInternships();
      await fetchApplications();
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [userData]);

  // Refresh applications when internships change
  useEffect(() => {
    if (internships.length > 0) {
      fetchApplications();
    }
  }, [internships]);

  // Handle refresh
  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // Handle delete internship
  const handleDeleteInternship = async (internshipId) => {
    if (window.confirm("Are you sure you want to delete this internship posting?")) {
      try {
        await deleteDoc(doc(db, "internships", internshipId));
        
        const updatedInternships = internships.filter(internship => internship.id !== internshipId);
        setInternships(updatedInternships);
        
        if (selectedInternship && selectedInternship.id === internshipId) {
          setSelectedInternship(updatedInternships[0] || null);
        }
        
        alert("Internship deleted successfully!");
      } catch (error) {
        console.error("Error deleting internship:", error);
        alert("Failed to delete internship. Please try again.");
      }
    }
  };

  // Handle delete application
  const handleDeleteApplication = async (applicationId, applicantName) => {
    if (window.confirm(`Are you sure you want to delete the application from ${applicantName}? This action cannot be undone.`)) {
      setDeletingApplication(applicationId);
      try {
        await deleteDoc(doc(db, "applications", applicationId));
        
        // Remove from local state
        setApplications(prevApplications => 
          prevApplications.filter(app => app.id !== applicationId)
        );
        
        alert("Application deleted successfully!");
      } catch (error) {
        console.error("Error deleting application:", error);
        alert("Failed to delete application. Please try again.");
      } finally {
        setDeletingApplication(null);
      }
    }
  };

  // Handle update application status
  const handleUpdateStatus = async (applicationId, newStatus) => {
    setStatusUpdating(applicationId);
    try {
      const applicationRef = doc(db, "applications", applicationId);
      await updateDoc(applicationRef, {
        status: newStatus,
        statusUpdatedAt: new Date()
      });

      // Update local state
      setApplications(prevApplications => 
        prevApplications.map(app => 
          app.id === applicationId 
            ? { 
                ...app, 
                status: newStatus, 
                statusUpdatedAt: new Date() 
              }
            : app
        )
      );
    } catch (error) {
      console.error("Error updating application status:", error);
      alert("Failed to update application status. Please try again.");
    } finally {
      setStatusUpdating(null);
    }
  };

  // Handle download resume from base64 data
  const handleDownloadResume = (application) => {
    if (application.resume && application.resume.base64Data) {
      try {
        // Create a temporary link element
        const link = document.createElement('a');
        link.href = application.resume.base64Data;
        link.download = application.resume.fileName || 'resume.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Mark as viewed after download
        if (!application.viewed) {
          handleMarkAsRead(application.id);
        }
      } catch (error) {
        console.error('Error downloading resume:', error);
        alert('Failed to download resume. Please try again.');
      }
    } else {
      alert("Resume not available for this application.");
    }
  };

  // Handle mark as read/unread
  const handleMarkAsRead = async (applicationId) => {
    try {
      const applicationRef = doc(db, "applications", applicationId);
      await updateDoc(applicationRef, {
        viewed: true,
        viewedAt: new Date()
      });

      // Update local state
      setApplications(prevApplications => 
        prevApplications.map(app => 
          app.id === applicationId 
            ? { ...app, viewed: true, viewedAt: new Date() }
            : app
        )
      );
    } catch (error) {
      console.error("Error updating application status:", error);
    }
  };

  // Handle mark as unread
  const handleMarkAsUnread = async (applicationId) => {
    try {
      const applicationRef = doc(db, "applications", applicationId);
      await updateDoc(applicationRef, {
        viewed: false,
        viewedAt: null
      });

      // Update local state
      setApplications(prevApplications => 
        prevApplications.map(app => 
          app.id === applicationId 
            ? { ...app, viewed: false, viewedAt: null }
            : app
        )
      );
    } catch (error) {
      console.error("Error updating application status:", error);
    }
  };

  // Toggle read status
  const handleToggleReadStatus = async (application) => {
    if (application.viewed) {
      await handleMarkAsUnread(application.id);
    } else {
      await handleMarkAsRead(application.id);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    
    try {
      if (dateString.toDate) {
        return dateString.toDate().toLocaleDateString();
      }
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return "Invalid date";
    }
  };

  // Format time for viewed timestamp
  const formatTime = (dateString) => {
    if (!dateString) return "";
    
    try {
      const date = dateString.toDate ? dateString.toDate() : new Date(dateString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      return "";
    }
  };

  // Get company name for display
  const getCompanyName = () => {
    return companyData?.companyName || userData?.companyName || userData?.displayName || "Your Company";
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

  // Get match level and color - FIXED NULL CHECK
  const getMatchLevel = (score) => {
    if (!score && score !== 0) {
      return { level: "Not Analyzed", color: "#6b7280", icon: faCircle };
    }
    if (score >= 80) return { level: "Excellent", color: "#10b981", icon: faStar };
    if (score >= 60) return { level: "Strong", color: "#3b82f6", icon: faBolt };
    if (score >= 40) return { level: "Good", color: "#f59e0b", icon: faCheckCircle };
    return { level: "Fair", color: "#6b7280", icon: faCircle };
  };

  // Get status info
  const getStatusInfo = (status) => {
    return statusOptions.find(option => option.value === status) || statusOptions[0];
  };

  // Get field icon for internship
  const getFieldIcon = (field) => {
    return academicFields[field]?.icon || faGraduationCap;
  };

  // Get field skills for display
  const getFieldSkills = (field) => {
    return academicFields[field]?.skills || [];
  };

  // Count applications by status
  const getStatusCounts = () => {
    const counts = {
      received: 0,
      under_review: 0,
      shortlisted: 0,
      rejected: 0,
      accepted: 0
    };
    
    applications.forEach(app => {
      const status = app.status || 'received';
      counts[status] = (counts[status] || 0) + 1;
    });
    
    return counts;
  };

  // Count applications by AI analysis status
  const analyzedCount = applications.filter(app => app.aiAnalyzed).length;
  const pendingAnalysis = applications.filter(app => !app.aiAnalyzed && !app.analysisError).length;
  const analysisErrors = applications.filter(app => app.analysisError).length;

  // Tooltip handlers
  const handleMouseEnter = () => {
    if (tooltipTimeoutRef.current) {
      clearTimeout(tooltipTimeoutRef.current);
    }
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    tooltipTimeoutRef.current = setTimeout(() => {
      setShowTooltip(false);
    }, 300);
  };

  const handleProfileClick = () => {
    setShowTooltip(false);
    onEditProfile();
  };

  // Count unread applications
  const unreadCount = applications.filter(app => !app.viewed).length;

  // Get status counts
  const statusCounts = getStatusCounts();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <div>Loading your dashboard...</div>
      </div>
    );
  }

  return (
    <div className="business-dashboard">
      {/* NAVBAR */}
      <nav className="dashboard-navbar">
        <div className="nav-left">
          <img src={Logo} alt="NextInternship" className="nav-logo" />
          <span className="nav-welcome">
            Welcome, {getCompanyName()}
          </span>
        </div>
        <div className="nav-right">
          <button className="refresh-btn" onClick={handleRefresh} disabled={refreshing}>
            <FontAwesomeIcon icon={faRefresh} spin={refreshing} />
            {refreshing ? " Refreshing..." : " Refresh"}
          </button>
          <button className="post-btn-primary" onClick={onPostInternship}>
            <FontAwesomeIcon icon={faPlus} /> Post New Internship
          </button>
          
          {/* Profile Button with Tooltip */}
          <div className="profile-tooltip-container">
            <button 
              className="profile-btn"
              onClick={handleProfileClick}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <FontAwesomeIcon icon={faUser} />
            </button>
            
            {showTooltip && (
              <div className="profile-tooltip">
                <div className="tooltip-arrow"></div>
                <div className="tooltip-content">
                  <strong>Logged in as:</strong>
                  <div>{getCompanyName()}</div>
                  <div className="tooltip-email">{userData?.email}</div>
                  <div className="tooltip-hint">Click to edit profile</div>
                </div>
              </div>
            )}
          </div>

          <button className="logout-btn" onClick={onLogout}>
            <FontAwesomeIcon icon={faRightFromBracket} /> Logout
          </button>
        </div>
      </nav>

      {/* HEADER */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1>{getCompanyName()} Dashboard</h1>
          <p>Manage your internship postings and track applications with AI-powered insights</p>
          <div className="dashboard-stats">
            <div className="stat-card">
              <span className="stat-number">{internships.length}</span>
              <span className="stat-label">Total Postings</span>
            </div>
            <div className="stat-card stat-card-active">
              <span className="stat-number">{internships.length}</span>
              <span className="stat-label">Active</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{applications.length}</span>
              <span className="stat-label">Applications</span>
            </div>
            <div className="stat-card stat-card-ai">
              <span className="stat-number">{analyzedCount}</span>
              <span className="stat-label">AI Analyzed</span>
            </div>
          </div>
        </div>
      </header>

      {/* TAB NAVIGATION */}
      <div className="dashboard-tabs">
        <button 
          className={`tab-button ${activeTab === "internships" ? "active" : ""}`}
          onClick={() => setActiveTab("internships")}
        >
          <FontAwesomeIcon icon={faBriefcase} />
          Internship Postings ({internships.length})
        </button>
        <button 
          className={`tab-button ${activeTab === "applications" ? "active" : ""}`}
          onClick={() => setActiveTab("applications")}
        >
          <FontAwesomeIcon icon={faUsers} />
          Applications ({applications.length})
          {unreadCount > 0 && (
            <span className="unread-badge">{unreadCount}</span>
          )}
        </button>
      </div>

      {/* MAIN CONTENT */}
      <div className="dashboard-body">
        {activeTab === "internships" ? (
          <>
            {/* LEFT COLUMN - Internship List */}
            <div className="sidebar">
              <div className="sidebar-header">
                <h2>Your Internship Postings ({internships.length})</h2>
                <button className="refresh-small-btn" onClick={handleRefresh} disabled={refreshing}>
                  <FontAwesomeIcon icon={faRefresh} spin={refreshing} />
                </button>
              </div>

              {internships.length === 0 ? (
                <div className="no-internships">
                  <div className="no-internships-icon">
                    <FontAwesomeIcon icon={faBriefcase} />
                  </div>
                  <h3>No internships posted yet</h3>
                  <p>Start creating internship opportunities to attract talented students.</p>
                  <button className="create-post-btn" onClick={onPostInternship}>
                    <FontAwesomeIcon icon={faPlus} /> Create Your First Internship Post
                  </button>
                </div>
              ) : (
                <div className="internship-list">
                  {internships.map((internship) => (
                    <div
                      key={internship.id}
                      className={`intern-card ${
                        selectedInternship?.id === internship.id ? "active" : ""
                      }`}
                      onClick={() => setSelectedInternship(internship)}
                    >
                      <div className="intern-info">
                        <div className="company-avatar">
                          {companyData?.logoBase64 ? (
                            <img src={companyData.logoBase64} alt="Company Logo" />
                          ) : (
                            <span className="briefcase-icon">
                              <FontAwesomeIcon icon={faBuilding} />
                            </span>
                          )}
                        </div>
                        <div className="intern-details">
                          <h4>{internship.title || "Untitled Internship"}</h4>
                          <p className="company-name">
                            {getCompanyName()}
                          </p>
                          <div className="meta">
                            <span>
                              <FontAwesomeIcon icon={faMapMarkerAlt} /> {internship.location || "Remote"}
                            </span>
                            {internship.field && (
                              <span>
                                <FontAwesomeIcon icon={getFieldIcon(internship.field)} /> {internship.field}
                              </span>
                            )}
                          </div>
                          <div className="status-badge active">
                            Active
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT COLUMN - Internship Details */}
            <div className="intern-detail">
              {selectedInternship ? (
                <div className="detail-card">
                  <div className="detail-header">
                    <div className="detail-title-section">
                      <h3>{selectedInternship.title || "Untitled Internship"}</h3>
                      <span className="detail-status active">
                        Active
                      </span>
                    </div>
                    <p className="company-name">
                      {getCompanyName()}
                    </p>
                    <div className="internship-meta">
                      <span className="location">
                        <FontAwesomeIcon icon={faMapMarkerAlt} /> {selectedInternship.location || "Remote"}
                      </span>
                      <span className="posted-date">
                        <FontAwesomeIcon icon={faCalendar} /> Posted: {formatDate(selectedInternship.createdAt)}
                      </span>
                      {selectedInternship.field && (
                        <span className="field-info">
                          <FontAwesomeIcon icon={getFieldIcon(selectedInternship.field)} /> 
                          {selectedInternship.field}
                        </span>
                      )}
                      <span className="views">
                        <FontAwesomeIcon icon={faEye} /> {selectedInternship.views || 0} views
                      </span>
                    </div>
                  </div>

                  <div className="detail-sections">
                    {/* Academic Field */}
                    {selectedInternship.field && (
                      <div className="detail-section">
                        <h4>
                          <FontAwesomeIcon icon={faGraduationCap} /> Target Academic Field
                        </h4>
                        <div className="section-content">
                          <div className="field-display">
                            <div className="field-badge">
                              <FontAwesomeIcon icon={getFieldIcon(selectedInternship.field)} />
                              {selectedInternship.field}
                            </div>
                            <div className="field-skills">
                              <h5>Expected Skills for this Field:</h5>
                              <div className="skills-grid">
                                {getFieldSkills(selectedInternship.field).map((skill, index) => (
                                  <span key={index} className="skill-tag">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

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

                    {/* Additional Information */}
                    {(selectedInternship.skills || selectedInternship.internshipType || selectedInternship.duration) && (
                      <div className="detail-section">
                        <h4>
                          <FontAwesomeIcon icon={faBriefcase} /> Additional Information
                        </h4>
                        <div className="additional-info-grid">
                          {selectedInternship.skills && (
                            <div className="info-item">
                              <strong>Skills:</strong>
                              <span>{selectedInternship.skills}</span>
                            </div>
                          )}
                          {selectedInternship.internshipType && (
                            <div className="info-item">
                              <strong>Type:</strong>
                              <span>{selectedInternship.internshipType}</span>
                            </div>
                          )}
                          {selectedInternship.duration && (
                            <div className="info-item">
                              <strong>Duration:</strong>
                              <span>{selectedInternship.duration}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Contact Information */}
                    <div className="detail-section">
                      <h4>
                        <FontAwesomeIcon icon={faEnvelope} /> Contact Information
                      </h4>
                      <div className="section-content">
                        <p>
                          <FontAwesomeIcon icon={faEnvelope} /> {selectedInternship.contactEmail || companyData?.companyEmail || userData?.email || "No contact email provided"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="detail-actions">
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteInternship(selectedInternship.id)}
                    >
                      <FontAwesomeIcon icon={faTrash} /> Delete Post
                    </button>
                  </div>
                </div>
              ) : internships.length > 0 ? (
                <div className="no-selection">
                  <div className="no-selection-icon">
                    <FontAwesomeIcon icon={faFileAlt} />
                  </div>
                  <h3>Select an internship to view details</h3>
                  <p>Choose from the list on the left to see full details and manage the posting.</p>
                </div>
              ) : null}
            </div>
          </>
        ) : (
          /* APPLICATIONS TAB */
          <div className="applications-container">
            <div className="applications-header">
              <h2>Applications Received ({applications.length})</h2>
              <p>Review and manage applications with AI-powered match insights</p>
              
              {/* Application Status Overview */}
              <div className="status-overview">
                <h4>Application Status Overview</h4>
                <div className="status-cards">
                  {statusOptions.map((status) => (
                    <div key={status.value} className="status-card" style={{ borderLeftColor: status.color }}>
                      <div className="status-icon" style={{ color: status.color }}>
                        <FontAwesomeIcon icon={status.icon} />
                      </div>
                      <div className="status-info">
                        <div className="status-count">{statusCounts[status.value] || 0}</div>
                        <div className="status-label">{status.label}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ai-stats">
                <div className="ai-stat">
                  <FontAwesomeIcon icon={faRobot} className="ai-icon" />
                  <span>{analyzedCount} AI Analyzed</span>
                </div>
                {pendingAnalysis > 0 && (
                  <div className="ai-stat pending">
                    <FontAwesomeIcon icon={faClock} />
                    <span>{pendingAnalysis} Pending</span>
                  </div>
                )}
                {unreadCount > 0 && (
                  <div className="unread-notice">
                    <FontAwesomeIcon icon={faCircle} className="pulse" />
                    {unreadCount} unread application{unreadCount !== 1 ? 's' : ''}
                  </div>
                )}
              </div>
            </div>

            {applications.length === 0 ? (
              <div className="no-applications">
                <div className="no-applications-icon">
                  <FontAwesomeIcon icon={faUsers} />
                </div>
                <h3>No applications yet</h3>
                <p>Applications will appear here when students apply to your internships.</p>
                <button className="create-post-btn" onClick={() => setActiveTab("internships")}>
                  <FontAwesomeIcon icon={faPlus} /> Create Internship Post
                </button>
              </div>
            ) : (
              <div className="applications-list">
                {applications.map((application) => {
                  // FIXED: Proper null checking for matchScore
                  const matchInfo = application.matchScore !== null && application.matchScore !== undefined 
                    ? getMatchLevel(application.matchScore)
                    : getMatchLevel(null);
                  
                  const statusInfo = getStatusInfo(application.status || 'received');
                  
                  return (
                    <div 
                      key={application.id} 
                      className={`application-card ${application.viewed ? 'viewed' : 'unread'} ${
                        application.matchScore >= 80 ? 'highlighted' : ''
                      }`}
                    >
                      <div className="application-header">
                        <div className="applicant-info">
                          <div className="applicant-name-section">
                            <h3>{application.fullName}</h3>
                            {!application.viewed && (
                              <span className="new-badge">NEW</span>
                            )}
                            {application.matchScore >= 80 && (
                              <span className="top-match-badge">
                                <FontAwesomeIcon icon={faStar} />
                                Top Match
                              </span>
                            )}
                          </div>
                          <p className="applicant-email">{application.email}</p>
                          <div className="application-meta">
                            <span>
                              <FontAwesomeIcon icon={faPhone} /> {application.phoneNumber}
                            </span>
                            <span>
                              <FontAwesomeIcon icon={faCalendar} /> Applied: {formatDate(application.submittedAt)}
                            </span>
                            <span>
                              <FontAwesomeIcon icon={faBriefcase} /> {application.internship?.title}
                            </span>
                            {application.academicField && (
                              <span>
                                <FontAwesomeIcon icon={faGraduationCap} /> {application.academicField}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {/* Field Match Indicator */}
                        {application.internship?.field && application.academicField && (
                          <div className="field-match-section">
                            <div className={`field-match-badge ${
                              application.internship.field === application.academicField ? 'exact-match' : 'related-match'
                            }`}>
                              <FontAwesomeIcon icon={getFieldIcon(application.academicField)} />
                              {application.internship.field === application.academicField ? 'Exact Field Match' : 'Related Field'}
                            </div>
                          </div>
                        )}
                        
                        {/* Application Status Selector */}
                        <div className="application-status-section">
                          <div className="status-selector">
                            <label>Application Status:</label>
                            <div className="status-dropdown">
                              <select
                                value={application.status || 'received'}
                                onChange={(e) => handleUpdateStatus(application.id, e.target.value)}
                                disabled={statusUpdating === application.id}
                                style={{ color: statusInfo.color, borderColor: statusInfo.color }}
                              >
                                {statusOptions.map((option) => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                              {statusUpdating === application.id ? (
                                <FontAwesomeIcon icon={faRefresh} spin className="status-updating-icon" />
                              ) : (
                                <FontAwesomeIcon icon={statusInfo.icon} className="status-icon" style={{ color: statusInfo.color }} />
                              )}
                            </div>
                          </div>
                          <div className="current-status" style={{ color: statusInfo.color }}>
                            <FontAwesomeIcon icon={statusInfo.icon} />
                            Current: {statusInfo.label}
                          </div>
                        </div>
                        
                        {/* AI Match Score Display - FIXED NULL HANDLING */}
                        {application.aiAnalyzed && application.matchScore !== null && application.matchScore !== undefined && (
                          <div className="ai-match-section">
                            <div 
                              className="match-score-circle"
                              style={{ 
                                '--match-color': matchInfo.color,
                                '--match-percentage': `${application.matchScore}%`
                              }}
                            >
                              <span className="score-value">{application.matchScore}%</span>
                            </div>
                            <div className="match-info">
                              <div className="match-level" style={{ color: matchInfo.color }}>
                                <FontAwesomeIcon icon={matchInfo.icon} />
                                {matchInfo.level} Match
                              </div>
                              <div className="match-details">
                                AI-Powered Analysis
                              </div>
                            </div>
                          </div>
                        )}

                        {!application.aiAnalyzed && !application.analysisError && (
                          <div className="ai-pending-section">
                            <div className="pending-analysis">
                              <FontAwesomeIcon icon={faClock} spin />
                              <span>AI Analysis Pending</span>
                            </div>
                          </div>
                        )}

                        {application.analysisError && (
                          <div className="ai-error-section">
                            <div className="analysis-error">
                              <FontAwesomeIcon icon={faCircle} />
                              <span>Analysis Failed</span>
                            </div>
                          </div>
                        )}

                        <div className="application-actions">
                          <button 
                            className="download-btn"
                            onClick={() => handleDownloadResume(application)}
                            title="Download Resume"
                          >
                            <FontAwesomeIcon icon={faDownload} /> Resume
                          </button>
                          <button 
                            className={`read-status-btn ${application.viewed ? 'viewed' : 'unread'}`}
                            onClick={() => handleToggleReadStatus(application)}
                            title={application.viewed ? "Mark as unread" : "Mark as read"}
                          >
                            <FontAwesomeIcon icon={application.viewed ? faCheckDouble : faEnvelope} />
                            {application.viewed ? " Read" : " Unread"}
                          </button>
                          <button 
                            className="delete-app-btn"
                            onClick={() => handleDeleteApplication(application.id, application.fullName)}
                            disabled={deletingApplication === application.id}
                            title="Delete Application"
                          >
                            <FontAwesomeIcon 
                              icon={deletingApplication === application.id ? faRefresh : faTrash} 
                              spin={deletingApplication === application.id}
                            />
                            {deletingApplication === application.id ? " Deleting..." : " Delete"}
                          </button>
                        </div>
                      </div>

                      {/* Academic Field Information */}
                      {application.academicField && (
                        <div className="academic-info-section">
                          <h4>
                            <FontAwesomeIcon icon={faGraduationCap} /> Academic Background
                          </h4>
                          <div className="academic-details">
                            <div className="field-match-info">
                              <strong>Student's Field:</strong>
                              <span className="student-field">
                                <FontAwesomeIcon icon={getFieldIcon(application.academicField)} />
                                {application.academicField}
                              </span>
                            </div>
                            {application.internship?.field && (
                              <div className="field-match-info">
                                <strong>Internship Field:</strong>
                                <span className="internship-field">
                                  <FontAwesomeIcon icon={getFieldIcon(application.internship.field)} />
                                  {application.internship.field}
                                </span>
                              </div>
                            )}
                            {application.skills && application.skills.length > 0 && (
                              <div className="student-skills">
                                <strong>Student's Skills:</strong>
                                <div className="skills-list">
                                  {application.skills.slice(0, 6).map((skill, index) => (
                                    <span key={index} className="skill-tag student-skill">
                                      {skill}
                                    </span>
                                  ))}
                                  {application.skills.length > 6 && (
                                    <span className="skill-tag-more">
                                      +{application.skills.length - 6} more
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* AI Analysis Details */}
                      {application.aiAnalyzed && application.matchScore !== null && application.matchScore !== undefined && (
                        <div className="ai-analysis-details">
                          <div className="ai-details-grid">
                            {application.strengths && application.strengths.length > 0 && (
                              <div className="strengths-section">
                                <h4>
                                  <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#10b981' }} />
                                  Key Strengths
                                </h4>
                                <div className="skills-list">
                                  {application.strengths.slice(0, 5).map((strength, index) => (
                                    <span key={index} className="skill-tag strength">
                                      {strength}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {application.weaknesses && application.weaknesses.length > 0 && (
                              <div className="weaknesses-section">
                                <h4>
                                  <FontAwesomeIcon icon={faCircle} style={{ color: '#ef4444' }} />
                                  Areas to Consider
                                </h4>
                                <div className="skills-list">
                                  {application.weaknesses.slice(0, 3).map((weakness, index) => (
                                    <span key={index} className="skill-tag weakness">
                                      {weakness}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {application.message && (
                        <div className="application-message">
                          <h4>Cover Letter / Message:</h4>
                          <div className="message-content">
                            {application.message}
                          </div>
                        </div>
                      )}

                      <div className="application-footer">
                        <div className="status-info">
                          <span className={`application-status ${application.viewed ? 'viewed' : 'new'}`}>
                            <FontAwesomeIcon icon={application.viewed ? faCheckCircle : faClock} />
                            {application.viewed ? ` Viewed ${formatTime(application.viewedAt)}` : ' New Application'}
                          </span>
                          {application.resume && (
                            <span className="resume-info">
                              <FontAwesomeIcon icon={faFileAlt} />
                              {application.resume.fileName} ({(application.resume.fileSize / 1024).toFixed(1)} KB)
                            </span>
                          )}
                          {application.aiAnalyzed && (
                            <span className="ai-timestamp">
                              <FontAwesomeIcon icon={faRobot} />
                              AI Analyzed
                            </span>
                          )}
                          {application.statusUpdatedAt && (
                            <span className="status-timestamp">
                              <FontAwesomeIcon icon={statusInfo.icon} style={{ color: statusInfo.color }} />
                              Status updated: {formatDate(application.statusUpdatedAt)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <footer className="dashboard-footer">
        <p>© 2024 NextInternship. Empowering students to kickstart their careers with AI-powered matching.</p>
      </footer>
    </div>
  );
};

export default BusinessDashboard;