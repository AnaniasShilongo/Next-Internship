// src/StudentDashboard.js
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faUser, 
  faRightFromBracket, 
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
  faCheckCircle,
  faClipboardList,
  faHourglassHalf,
  faList,
  faTimesCircle,
  faThumbsUp,
  faEnvelopeOpen,
  faEye,
  faClock,
  faSync,
  faTrash,
  faStar,
  faBolt,
  faRobot,
  faGraduationCap,
  faFire,
  faEdit,
  faPlus,
  faDownload,
  faExternalLinkAlt,
  faCamera,
  faUserEdit,
  faIdCard,
  faPaperclip,
  faSave,
  faTimes,
  faLink,
  faGlobe,
  faPhone,
  faUpload
} from "@fortawesome/free-solid-svg-icons";

import { faLinkedin, faGithub, faTwitter } from "@fortawesome/free-brands-svg-icons";

import { db, storage } from "./firebase";
import { 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  where, 
  doc as firestoreDoc, 
  getDoc, 
  deleteDoc,
  updateDoc,
  setDoc
} from "firebase/firestore";
import { ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";

import Logo from "./images/Logo.png";
import ApplyPage from "./ApplyPage";
import "./StudentDashboard.css";

// Separate Profile Modal Component to prevent main component re-renders
const ProfileModal = React.memo(({ 
  userData,
  studentProfile: initialProfile,
  myApplications,
  onSave,
  onClose 
}) => {
  const [editingProfile, setEditingProfile] = useState(false);
  const [studentProfile, setStudentProfile] = useState(initialProfile);
  const [tempProfile, setTempProfile] = useState(initialProfile);
  const [newSkill, setNewSkill] = useState("");
  const [uploadingCV, setUploadingCV] = useState(false);
  const [uploadingProfilePicture, setUploadingProfilePicture] = useState(false);
  const [skillTimeout, setSkillTimeout] = useState(null);

  // Academic fields with their corresponding skills
  const academicFields = useMemo(() => ({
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
    }
  }), []);

  // Handle input changes locally
  const handleInputChange = useCallback((field, value) => {
    setTempProfile(prev => ({ ...prev, [field]: value }));
  }, []);

  // Handle immediate updates
  const handleImmediateProfileUpdate = useCallback((updates) => {
    setStudentProfile(prev => ({ ...prev, ...updates }));
    setTempProfile(prev => ({ ...prev, ...updates }));
  }, []);

  // Handle CV upload
  const handleCVUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setUploadingCV(true);
    try {
      const cvRef = storageRef(storage, `cvs/${userData.uid}/${file.name}`);
      await uploadBytes(cvRef, file);
      const downloadURL = await getDownloadURL(cvRef);
      
      handleImmediateProfileUpdate({
        cvUrl: downloadURL,
        cvFileName: file.name
      });
    } catch (error) {
      console.error("Error uploading CV:", error);
      alert("Error uploading CV. Please try again.");
    } finally {
      setUploadingCV(false);
    }
  };

  // Handle profile picture upload
  const handleProfilePictureUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('File size must be less than 2MB');
      return;
    }

    setUploadingProfilePicture(true);
    try {
      const profilePicRef = storageRef(storage, `profile-pictures/${userData.uid}/${file.name}`);
      await uploadBytes(profilePicRef, file);
      const downloadURL = await getDownloadURL(profilePicRef);
      
      handleImmediateProfileUpdate({
        profilePicture: downloadURL
      });
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      alert("Error uploading profile picture. Please try again.");
    } finally {
      setUploadingProfilePicture(false);
    }
  };

  // Add new skill
  const handleAddSkill = useCallback(() => {
    if (newSkill.trim() && !studentProfile.skills.includes(newSkill.trim())) {
      if (skillTimeout) clearTimeout(skillTimeout);
      
      const timeout = setTimeout(() => {
        handleImmediateProfileUpdate({
          skills: [...studentProfile.skills, newSkill.trim()]
        });
        setNewSkill("");
      }, 150);
      
      setSkillTimeout(timeout);
    }
  }, [newSkill, studentProfile.skills, skillTimeout, handleImmediateProfileUpdate]);

  // Remove skill
  const handleRemoveSkill = useCallback((skillToRemove) => {
    handleImmediateProfileUpdate({
      skills: studentProfile.skills.filter(skill => skill !== skillToRemove)
    });
  }, [studentProfile.skills, handleImmediateProfileUpdate]);

  // Handle skill input key press
  const handleSkillKeyPress = useCallback((e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  }, [handleAddSkill]);

  // Save profile
  const handleSaveProfile = async () => {
    if (!userData?.uid) return;
    
    try {
      const studentRef = firestoreDoc(db, "students", userData.uid);
      await setDoc(studentRef, studentProfile, { merge: true });
      
      onSave(studentProfile.skills, studentProfile.academicField);
      setEditingProfile(false);
      alert("Profile saved successfully!");
    } catch (error) {
      console.error("Error saving student profile:", error);
      alert("Error saving profile. Please try again.");
    }
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (skillTimeout) clearTimeout(skillTimeout);
    };
  }, [skillTimeout]);

  // Optimized Input Component - FIXED (no stopPropagation)
  const ModalInput = React.memo(({ value, onChange, placeholder, type = "text", className }) => (
    <input
      type={type}
      className={className}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
    />
  ));

  const ModalTextarea = React.memo(({ value, onChange, placeholder, className, rows = 3 }) => (
    <textarea
      className={className}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      rows={rows}
    />
  ));

  return (
    <div className="student-profile-modal-overlay" onClick={onClose}>
      <div className="student-profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="student-profile-modal-header">
          <h2>
            <FontAwesomeIcon icon={faUserEdit} />
            Student Profile & Portfolio
          </h2>
          <div className="student-profile-modal-actions">
            {editingProfile ? (
              <>
                <button 
                  className="student-profile-save-btn"
                  onClick={handleSaveProfile}
                >
                  <FontAwesomeIcon icon={faSave} /> Save
                </button>
                <button 
                  className="student-profile-cancel-btn"
                  onClick={() => setEditingProfile(false)}
                >
                  <FontAwesomeIcon icon={faTimes} /> Cancel
                </button>
              </>
            ) : (
              <button 
                className="student-profile-edit-btn"
                onClick={() => setEditingProfile(true)}
              >
                <FontAwesomeIcon icon={faEdit} /> Edit Profile
              </button>
            )}
            <button 
              className="student-profile-close-btn"
              onClick={onClose}
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>
        </div>

        <div className="student-profile-content">
          {/* Profile Header */}
          <div className="student-profile-header">
            <div className="student-profile-picture-section">
              <div className="student-profile-picture">
                {studentProfile.profilePicture ? (
                  <img src={studentProfile.profilePicture} alt="Profile" />
                ) : (
                  <div className="student-profile-picture-placeholder">
                    <FontAwesomeIcon icon={faUser} />
                  </div>
                )}
                {editingProfile && (
                  <label className="student-profile-picture-upload">
                    <FontAwesomeIcon icon={faCamera} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureUpload}
                      disabled={uploadingProfilePicture}
                    />
                    {uploadingProfilePicture ? "Uploading..." : "Change Photo"}
                  </label>
                )}
              </div>
            </div>
            
            <div className="student-profile-basic-info">
              {editingProfile ? (
                <>
                  <ModalInput
                    type="text"
                    className="student-profile-input"
                    placeholder="Full Name"
                    value={tempProfile.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                  />
                  <ModalInput
                    type="email"
                    className="student-profile-input"
                    placeholder="Email"
                    value={tempProfile.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                  />
                </>
              ) : (
                <>
                  <h3>{studentProfile.fullName || "Your Name"}</h3>
                  <p className="student-profile-email">{studentProfile.email}</p>
                </>
              )}
              
              {editingProfile ? (
                <ModalTextarea
                  className="student-profile-textarea"
                  placeholder="Write a short bio about yourself..."
                  value={tempProfile.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  rows="3"
                />
              ) : (
                <p className="student-profile-bio">
                  {studentProfile.bio || "No bio provided."}
                </p>
              )}
            </div>
          </div>

          {/* Academic Information */}
          <div className="student-profile-section">
            <h4>
              <FontAwesomeIcon icon={faGraduationCap} />
              Academic Information
            </h4>
            <div className="student-profile-grid">
              <div className="student-profile-field">
                <label>Academic Field</label>
                {editingProfile ? (
                  <select
                    value={tempProfile.academicField}
                    onChange={(e) => handleInputChange('academicField', e.target.value)}
                    className="student-profile-select"
                  >
                    <option value="">Select your field</option>
                    {Object.keys(academicFields).map(field => (
                      <option key={field} value={field}>{field}</option>
                    ))}
                  </select>
                ) : (
                  <p>{studentProfile.academicField || "Not specified"}</p>
                )}
              </div>
              
              <div className="student-profile-field">
                <label>Education Level</label>
                {editingProfile ? (
                  <ModalInput
                    type="text"
                    value={tempProfile.education}
                    onChange={(e) => handleInputChange('education', e.target.value)}
                    className="student-profile-input"
                    placeholder="e.g., Bachelor's Degree"
                  />
                ) : (
                  <p>{studentProfile.education || "Not specified"}</p>
                )}
              </div>
              
              <div className="student-profile-field">
                <label>Year of Study</label>
                {editingProfile ? (
                  <ModalInput
                    type="text"
                    value={tempProfile.yearOfStudy}
                    onChange={(e) => handleInputChange('yearOfStudy', e.target.value)}
                    className="student-profile-input"
                    placeholder="e.g., 3rd Year"
                  />
                ) : (
                  <p>{studentProfile.yearOfStudy || "Not specified"}</p>
                )}
              </div>
            </div>
          </div>

          {/* Skills Section */}
          <div className="student-profile-section">
            <h4>
              <FontAwesomeIcon icon={faCheckCircle} />
              Skills & Competencies
            </h4>
            {editingProfile ? (
              <div className="student-skills-edit">
                <div className="student-add-skill">
                  <ModalInput
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add a skill..."
                    className="student-skill-input"
                    onKeyPress={handleSkillKeyPress}
                  />
                  <button onClick={handleAddSkill} className="student-add-skill-btn">
                    <FontAwesomeIcon icon={faPlus} />
                  </button>
                </div>
                <div className="student-skills-list">
                  {studentProfile.skills.map((skill, index) => (
                    <span key={index} className="student-skill-tag">
                      {skill}
                      <button onClick={() => handleRemoveSkill(skill)}>
                        <FontAwesomeIcon icon={faTimes} />
                      </button>
                    </span>
                  ))}
                </div>
                {studentProfile.academicField && academicFields[studentProfile.academicField] && (
                  <div className="student-field-suggestions">
                    <p>Suggested skills for {studentProfile.academicField}:</p>
                    <div className="student-suggested-skills">
                      {academicFields[studentProfile.academicField].skills.slice(0, 6).map((skill, index) => (
                        <button
                          key={index}
                          onClick={() => {
                            if (!studentProfile.skills.includes(skill)) {
                              handleImmediateProfileUpdate({
                                skills: [...studentProfile.skills, skill]
                              });
                            }
                          }}
                          className="student-suggested-skill"
                          disabled={studentProfile.skills.includes(skill)}
                        >
                          {skill}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="student-skills-display">
                {studentProfile.skills.length > 0 ? (
                  <div className="student-skills-list">
                    {studentProfile.skills.map((skill, index) => (
                      <span key={index} className="student-skill-tag">
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="student-no-data">No skills added yet.</p>
                )}
              </div>
            )}
          </div>

          {/* Contact Information */}
          <div className="student-profile-section">
            <h4>
              <FontAwesomeIcon icon={faIdCard} />
              Contact Information
            </h4>
            <div className="student-profile-grid">
              <div className="student-profile-field">
                <label>
                  <FontAwesomeIcon icon={faPhone} /> Phone
                </label>
                {editingProfile ? (
                  <ModalInput
                    type="tel"
                    value={tempProfile.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="student-profile-input"
                    placeholder="Your phone number"
                  />
                ) : (
                  <p>{studentProfile.phone || "Not provided"}</p>
                )}
              </div>
              
              <div className="student-profile-field">
                <label>
                  <FontAwesomeIcon icon={faMapMarkerAlt} /> Location
                </label>
                {editingProfile ? (
                  <ModalInput
                    type="text"
                    value={tempProfile.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    className="student-profile-input"
                    placeholder="Your location"
                  />
                ) : (
                  <p>{studentProfile.location || "Not provided"}</p>
                )}
              </div>
            </div>
          </div>

          {/* Online Presence */}
          <div className="student-profile-section">
            <h4>
              <FontAwesomeIcon icon={faGlobe} />
              Online Presence
            </h4>
            <div className="student-profile-grid">
              <div className="student-profile-field">
                <label>
                  <FontAwesomeIcon icon={faLinkedin} /> LinkedIn
                </label>
                {editingProfile ? (
                  <ModalInput
                    type="url"
                    value={tempProfile.linkedin}
                    onChange={(e) => handleInputChange('linkedin', e.target.value)}
                    className="student-profile-input"
                    placeholder="https://linkedin.com/in/yourprofile"
                  />
                ) : studentProfile.linkedin ? (
                  <a href={studentProfile.linkedin} target="_blank" rel="noopener noreferrer" className="student-profile-link">
                    View Profile <FontAwesomeIcon icon={faExternalLinkAlt} />
                  </a>
                ) : (
                  <p>Not provided</p>
                )}
              </div>
              
              <div className="student-profile-field">
                <label>
                  <FontAwesomeIcon icon={faGithub} /> GitHub
                </label>
                {editingProfile ? (
                  <ModalInput
                    type="url"
                    value={tempProfile.github}
                    onChange={(e) => handleInputChange('github', e.target.value)}
                    className="student-profile-input"
                    placeholder="https://github.com/yourusername"
                  />
                ) : studentProfile.github ? (
                  <a href={studentProfile.github} target="_blank" rel="noopener noreferrer" className="student-profile-link">
                    View Profile <FontAwesomeIcon icon={faExternalLinkAlt} />
                  </a>
                ) : (
                  <p>Not provided</p>
                )}
              </div>
              
              <div className="student-profile-field">
                <label>
                  <FontAwesomeIcon icon={faGlobe} /> Portfolio
                </label>
                {editingProfile ? (
                  <ModalInput
                    type="url"
                    value={tempProfile.portfolio}
                    onChange={(e) => handleInputChange('portfolio', e.target.value)}
                    className="student-profile-input"
                    placeholder="https://yourportfolio.com"
                  />
                ) : studentProfile.portfolio ? (
                  <a href={studentProfile.portfolio} target="_blank" rel="noopener noreferrer" className="student-profile-link">
                    Visit Portfolio <FontAwesomeIcon icon={faExternalLinkAlt} />
                  </a>
                ) : (
                  <p>Not provided</p>
                )}
              </div>
            </div>
          </div>

          {/* CV/Resume Section */}
         

          {/* Statistics */}
          <div className="student-profile-section">
            <h4>
              <FontAwesomeIcon icon={faClipboardList} />
              Application Statistics
            </h4>
            <div className="student-stats-grid">
              <div className="student-stat-card">
                <div className="student-stat-number">{myApplications.length}</div>
                <div className="student-stat-label">Total Applications</div>
              </div>
              <div className="student-stat-card">
                <div className="student-stat-number">
                  {myApplications.filter(app => app.status === 'accepted').length}
                </div>
                <div className="student-stat-label">Accepted</div>
              </div>
              <div className="student-stat-card">
                <div className="student-stat-number">
                  {myApplications.filter(app => app.status === 'under_review').length}
                </div>
                <div className="student-stat-label">Under Review</div>
              </div>
              <div className="student-stat-card">
                <div className="student-stat-number">{studentProfile.skills.length}</div>
                <div className="student-stat-label">Skills</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

const StudentDashboard = ({ userData, onLogout, onProfileClick, onNavigate }) => {
  const [internships, setInternships] = useState([]);
  const [filteredInternships, setFilteredInternships] = useState([]);
  const [recommendedInternships, setRecommendedInternships] = useState([]);
  const [otherInternships, setOtherInternships] = useState([]);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("All Locations");
  const [facultyFilter, setFacultyFilter] = useState("All Faculties");
  const [activeTab, setActiveTab] = useState("browse");
  
  // Student profile data
  const [studentSkills, setStudentSkills] = useState([]);
  const [studentAcademicField, setStudentAcademicField] = useState("");
  
  // New state for ApplyPage
  const [showApplyPage, setShowApplyPage] = useState(false);
  const [selectedInternshipForApply, setSelectedInternshipForApply] = useState(null);

  // New state for tracking applications
  const [myApplications, setMyApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [refreshApplications, setRefreshApplications] = useState(0);
  const [deletingApplication, setDeletingApplication] = useState(null);

  // Profile modal state
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [studentProfile, setStudentProfile] = useState({
    fullName: "",
    email: "",
    academicField: "",
    skills: [],
    linkedin: "",
    github: "",
    portfolio: "",
    bio: "",
    phone: "",
    location: "",
    education: "",
    yearOfStudy: "",
    cvUrl: "",
    cvFileName: "",
    profilePicture: ""
  });

  // Handle profile save from modal
  const handleProfileSave = useCallback((skills, academicField) => {
    setStudentSkills(skills);
    setStudentAcademicField(academicField);
  }, []);

  // Academic fields with their corresponding skills
  const academicFields = useMemo(() => ({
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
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
      icon: faGraduationCap
    }
  }), []);

  // Application status options
  const statusOptions = useMemo(() => [
    { value: "received", label: "Received", icon: faEnvelope, color: "#6b7280" },
    { value: "under_review", label: "Under Review", icon: faClipboardList, color: "#3b82f6" },
    { value: "shortlisted", label: "Shortlisted", icon: faList, color: "#f59e0b" },
    { value: "rejected", label: "Rejected", icon: faTimesCircle, color: "#ef4444" },
    { value: "accepted", label: "Accepted", icon: faThumbsUp, color: "#10b981" }
  ], []);

  useEffect(() => {
    loadInternships();
    if (userData && userData.uid) {
      loadMyApplications();
      fetchStudentProfile();
      loadStudentPortfolio();
    }
  }, [userData, refreshApplications]);

  // Load student portfolio data
  const loadStudentPortfolio = async () => {
    if (!userData?.uid) return;
    
    try {
      const studentRef = firestoreDoc(db, "students", userData.uid);
      const studentSnapshot = await getDoc(studentRef);
      
      if (studentSnapshot.exists()) {
        const studentData = studentSnapshot.data();
        const profileData = {
          fullName: studentData.fullName || userData.displayName || "",
          email: studentData.email || userData.email || "",
          academicField: studentData.academicField || "",
          skills: studentData.skills || [],
          linkedin: studentData.linkedin || "",
          github: studentData.github || "",
          portfolio: studentData.portfolio || "",
          bio: studentData.bio || "",
          phone: studentData.phone || "",
          location: studentData.location || "",
          education: studentData.education || "",
          yearOfStudy: studentData.yearOfStudy || "",
          cvUrl: studentData.cvUrl || "",
          cvFileName: studentData.cvFileName || "",
          profilePicture: studentData.profilePicture || ""
        };
        
        setStudentProfile(profileData);
        
        // Also set the separate state for matching
        setStudentSkills(studentData.skills || []);
        setStudentAcademicField(studentData.academicField || "");
      }
    } catch (error) {
      console.error("Error loading student portfolio:", error);
    }
  };

  // Fetch student profile data including skills and academic field
  const fetchStudentProfile = async () => {
    if (!userData?.uid) return;
    
    try {
      const studentRef = firestoreDoc(db, "students", userData.uid);
      const studentSnapshot = await getDoc(studentRef);
      
      if (studentSnapshot.exists()) {
        const studentData = studentSnapshot.data();
        setStudentSkills(studentData.skills || []);
        setStudentAcademicField(studentData.academicField || "");
      }
    } catch (error) {
      console.error("Error fetching student profile:", error);
    }
  };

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
      
      // Select the first internship if available
      if (internshipsData.length > 0) {
        setSelectedInternship(internshipsData[0]);
      }
    } catch (error) {
      console.error("Error loading internships:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate match score between student and internship
  const calculateMatchScore = useCallback((internship) => {
    let score = 0;
    let reasons = [];

    // 1. Field alignment (40% weight)
    if (studentAcademicField && internship.field) {
      if (studentAcademicField === internship.field) {
        score += 40;
        reasons.push("🎯 Perfect field match");
      } else {
        score += 20;
        reasons.push("📚 Related field");
      }
    }

    // 2. Skills matching (60% weight)
    if (studentSkills.length > 0) {
      const internshipSkills = extractInternshipSkills(internship);
      const matchedSkills = studentSkills.filter(studentSkill =>
        internshipSkills.some(internshipSkill =>
          skillMatch(studentSkill, internshipSkill)
        )
      );

      const skillMatchPercentage = internshipSkills.length > 0 
        ? (matchedSkills.length / internshipSkills.length) * 60
        : 30; // Default if no skills specified

      score += Math.min(skillMatchPercentage, 60);
      
      if (matchedSkills.length > 0) {
        reasons.push(`💪 ${matchedSkills.length} skills matched`);
      }
    }

    // Ensure score is between 0-100
    score = Math.min(Math.max(score, 0), 100);

    return {
      score: Math.round(score),
      reasons,
      matchedSkills: studentSkills.filter(studentSkill =>
        extractInternshipSkills(internship).some(internshipSkill =>
          skillMatch(studentSkill, internshipSkill)
        )
      )
    };
  }, [studentAcademicField, studentSkills]);

  // Extract skills from internship
  const extractInternshipSkills = useCallback((internship) => {
    const skills = new Set();
    
    // Extract from requirements
    if (internship.requirements) {
      if (Array.isArray(internship.requirements)) {
        internship.requirements.forEach(req => {
          if (typeof req === 'string') {
            req.toLowerCase().split(/[,\s•·\-–—]+/)
              .filter(word => word.length > 3)
              .forEach(skill => skills.add(skill.trim()));
          }
        });
      } else if (typeof internship.requirements === 'string') {
        internship.requirements.toLowerCase().split(/[,\n•·\-–—\s]+/)
          .filter(word => word.length > 3)
          .forEach(skill => skills.add(skill.trim()));
      }
    }

    // Extract from skills field
    if (internship.skills) {
      if (Array.isArray(internship.skills)) {
        internship.skills.forEach(skill => {
          skill.toLowerCase().split(/[,\s]+/)
            .filter(word => word.length > 3)
            .forEach(s => skills.add(s.trim()));
        });
      } else if (typeof internship.skills === 'string') {
        internship.skills.toLowerCase().split(/[,\s]+/)
          .filter(word => word.length > 3)
          .forEach(skill => skills.add(skill.trim()));
      }
    }

    // Extract from description
    if (internship.description) {
      internship.description.toLowerCase().split(/[,\s\.]+/)
        .filter(word => word.length > 3)
        .forEach(word => {
          // Common technical skills
          const techSkills = ['python', 'javascript', 'java', 'react', 'node', 'sql', 'html', 'css', 'php', 'c++', 'c#', 'ruby'];
          if (techSkills.includes(word)) {
            skills.add(word);
          }
        });
    }

    return Array.from(skills).filter(skill => 
      !['the', 'and', 'for', 'with', 'this', 'that', 'will', 'should', 'must', 'ability', 'good', 'excellent'].includes(skill)
    );
  }, []);

  // Skill matching helper
  const skillMatch = useCallback((skill1, skill2) => {
    const s1 = skill1.toLowerCase().trim();
    const s2 = skill2.toLowerCase().trim();
    
    if (s1 === s2) return true;
    if (s1.includes(s2) || s2.includes(s1)) return true;
    
    // Common skill variations
    const skillVariations = {
      'javascript': ['js', 'javascript'],
      'python': ['py', 'python'],
      'react': ['reactjs', 'react.js'],
      'node': ['nodejs', 'node.js'],
      'html': ['html5'],
      'css': ['css3'],
      'sql': ['database', 'mysql', 'postgresql'],
      'java': ['java programming'],
      'ui/ux': ['user interface', 'user experience'],
      'machine learning': ['ml', 'ai'],
      'data analysis': ['analytics', 'data analytics']
    };

    for (const [key, variations] of Object.entries(skillVariations)) {
      if (variations.includes(s1) && variations.includes(s2)) return true;
      if (variations.includes(s1) && s2 === key) return true;
      if (variations.includes(s2) && s1 === key) return true;
    }

    return false;
  }, []);

  // Get match level and color
  const getMatchLevel = useCallback((score) => {
    if (score >= 80) return { level: "Excellent", color: "#10b981", icon: faStar };
    if (score >= 60) return { level: "Strong", color: "#3b82f6", icon: faBolt };
    if (score >= 40) return { level: "Good", color: "#f59e0b", icon: faCheckCircle };
    return { level: "Fair", color: "#6b7280", icon: faGraduationCap };
  }, []);

  // Categorize internships into recommended and others
  const categorizeInternships = useCallback((internshipsList) => {
    const recommended = [];
    const others = [];

    internshipsList.forEach(internship => {
      const matchResult = calculateMatchScore(internship);
      internship.matchScore = matchResult.score;
      internship.matchReasons = matchResult.reasons;
      internship.matchedSkills = matchResult.matchedSkills;

      if (matchResult.score >= 60) {
        recommended.push(internship);
      } else {
        others.push(internship);
      }
    });

    // Sort recommended by score (highest first)
    recommended.sort((a, b) => b.matchScore - a.matchScore);
    // Sort others by date (newest first)
    others.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return { recommended, others };
  }, [calculateMatchScore]);

  // Load student's applications
  const loadMyApplications = async () => {
    if (!userData?.uid) {
      console.log("No user ID available");
      return;
    }
    
    setApplicationsLoading(true);
    try {
      console.log("Loading applications for user:", userData.uid);
      
      const applicationsQuery = query(collection(db, "applications"));
      const querySnapshot = await getDocs(applicationsQuery);
      const applicationsData = [];
      
      console.log(`Found ${querySnapshot.size} total applications in database`);
      
      for (const applicationDoc of querySnapshot.docs) {
        const applicationData = {
          id: applicationDoc.id,
          ...applicationDoc.data()
        };
        
        const studentIdMatches = 
          applicationData.studentId === userData.uid ||
          applicationData.studentID === userData.uid ||
          applicationData.userId === userData.uid ||
          applicationData.userID === userData.uid ||
          applicationData.email === userData.email;

        if (studentIdMatches) {
          console.log("✅ Application belongs to current student:", applicationDoc.id);
          
          if (applicationData.internshipId) {
            try {
              const internshipRef = firestoreDoc(db, "internships", applicationData.internshipId);
              const internshipSnap = await getDoc(internshipRef);
              
              if (internshipSnap.exists()) {
                applicationData.internship = {
                  id: internshipSnap.id,
                  ...internshipSnap.data()
                };
              } else {
                applicationData.internship = {
                  title: "Internship Not Found",
                  companyName: "Unknown Company",
                  location: "Unknown"
                };
              }
            } catch (internshipError) {
              console.error("❌ Error loading internship:", internshipError);
              applicationData.internship = {
                title: "Error Loading Internship",
                companyName: "Unknown Company",
                location: "Unknown"
              };
            }
          } else {
            applicationData.internship = {
              title: "No Internship Linked",
              companyName: "Unknown Company",
              location: "Unknown"
            };
          }
          
          if (!applicationData.status) {
            applicationData.status = "received";
          }
          
          applicationsData.push(applicationData);
        }
      }
      
      applicationsData.sort((a, b) => {
        const dateA = a.submittedAt?.toDate?.() || new Date(a.submittedAt) || new Date(0);
        const dateB = b.submittedAt?.toDate?.() || new Date(b.submittedAt) || new Date(0);
        return dateB - dateA;
      });
      
      setMyApplications(applicationsData);
      console.log(`✅ Final filtered applications: ${applicationsData.length}`);
      
    } catch (error) {
      console.error("❌ Error loading applications:", error);
    } finally {
      setApplicationsLoading(false);
    }
  };

  // Filter internships based on search and filters
  useEffect(() => {
    let filtered = internships;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(internship =>
        internship.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        internship.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        internship.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Location filter
    if (locationFilter !== "All Locations") {
      filtered = filtered.filter(internship =>
        internship.location?.toLowerCase().includes(locationFilter.toLowerCase())
      );
    }

    // Faculty filter
    if (facultyFilter !== "All Faculties") {
      filtered = filtered.filter(internship =>
        internship.field?.toLowerCase().includes(facultyFilter.toLowerCase())
      );
    }

    setFilteredInternships(filtered);

    // Categorize filtered internships
    const { recommended, others } = categorizeInternships(filtered);
    setRecommendedInternships(recommended);
    setOtherInternships(others);

    // Update selected internship if needed
    if (filtered.length > 0 && (!selectedInternship || !filtered.find(i => i.id === selectedInternship.id))) {
      setSelectedInternship(filtered[0]);
    }
  }, [internships, searchTerm, locationFilter, facultyFilter, studentSkills, studentAcademicField, categorizeInternships, selectedInternship]);

  // Handle delete application
  const handleDeleteApplication = async (applicationId, internshipTitle) => {
    if (!window.confirm(`Are you sure you want to delete your application for "${internshipTitle}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingApplication(applicationId);
    try {
      await deleteDoc(firestoreDoc(db, "applications", applicationId));
      setMyApplications(prev => prev.filter(app => app.id !== applicationId));
      alert("✅ Application deleted successfully!");
    } catch (error) {
      console.error("Error deleting application:", error);
      alert("❌ Failed to delete application. Please try again.");
    } finally {
      setDeletingApplication(null);
    }
  };

  // Force refresh applications
  const handleForceRefresh = () => {
    setRefreshApplications(prev => prev + 1);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleLocationChange = (e) => {
    setLocationFilter(e.target.value);
  };

  const handleFacultyChange = (e) => {
    setFacultyFilter(e.target.value);
  };

  // Updated handleApply function
  const handleApply = () => {
    if (selectedInternship) {
      setSelectedInternshipForApply(selectedInternship);
      setShowApplyPage(true);
    }
  };

  // Handle back from ApplyPage
  const handleBackFromApply = () => {
    setShowApplyPage(false);
    setSelectedInternshipForApply(null);
    setTimeout(() => {
      handleForceRefresh();
    }, 2000);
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
  };

  // Get status info
  const getStatusInfo = useCallback((status) => {
    const foundStatus = statusOptions.find(option => option.value === status) || statusOptions[0];
    return foundStatus;
  }, [statusOptions]);

  // Count applications by status
  const getStatusCounts = useCallback(() => {
    const counts = {
      received: 0,
      under_review: 0,
      shortlisted: 0,
      rejected: 0,
      accepted: 0
    };
    
    myApplications.forEach(app => {
      const status = app.status || 'received';
      counts[status] = (counts[status] || 0) + 1;
    });
    
    return counts;
  }, [myApplications]);

  // Simple date display
  const displayDate = useCallback((dateString) => {
    if (!dateString) return "Not specified";
    if (dateString.toDate) {
      return dateString.toDate().toLocaleDateString();
    }
    return dateString;
  }, []);

  // Format time for viewed timestamp
  const formatTime = useCallback((dateString) => {
    if (!dateString) return "";
    try {
      const date = dateString.toDate ? dateString.toDate() : new Date(dateString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      return "";
    }
  }, []);

  // Helper function to render list items from text
  const renderListItems = useCallback((text) => {
    if (!text) return <p className="student-no-data">No information provided.</p>;
    
    let items = [];
    if (Array.isArray(text)) {
      items = text.filter(item => item.trim());
    } else {
      items = text.split('\n').filter(item => item.trim());
    }
    
    if (items.length === 0) return <p className="student-no-data">No information provided.</p>;
    
    return (
      <ul className="student-detail-list">
        {items.map((item, index) => (
          <li key={index} className="student-detail-list-item">
            <FontAwesomeIcon icon={faCheckCircle} className="student-list-icon" />
            <span>{item.trim()}</span>
          </li>
        ))}
      </ul>
    );
  }, []);

  // Check if already applied to an internship
  const hasApplied = useCallback((internshipId) => {
    return myApplications.some(app => app.internshipId === internshipId);
  }, [myApplications]);

  if (loading) {
    return (
      <div className="student-loading">
        <div className="student-loading-spinner"></div>
        <div>Loading internships...</div>
      </div>
    );
  }

  // If showApplyPage is true, render the ApplyPage component
  if (showApplyPage) {
    return (
      <ApplyPage 
        internship={selectedInternshipForApply}
        onBack={handleBackFromApply}
        userData={userData}
      />
    );
  }

  // Get status counts
  const statusCounts = getStatusCounts();

  return (
    <div className="student-dashboard-container">
      {/* Header */}
      <header className="student-header">
        <div className="student-logo">
          <img src={Logo} alt="NextInternship" />
        </div>
        <nav className="student-nav-menu">
          {userData ? (
            <div className="student-user-menu">
              <span className="student-user-greeting">
                Welcome, {userData.fullName || userData.displayName || 'User'}!
              </span>
              {studentAcademicField && (
                <span className="student-field-badge">
                  <FontAwesomeIcon icon={faGraduationCap} /> {studentAcademicField}
                </span>
              )}
              <button 
                className="student-profile-icon-btn"
                onClick={() => setShowProfileModal(true)}
                title="View Profile"
              >
                <div className="student-icon-circle">
                  {studentProfile.profilePicture ? (
                    <img 
                      src={studentProfile.profilePicture} 
                      alt="Profile" 
                      className="student-profile-picture-small"
                    />
                  ) : (
                    <FontAwesomeIcon icon={faUser} className="student-user-icon" />
                  )}
                </div>
              </button>
              <button className="student-logout-btn" onClick={onLogout}>
                <FontAwesomeIcon icon={faRightFromBracket} /> Logout
              </button>
            </div>
          ) : (
            <button className="student-profile-btn" onClick={onProfileClick}>
              <div className="student-icon-circle">
                <FontAwesomeIcon icon={faUser} className="student-user-icon" />
              </div>
            </button>
          )}
        </nav>
      </header>

      {/* Profile Modal */}
      {showProfileModal && (
        <ProfileModal
          userData={userData}
          studentProfile={studentProfile}
          myApplications={myApplications}
          onSave={handleProfileSave}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* Hero Section */}
      <section className="student-hero">
        <div className="student-hero-content">
          <h2>Find Your Perfect Internship Match</h2>
          <p>AI-powered recommendations based on your skills and academic background</p>
          {studentAcademicField && studentSkills.length > 0 && (
            <div className="student-profile-summary">
              <p>🎯 Matching internships for <strong>{studentAcademicField}</strong> with <strong>{studentSkills.length}</strong> skills</p>
            </div>
          )}
        </div>
      </section>

      {/* Debug button - remove in production */}
      {process.env.NODE_ENV === 'development' && (
        <button 
          onClick={() => console.log({
            profile: studentProfile,
            applications: myApplications,
            skills: studentSkills,
            field: studentAcademicField
          })}
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            background: '#ff4444',
            color: 'white',
            border: 'none',
            padding: '10px',
            borderRadius: '5px',
            zIndex: 1000
          }}
        >
          Debug Info
        </button>
      )}

      {/* Tab Navigation */}
      <div className="student-dashboard-tabs">
        <button 
          className={`student-tab-button ${activeTab === "browse" ? "student-active" : ""}`}
          onClick={() => setActiveTab("browse")}
        >
          <FontAwesomeIcon icon={faBriefcase} />
          Browse Internships ({filteredInternships.length})
        </button>
        <button 
          className={`student-tab-button ${activeTab === "myApplications" ? "student-active" : ""}`}
          onClick={() => setActiveTab("myApplications")}
        >
          <FontAwesomeIcon icon={faClipboardList} />
          My Applications ({myApplications.length})
          {myApplications.filter(app => !app.viewed).length > 0 && (
            <span className="student-unread-badge">
              {myApplications.filter(app => !app.viewed).length}
            </span>
          )}
        </button>
        <button 
          className="student-refresh-btn"
          onClick={handleForceRefresh}
          disabled={applicationsLoading}
          title="Refresh Applications"
        >
          <FontAwesomeIcon icon={applicationsLoading ? faSync : faSync} spin={applicationsLoading} />
        </button>
      </div>

      {/* Main Content */}
      <div className="student-dashboard-body">
        {activeTab === "browse" ? (
          <>
            {/* Search & Filters */}
            <div className="student-search-filter">
              <div className="student-search-box">
                <input 
                  type="text" 
                  placeholder="Search internships..." 
                  value={searchTerm}
                  onChange={handleSearch}
                />
                <button className="student-search-btn">
                  <FontAwesomeIcon icon={faSearch} />
                </button>
              </div>
              <select 
                className="student-filter-select" 
                value={locationFilter}
                onChange={handleLocationChange}
              >
                <option>All Locations</option>
                <option>Windhoek</option>
                <option>Swakopmund</option>
                <option>Walvis Bay</option>
                <option>Remote</option>
                <option>Hybrid</option>
              </select>
              <select 
                className="student-filter-select" 
                value={facultyFilter}
                onChange={handleFacultyChange}
              >
                <option>All Faculties</option>
                {Object.keys(academicFields).map(field => (
                  <option key={field} value={field}>{field}</option>
                ))}
              </select>
              {(searchTerm || locationFilter !== "All Locations" || facultyFilter !== "All Faculties") && (
                <button className="student-clear-filters-btn" onClick={clearFilters}>
                  Clear Filters
                </button>
              )}
            </div>

            {/* Browse Internships Content */}
            <div className="student-dashboard-content">
              {/* Left Column - Internship List */}
              <div className="student-sidebar">
                <div className="student-sidebar-header">
                  <h2>Available Internships ({filteredInternships.length})</h2>
                  {recommendedInternships.length > 0 && (
                    <div className="recommended-count">
                      <FontAwesomeIcon icon={faFire} className="fire-icon" />
                      {recommendedInternships.length} Top Matches
                    </div>
                  )}
                </div>

                {filteredInternships.length === 0 ? (
                  <div className="student-no-internships">
                    <div className="student-no-internships-icon">
                      <FontAwesomeIcon icon={faBriefcase} />
                    </div>
                    <h3>No internships found</h3>
                    <p>Try adjusting your search criteria or check back later for new opportunities.</p>
                    <button className="student-clear-filters-btn" onClick={clearFilters}>
                      Clear All Filters
                    </button>
                  </div>
                ) : (
                  <div className="student-internship-list">
                    {/* Top Recommended Internships */}
                    {recommendedInternships.length > 0 && (
                      <div className="recommended-section">
                        <div className="section-header">
                          <FontAwesomeIcon icon={faFire} className="section-icon" />
                          <h3>Top Recommendations</h3>
                          <span className="section-badge">{recommendedInternships.length}</span>
                        </div>
                        <div className="recommended-internships">
                          {recommendedInternships.map((internship) => {
                            const matchInfo = getMatchLevel(internship.matchScore);
                            const applied = hasApplied(internship.id);
                            
                            return (
                              <div
                                key={internship.id}
                                className={`student-logo-card student-recommended ${
                                  selectedInternship?.id === internship.id ? "student-active" : ""
                                }`}
                                onClick={() => setSelectedInternship(internship)}
                              >
                                <div className="recommended-badge">
                                  <FontAwesomeIcon icon={matchInfo.icon} />
                                  {internship.matchScore}% Match
                                </div>
                                {internship.companyLogo ? (
                                  <img 
                                    src={internship.companyLogo} 
                                    alt={`${internship.companyName} logo`}
                                    className="student-company-logo-large"
                                  />
                                ) : (
                                  <div className="student-logo-placeholder">
                                    <FontAwesomeIcon icon={faBriefcase} />
                                  </div>
                                )}
                                <div className="student-logo-card-title">
                                  <h4>{internship.title || "Untitled Internship"}</h4>
                                  <p className="student-company-name-small">{internship.companyName}</p>
                                  <div className="match-reasons">
                                    {internship.matchReasons?.slice(0, 2).map((reason, index) => (
                                      <span key={index} className="match-reason">{reason}</span>
                                    ))}
                                  </div>
                                  {applied && (
                                    <div className="applied-badge">
                                      <FontAwesomeIcon icon={faCheckCircle} />
                                      Applied
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Other Internships */}
                    {otherInternships.length > 0 && (
                      <div className="other-section">
                        <div className="section-header">
                          <FontAwesomeIcon icon={faBriefcase} className="section-icon" />
                          <h3>Other Opportunities</h3>
                          <span className="section-badge">{otherInternships.length}</span>
                        </div>
                        <div className="other-internships">
                          {otherInternships.map((internship) => {
                            const matchInfo = getMatchLevel(internship.matchScore);
                            const applied = hasApplied(internship.id);
                            
                            return (
                              <div
                                key={internship.id}
                                className={`student-logo-card ${
                                  selectedInternship?.id === internship.id ? "student-active" : ""
                                }`}
                                onClick={() => setSelectedInternship(internship)}
                              >
                                {internship.companyLogo ? (
                                  <img 
                                    src={internship.companyLogo} 
                                    alt={`${internship.companyName} logo`}
                                    className="student-company-logo-large"
                                  />
                                ) : (
                                  <div className="student-logo-placeholder">
                                    <FontAwesomeIcon icon={faBriefcase} />
                                  </div>
                                )}
                                <div className="student-logo-card-title">
                                  <h4>{internship.title || "Untitled Internship"}</h4>
                                  <p className="student-company-name-small">{internship.companyName}</p>
                                  <div className="match-score-small">
                                    <FontAwesomeIcon icon={matchInfo.icon} />
                                    {internship.matchScore}% Match
                                  </div>
                                  {applied && (
                                    <div className="applied-badge">
                                      <FontAwesomeIcon icon={faCheckCircle} />
                                      Applied
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column - Internship Details */}
              <div className="student-intern-detail">
                {selectedInternship ? (
                  <div className="student-detail-card">
                    <div className="student-detail-header">
                      <div className="student-detail-title-section">
                        <h3>{selectedInternship.title || "Untitled Internship"}</h3>
                        <div className="header-actions">
                          {selectedInternship.matchScore >= 60 && (
                            <div className="match-badge-large" style={{ backgroundColor: getMatchLevel(selectedInternship.matchScore).color }}>
                              <FontAwesomeIcon icon={getMatchLevel(selectedInternship.matchScore).icon} />
                              {selectedInternship.matchScore}% Match
                            </div>
                          )}
                          <button 
                            className={`student-apply-btn-top ${hasApplied(selectedInternship.id) ? 'applied' : ''}`}
                            onClick={handleApply}
                            disabled={hasApplied(selectedInternship.id)}
                          >
                            {hasApplied(selectedInternship.id) ? (
                              <>
                                <FontAwesomeIcon icon={faCheckCircle} /> Applied
                              </>
                            ) : (
                              <>
                                Apply Now ↗
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                      <p className="student-company-name">
                        {selectedInternship.companyName}
                      </p>
                      <div className="student-internship-meta">
                        <span className="student-location">
                          <FontAwesomeIcon icon={faMapMarkerAlt} /> {selectedInternship.location || "Remote"}
                        </span>
                        <span className="student-posted-date">
                          <FontAwesomeIcon icon={faCalendar} /> Posted: {displayDate(selectedInternship.createdAt)}
                        </span>
                        {selectedInternship.field && (
                          <span className="student-field">
                            <FontAwesomeIcon icon={faGraduationCap} /> {selectedInternship.field}
                          </span>
                        )}
                      </div>

                      {/* Match Analysis */}
                      {studentAcademicField && (
                        <div className="match-analysis">
                          <h4>🎯 Why this internship matches your profile:</h4>
                          <div className="match-reasons-list">
                            {selectedInternship.matchReasons?.map((reason, index) => (
                              <div key={index} className="match-reason-item">
                                {reason}
                              </div>
                            ))}
                          </div>
                          {selectedInternship.matchedSkills && selectedInternship.matchedSkills.length > 0 && (
                            <div className="matched-skills">
                              <strong>Matched Skills:</strong>
                              <div className="skills-tags">
                                {selectedInternship.matchedSkills.map((skill, index) => (
                                  <span key={index} className="skill-tag matched">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="student-detail-sections">
                      {/* Internship Description */}
                      <div className="student-detail-section">
                        <h4>
                          <FontAwesomeIcon icon={faFileAlt} /> Internship Description
                        </h4>
                        <div className="student-section-content">
                          {selectedInternship.description ? (
                            <p>{selectedInternship.description}</p>
                          ) : (
                            <p className="student-no-data">No description provided.</p>
                          )}
                        </div>
                      </div>

                      {/* Roles & Responsibilities */}
                      <div className="student-detail-section">
                        <h4>
                          <FontAwesomeIcon icon={faTasks} /> Roles & Responsibilities
                        </h4>
                        <div className="student-section-content">
                          {renderListItems(selectedInternship.roles || selectedInternship.responsibilities)}
                        </div>
                      </div>

                      {/* Requirements */}
                      <div className="student-detail-section">
                        <h4>
                          <FontAwesomeIcon icon={faListUl} /> Requirements
                        </h4>
                        <div className="student-section-content">
                          {renderListItems(selectedInternship.requirements)}
                        </div>
                      </div>

                      {/* Contact Information */}
                      <div className="student-detail-section">
                        <h4>
                          <FontAwesomeIcon icon={faEnvelope} /> Contact Information
                        </h4>
                        <div className="student-section-content">
                          <p>
                            <FontAwesomeIcon icon={faEnvelope} /> {selectedInternship.contactEmail || "No contact email provided"}
                          </p>
                        </div>
                      </div>
                    </div>

                    
                  </div>
                ) : filteredInternships.length > 0 ? (
                  <div className="student-no-selection">
                    <div className="student-no-selection-icon">
                      <FontAwesomeIcon icon={faFileAlt} />
                    </div>
                    <h3>Select an internship to view details</h3>
                    <p>Choose from the list on the left to see full details and requirements.</p>
                  </div>
                ) : null}
              </div>
            </div>
          </>
        ) : (
          /* My Applications Tab */
          <div className="student-applications-container">
            <div className="student-applications-header">
              <div className="student-applications-title-section">
                <h2>My Applications ({myApplications.length})</h2>
                <button 
                  className="student-refresh-applications-btn"
                  onClick={handleForceRefresh}
                  disabled={applicationsLoading}
                >
                  <FontAwesomeIcon icon={faSync} spin={applicationsLoading} />
                  Refresh
                </button>
              </div>
              <p>Track the status of your internship applications</p>
              
              {/* Application Status Overview */}
              {myApplications.length > 0 && (
                <div className="student-status-overview">
                  <h4>Application Status Overview</h4>
                  <div className="student-status-cards">
                    {statusOptions.map((status) => (
                      <div key={status.value} className="student-status-card" style={{ borderLeftColor: status.color }}>
                        <div className="student-status-icon" style={{ color: status.color }}>
                          <FontAwesomeIcon icon={status.icon} />
                        </div>
                        <div className="student-status-info">
                          <div className="student-status-count">{statusCounts[status.value] || 0}</div>
                          <div className="student-status-label">{status.label}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {applicationsLoading ? (
              <div className="student-loading">
                <div className="student-loading-spinner"></div>
                <div>Loading your applications...</div>
              </div>
            ) : myApplications.length === 0 ? (
              <div className="student-no-applications">
                <div className="student-no-applications-icon">
                  <FontAwesomeIcon icon={faClipboardList} />
                </div>
                <h3>No applications yet</h3>
                <p>Start applying to internships to track your progress here.</p>
                <div className="student-no-applications-actions">
                  <button 
                    className="student-browse-internships-btn" 
                    onClick={() => setActiveTab("browse")}
                  >
                    <FontAwesomeIcon icon={faBriefcase} /> Browse Internships
                  </button>
                  <button 
                    className="student-refresh-applications-btn"
                    onClick={handleForceRefresh}
                  >
                    <FontAwesomeIcon icon={faSync} /> Check Again
                  </button>
                </div>
                <div className="student-debug-info">
                  <p><strong>Debug Info:</strong> User UID: {userData?.uid}</p>
                  <p>If you just applied, wait a few seconds and click "Check Again".</p>
                </div>
              </div>
            ) : (
              <div className="student-applications-list">
                {myApplications.map((application) => {
                  const statusInfo = getStatusInfo(application.status || 'received');
                  const isViewed = application.viewed;
                  const internshipTitle = application.internship?.title || "Unknown Internship";
                  
                  return (
                    <div 
                      key={application.id} 
                      className={`student-application-card ${isViewed ? 'student-viewed' : 'student-unread'}`}
                      data-status={application.status || 'received'}
                    >
                      <div className="student-application-header">
                        <div className="student-application-info">
                          <div className="student-application-title-section">
                            <h3>{internshipTitle}</h3>
                            {!isViewed && (
                              <span className="student-new-badge">NEW</span>
                            )}
                          </div>
                          <p className="student-company-name-app">
                            {application.internship?.companyName || "Unknown Company"}
                          </p>
                          <div className="student-application-meta">
                            <span>
                              <FontAwesomeIcon icon={faMapMarkerAlt} /> {application.internship?.location || "Remote"}
                            </span>
                            <span>
                              <FontAwesomeIcon icon={faCalendar} /> Applied: {displayDate(application.submittedAt)}
                            </span>
                            {application.matchScore && (
                              <span>
                                <FontAwesomeIcon icon={faCheckCircle} /> Match Score: {application.matchScore}%
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {/* Application Status Display */}
                        <div className="student-application-status-section">
                          <div className="student-current-status" style={{ color: statusInfo.color }}>
                            <FontAwesomeIcon icon={statusInfo.icon} />
                            <span className="student-status-label-large">{statusInfo.label}</span>
                          </div>
                          <div className="student-status-description">
                            {application.status === 'received' && "Your application has been received"}
                            {application.status === 'under_review' && "Your application is being reviewed"}
                            {application.status === 'shortlisted' && "You've been shortlisted for this position"}
                            {application.status === 'rejected' && "Your application was not successful"}
                            {application.status === 'accepted' && "Congratulations! Your application was accepted"}
                          </div>
                          {application.statusUpdatedAt && (
                            <div className="student-status-timestamp">
                              <FontAwesomeIcon icon={faClock} />
                              Status updated: {displayDate(application.statusUpdatedAt)}
                            </div>
                          )}
                        </div>

                        <div className="student-application-actions">
                          {application.resume && (
                            <button 
                              className="student-view-resume-btn"
                              onClick={() => {
                                // Handle view resume logic
                                if (application.resume && application.resume.base64Data) {
                                  window.open(application.resume.base64Data, '_blank');
                                } else {
                                  alert("Resume not available for download");
                                }
                              }}
                              title="View Resume"
                            >
                              <FontAwesomeIcon icon={faEye} /> View Resume
                            </button>
                          )}
                          <button 
                            className="student-view-internship-btn"
                            onClick={() => {
                              // Switch to browse tab and select this internship
                              setActiveTab("browse");
                              const internship = internships.find(i => i.id === application.internshipId);
                              if (internship) {
                                setSelectedInternship(internship);
                              }
                            }}
                            title="View Internship Details"
                          >
                            <FontAwesomeIcon icon={faBriefcase} /> View Internship
                          </button>
                          <button 
                            className="student-delete-application-btn"
                            onClick={() => handleDeleteApplication(application.id, internshipTitle)}
                            disabled={deletingApplication === application.id}
                            title="Delete Application"
                          >
                            <FontAwesomeIcon 
                              icon={deletingApplication === application.id ? faSync : faTrash} 
                              spin={deletingApplication === application.id}
                            />
                            {deletingApplication === application.id ? " Deleting..." : " Delete"}
                          </button>
                        </div>
                      </div>

                      {application.message && (
                        <div className="student-application-message">
                          <h4>Your Cover Letter:</h4>
                          <div className="student-message-content">
                            {application.message}
                          </div>
                        </div>
                      )}

                      <div className="student-application-footer">
                        <div className="student-application-status-info">
                          <span className={`student-application-view-status ${isViewed ? 'student-viewed' : 'student-new'}`}>
                            <FontAwesomeIcon icon={isViewed ? faCheckCircle : faEnvelopeOpen} />
                            {isViewed ? ` Viewed by employer ${formatTime(application.viewedAt)}` : ' Not yet viewed by employer'}
                          </span>
                          {application.resume && (
                            <span className="student-resume-info">
                              <FontAwesomeIcon icon={faFileAlt} />
                              {application.resume.fileName} ({(application.resume.fileSize / 1024).toFixed(1)} KB)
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
    </div>
  );
};

export default StudentDashboard;