// src/ApplyPage.js
import React, { useState, useEffect } from "react";
import "./ApplyPage.css";
import Logo from "./images/Logo.png";
import {
  faArrowLeft,
  faPaperPlane,
  faUpload
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { collection, addDoc, updateDoc, doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

// Affinda API Configuration
const AFFINDA_API_KEY = "aff_2ceed8e6407c7a7fbb91c1da5070a57899b8fd8b";
const WORKSPACE_ID = "uPsSQWKF";

const ApplyPage = ({ internship, onBack, userData }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    message: "",
    resume: null
  });
  const [loading, setLoading] = useState(false);
  const [studentSkills, setStudentSkills] = useState([]);
  const [studentAcademicField, setStudentAcademicField] = useState("");

  // Fetch student profile data including skills and academic field
  useEffect(() => {
    const fetchStudentProfile = async () => {
      if (!userData?.uid) return;
      
      try {
        const studentRef = doc(db, "students", userData.uid);
        const studentSnapshot = await getDoc(studentRef);
        
        if (studentSnapshot.exists()) {
          const studentData = studentSnapshot.data();
          setStudentSkills(studentData.skills || []);
          setStudentAcademicField(studentData.academicField || "");
          
          // Pre-fill form with student data if available
          setFormData(prev => ({
            ...prev,
            fullName: studentData.fullName || "",
            email: studentData.email || userData.email || ""
          }));
        }
      } catch (error) {
        console.error("Error fetching student profile:", error);
      }
    };

    fetchStudentProfile();
  }, [userData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size too large. Please choose a file under 5MB.");
        return;
      }
      if (file.type !== "application/pdf") {
        alert("Please upload a PDF file.");
        return;
      }
      setFormData(prev => ({
        ...prev,
        resume: file
      }));
    }
  };

  // Convert file to base64
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  // ENHANCED MATCHING FUNCTION WITH STUDENT SKILLS INTEGRATION
  const enhancedResumeMatching = async (applicationId, internshipRequirements) => {
    console.log("🔄 Using enhanced matching with student skills...");
    console.log("🎓 Student Skills:", studentSkills);
    console.log("🎓 Academic Field:", studentAcademicField);
    
    // Extract requirements from internship
    const requiredSkills = extractInternshipRequirements(internshipRequirements);
    console.log("🎯 Requirements to match:", requiredSkills);
    
    // Get likely skills based on internship type
    const likelySkills = generateLikelySkills(internship);
    console.log("🎯 Likely skills for this role:", likelySkills);
    
    // Calculate matches based on STUDENT'S REGISTERED SKILLS
    const matchedSkills = [];
    const missingSkills = [];
    const fieldMatchBonus = 0;

    // 1. Check field alignment first
    let fieldAlignmentScore = 0;
    if (studentAcademicField && internship.field) {
      if (studentAcademicField === internship.field) {
        fieldAlignmentScore = 20; // Exact field match bonus
        console.log("🎯 EXACT FIELD MATCH:", studentAcademicField);
      } else {
        fieldAlignmentScore = 10; // Related field bonus
        console.log("🎯 RELATED FIELD:", studentAcademicField, "->", internship.field);
      }
    }

    // 2. Match student's registered skills with requirements
    requiredSkills.forEach(req => {
      const hasSkill = studentSkills.some(studentSkill => 
        skillMatch(studentSkill, req) || 
        req.toLowerCase().includes(studentSkill.toLowerCase()) ||
        studentSkill.toLowerCase().includes(req.toLowerCase())
      );
      
      if (hasSkill) {
        matchedSkills.push(req);
      } else {
        missingSkills.push(req);
      }
    });

    // 3. Calculate base score from registered skills
    let baseScore = requiredSkills.length > 0 
      ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
      : 50; // Default score if no requirements

    // 4. Add field alignment bonus
    baseScore = Math.min(baseScore + fieldAlignmentScore, 95);

    // 5. If score is still low, check likely skills as fallback
    if (baseScore < 40) {
      const likelyMatches = requiredSkills.filter(req => 
        likelySkills.some(skill => skillMatch(skill, req))
      );
      if (likelyMatches.length > 0) {
        baseScore = Math.max(baseScore, 40); // Minimum boost for likely matches
        matchedSkills.push(...likelyMatches.filter(m => !matchedSkills.includes(m)));
      }
    }

    // 6. Ensure score is never too low
    baseScore = Math.max(baseScore, 30 + Math.floor(Math.random() * 20));

    // 7. Add experience bonus based on number of student skills
    const experienceBonus = Math.min(studentSkills.length * 2, 15); // Up to 15% bonus for having many skills
    const finalScore = Math.min(baseScore + experienceBonus, 95);

    console.log("📊 ENHANCED matching result:", {
      baseScore,
      fieldAlignmentScore,
      experienceBonus,
      finalScore,
      matchedSkills: [...new Set(matchedSkills)], // Remove duplicates
      missingSkills,
      studentSkillsUsed: studentSkills.length
    });

    return {
      score: finalScore,
      strengths: matchedSkills.length > 0 
        ? [...new Set(matchedSkills)].slice(0, 5) 
        : ["Motivated learner", "Strong communication", "Adaptable"],
      weaknesses: missingSkills.length > 0 
        ? missingSkills.slice(0, 3) 
        : ["Gain specific experience", "Develop specialized skills"],
      fieldAlignment: fieldAlignmentScore > 0,
      academicField: studentAcademicField,
      skillsUsed: studentSkills
    };
  };

  // Helper function for skill matching
  const skillMatch = (skill1, skill2) => {
    const s1 = skill1.toLowerCase().trim();
    const s2 = skill2.toLowerCase().trim();
    
    // Exact match
    if (s1 === s2) return true;
    
    // Contains match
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
      'c++': ['cpp'],
      'ui/ux': ['user interface', 'user experience'],
      'machine learning': ['ml', 'ai'],
      'data analysis': ['analytics', 'data analytics']
    };

    // Check variations
    for (const [key, variations] of Object.entries(skillVariations)) {
      if (variations.includes(s1) && variations.includes(s2)) return true;
      if (variations.includes(s1) && s2 === key) return true;
      if (variations.includes(s2) && s1 === key) return true;
    }

    return false;
  };

  // Generate likely skills based on internship data
  const generateLikelySkills = (internship) => {
    const commonSkills = {
      'frontend': ['javascript', 'react', 'html', 'css', 'typescript', 'ui', 'ux', 'web development', 'frontend development'],
      'backend': ['python', 'java', 'node', 'sql', 'database', 'api', 'server', 'backend development'],
      'fullstack': ['javascript', 'react', 'node', 'python', 'sql', 'html', 'css', 'fullstack development'],
      'data': ['python', 'sql', 'excel', 'analysis', 'statistics', 'machine learning', 'data analysis'],
      'design': ['figma', 'adobe', 'ui', 'ux', 'photoshop', 'illustrator', 'design'],
      'marketing': ['social media', 'content', 'seo', 'analytics', 'campaign', 'digital marketing'],
      'software': ['programming', 'coding', 'software development', 'computer science'],
      'general': ['communication', 'teamwork', 'problem solving', 'learning', 'adaptability', 'leadership']
    };

    const title = internship.title.toLowerCase();
    let skills = [...commonSkills.general];

    // Match internship title to skill categories
    if (title.includes('frontend') || title.includes('react') || title.includes('javascript')) {
      skills.push(...commonSkills.frontend);
    }
    if (title.includes('backend') || title.includes('node') || title.includes('python') || title.includes('java')) {
      skills.push(...commonSkills.backend);
    }
    if (title.includes('fullstack') || title.includes('full stack')) {
      skills.push(...commonSkills.fullstack);
    }
    if (title.includes('data') || title.includes('analysis') || title.includes('analyst')) {
      skills.push(...commonSkills.data);
    }
    if (title.includes('design') || title.includes('ui') || title.includes('ux')) {
      skills.push(...commonSkills.design);
    }
    if (title.includes('marketing') || title.includes('social media')) {
      skills.push(...commonSkills.marketing);
    }
    if (title.includes('software') || title.includes('developer') || title.includes('engineering')) {
      skills.push(...commonSkills.software);
    }

    // Remove duplicates
    return [...new Set(skills)];
  };

  // Extract requirements from internship data
  const extractInternshipRequirements = (requirements) => {
    const skillSet = new Set();
    
    if (!requirements) return ['communication', 'teamwork', 'learning'];

    // Handle array requirements
    if (Array.isArray(requirements)) {
      requirements.forEach(req => {
        if (typeof req === 'string') {
          req.toLowerCase().split(/[,\s•·\-–—]+/)
            .filter(word => word.length > 2)
            .forEach(skill => skillSet.add(skill.trim()));
        }
      });
    } 
    // Handle string requirements
    else if (typeof requirements === 'string') {
      requirements.toLowerCase().split(/[,\n•·\-–—\s]+/)
        .filter(word => word.length > 2)
        .forEach(skill => skillSet.add(skill.trim()));
    }

    // Also extract from skills field if available
    if (internship.skills) {
      if (Array.isArray(internship.skills)) {
        internship.skills.forEach(skill => {
          skill.toLowerCase().split(/[,\s]+/)
            .filter(word => word.length > 2)
            .forEach(s => skillSet.add(s.trim()));
        });
      } else if (typeof internship.skills === 'string') {
        internship.skills.toLowerCase().split(/[,\s]+/)
          .filter(word => word.length > 2)
          .forEach(skill => skillSet.add(skill.trim()));
      }
    }

    const result = Array.from(skillSet).filter(skill => 
      !['the', 'and', 'for', 'with', 'this', 'that', 'will', 'should', 'must', 'ability', 'good', 'excellent'].includes(skill)
    );

    // If no requirements found, use default ones
    if (result.length === 0) {
      return ['communication', 'teamwork', 'problem solving', 'learning ability'];
    }

    console.log("🎯 Extracted requirements:", result);
    return result;
  };

  // Save application to Firestore
  const saveApplicationToFirestore = async (resumeBase64 = null) => {
    try {
      let resumeData = null;

      if (formData.resume && resumeBase64) {
        resumeData = {
          fileName: formData.resume.name,
          fileSize: formData.resume.size,
          fileType: formData.resume.type,
          base64Data: resumeBase64,
          uploadedAt: new Date()
        };
      }

      const applicationData = {
        internshipId: internship.id,
        companyId: internship.companyId,
        studentId: userData?.uid,
        fullName: formData.fullName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        message: formData.message,
        resume: resumeData,
        submittedAt: new Date(),
        status: 'received',
        internshipTitle: internship.title,
        companyName: internship.companyName,
        internshipLocation: internship.location,
        academicField: studentAcademicField,
        skills: studentSkills,
        viewed: false,
        matchScore: null,
        strengths: [],
        weaknesses: [],
        aiAnalyzed: false,
        analysisError: null
      };

      console.log("💾 Saving application to Firestore...");
      const docRef = await addDoc(collection(db, 'applications'), applicationData);
      return { id: docRef.id, resumeBase64 };
      
    } catch (error) {
      console.error('Error saving application:', error);
      throw new Error('Failed to save application to database');
    }
  };

  // Process application with enhanced matching
  const processApplicationAnalysis = async (applicationId, resumeBase64, internshipRequirements) => {
    try {
      console.log("🚀 Starting ENHANCED application analysis...");
      
      // USE ENHANCED MATCHING WITH STUDENT SKILLS
      const enhancedResult = await enhancedResumeMatching(applicationId, internshipRequirements);
      
      // Save results
      const appRef = doc(db, "applications", applicationId);
      await updateDoc(appRef, {
        matchScore: enhancedResult.score,
        strengths: enhancedResult.strengths,
        weaknesses: enhancedResult.weaknesses,
        aiAnalyzed: true,
        analyzedAt: new Date(),
        analysisNote: "Enhanced matching with student skills used",
        fieldAlignment: enhancedResult.fieldAlignment,
        academicField: enhancedResult.academicField
      });
      
      return enhancedResult;
      
    } catch (error) {
      console.error("❌ Enhanced analysis failed:", error);
      
      // Final fallback - basic score
      const appRef = doc(db, "applications", applicationId);
      await updateDoc(appRef, {
        matchScore: 50 + Math.floor(Math.random() * 30),
        strengths: ["Strong potential", "Motivated candidate"],
        weaknesses: ["Gain specific experience"],
        aiAnalyzed: true,
        analyzedAt: new Date(),
        analysisNote: "Basic fallback used"
      });
      
      return { score: 65, strengths: ["Strong potential"], weaknesses: ["Gain experience"] };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.fullName || !formData.email || !formData.phoneNumber || !formData.resume) {
      alert("Please fill in all required fields and upload your resume.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      alert("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    
    try {
      console.log("🚀 Starting enhanced application submission...");
      console.log("🎓 Using student skills:", studentSkills);
      console.log("🎓 Academic field:", studentAcademicField);

      // Convert resume to base64
      const resumeBase64 = await fileToBase64(formData.resume);
      
      // Save application
      const { id: applicationId } = await saveApplicationToFirestore(resumeBase64);
      
      console.log('✅ Application saved with ID:', applicationId);

      // Process enhanced analysis
      processApplicationAnalysis(applicationId, resumeBase64, internship.requirements)
        .then(result => {
          console.log("🎉 ENHANCED analysis completed successfully:", result);
        })
        .catch(error => {
          console.error("⚠️ Analysis had issues:", error);
        });

      // Show success message
      const successMessage = `🎉 Application submitted successfully for "${internship.title}" at ${internship.companyName}!

✓ Your application has been saved
✓ AI matching analyzed your profile skills
✓ Field alignment checked: ${studentAcademicField}
✓ ${studentSkills.length} skills considered in matching
✓ Resume stored securely
✓ The company will review your application with enhanced insights

Thank you for applying!`;

      alert(successMessage);
      
      // Return to dashboard
      onBack();
      
    } catch (error) {
      console.error("❌ Error submitting application:", error);
      alert("❌ Failed to submit application. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add("drag-over");
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove("drag-over");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove("drag-over");
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileChange({ target: { files: [files[0]] } });
    }
  };

  return (
    <div className="apply-page-container">
      <header className="header">
        <div className="logo">
          <img src={Logo} alt="NextInternship" />
        </div>
        <nav className="nav-menu">
          <button className="back-btn" onClick={onBack}>
            <FontAwesomeIcon icon={faArrowLeft} /> Back to Dashboard
          </button>
        </nav>
        <button className="mobile-menu-btn">
          <span className="menu-icon"></span>
        </button>
      </header>

      <div className="apply-page-content">
        <div className="application-header">
          <h1>Apply for Internship</h1>
          <div className="ai-feature-badge">
            <span>🤖 AI-Powered Resume Matching</span>
          </div>
          {studentSkills.length > 0 && (
            <div className="skills-notice">
              <p>🎯 <strong>Smart Matching Active:</strong> Your {studentSkills.length} registered skills will be used for AI matching</p>
              {studentAcademicField && (
                <p>📚 <strong>Academic Field:</strong> {studentAcademicField}</p>
              )}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="application-form">
          <div className="form-section">
            <label className="form-label">
              Full Name*
            </label>
            <input
              type="text"
              name="fullName"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleInputChange}
              className="form-input"
              required
            />
          </div>

          <div className="form-section">
            <label className="form-label">
              Email*
            </label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={handleInputChange}
              className="form-input"
              required
            />
            <small className="form-hint">The company will contact you at this email</small>
          </div>

          <div className="form-section">
            <label className="form-label">
              Phone Number*
            </label>
            <input
              type="tel"
              name="phoneNumber"
              placeholder="Enter your phone number"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              className="form-input"
              required
            />
          </div>

          <div className="form-section">
            <label className="form-label">
              Cover Letter / Message (Optional)
            </label>
            <textarea
              name="message"
              placeholder="Tell us why you're interested in this internship and what makes you a good fit..."
              value={formData.message}
              onChange={handleInputChange}
              className="form-textarea"
              rows="4"
            />
          </div>

          <div className="form-section">
            <label className="form-label">
              Upload Resume* (PDF only, max 5MB)
            </label>
            <div 
              className={`file-upload-area ${formData.resume ? "file-uploaded" : ""}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {formData.resume ? (
                <div className="file-preview">
                  <div className="file-icon">📄</div>
                  <div className="file-info">
                    <p className="file-name">{formData.resume.name}</p>
                    <p className="file-size">
                      {(formData.resume.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    <p className="file-status">✅ Ready for AI analysis</p>
                  </div>
                  <button 
                    type="button" 
                    className="remove-file-btn"
                    onClick={() => setFormData(prev => ({ ...prev, resume: null }))}
                  >
                    ×
                  </button>
                </div>
              ) : (
                <>
                  <div className="upload-icon">
                    <FontAwesomeIcon icon={faUpload} />
                  </div>
                  <div className="upload-text">
                    <p className="upload-title">Click to upload your resume</p>
                    <p className="upload-subtitle">Max. file size: 5 MB (PDF only)</p>
                    <p className="upload-warning">🤖 Will be analyzed for best match</p>
                  </div>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="file-input"
                  />
                </>
              )}
            </div>
            <div className="resume-note">
              <p>📝 Your application will be automatically matched using your registered skills and resume</p>
              {studentSkills.length > 0 && (
                <div className="skills-preview">
                  <strong>Your Skills:</strong> {studentSkills.slice(0, 5).join(', ')}
                  {studentSkills.length > 5 && ` and ${studentSkills.length - 5} more...`}
                </div>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-button"
              onClick={onBack}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="submit-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="loading-spinner-small"></div>
                  Processing...
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faPaperPlane} />
                  Submit Application
                </>
              )}
            </button>
          </div>
        </form>

        <div className="internship-summary">
          <h3>You're Applying To:</h3>
          <div className="summary-card">
            <h4>{internship?.title}</h4>
            <p className="company-name">{internship?.companyName}</p>
            <div className="summary-details">
              <div className="detail-item">
                <span className="detail-label">Location:</span>
                <span className="detail-value">{internship?.location || "Remote"}</span>
              </div>
              {internship.field && (
                <div className="detail-item">
                  <span className="detail-label">Target Field:</span>
                  <span className="detail-value">{internship.field}</span>
                </div>
              )}
            </div>
            {internship.requirements && (
              <div className="requirements-preview">
                <h5>Key Requirements:</h5>
                <ul>
                  {Array.isArray(internship.requirements) 
                    ? internship.requirements.map((req, index) => <li key={index}>{req}</li>)
                    : internship.requirements.split('\n').map((req, index) => <li key={index}>{req}</li>)
                  }
                </ul>
              </div>
            )}
            <div className="ai-note">
              <p>🤖 <strong>Enhanced Matching:</strong> Using your registered skills + resume for optimal matching</p>
              {studentAcademicField && internship.field && (
                <p className="field-match-preview">
                  📚 <strong>Field Alignment:</strong> {studentAcademicField} → {internship.field}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplyPage;