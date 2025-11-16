// src/Resumes.js
import React from "react";
import "./Resumes.css";
import Logo from "./images/Logo.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faDownload } from "@fortawesome/free-solid-svg-icons";

// Import resume images
import Resume1 from "./Resumes/Resume 1.png";
import Resume2 from "./Resumes/Resume 2.png";
import Resume3 from "./Resumes/Resume 3.png";
import Resume4 from "./Resumes/Resume 4.png";

const Resumes = ({ onNavigate, onProfileClick }) => {
  const resumeTemplates = [
    { 
      id: 1, 
      name: "Resume 1", 
      image: Resume1,
      downloadFile: "Resume 1.odt"
    },
    { 
      id: 2, 
      name: "Resume 2", 
      image: Resume2,
      downloadFile: "Resume 2.odt"
    },
    { 
      id: 3, 
      name: "Resume 3", 
      image: Resume3,
      downloadFile: "Resume 3.odt"
    },
    { 
      id: 4, 
      name: "Resume 4", 
      image: Resume4,
      downloadFile: "Resume 4.odt"
    },
  ];

  const handleDownload = (template, e) => {
    e.stopPropagation(); // Prevent card click event
    // Create a temporary link for download
    const link = document.createElement('a');
    link.href = require(`./Resumes/${template.downloadFile}`);
    link.download = `${template.name.replace(/\s+/g, '_')}.odt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    alert(`Downloading ${template.name} template...`);
  };

  const handleCardClick = (template) => {
    // Optional: Add preview functionality here
    // For now, just download on card click
    const link = document.createElement('a');
    link.href = require(`./Resumes/${template.downloadFile}`);
    link.download = `${template.name.replace(/\s+/g, '_')}.odt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    alert(`Downloading ${template.name} template...`);
  };

  const handleHomeClick = (e) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate('home');
    }
  };

  return (
    <div className="resumes-container">
      {/* Header */}
      <header className="header">
        <div className="logo">
          <img src={Logo} alt="NextInternship" />
        </div>
        <nav className="nav-menu">
          <a href="#internships" onClick={handleHomeClick}>Internships</a>
          <a href="#resumes" className="active">Resumes</a>
          <button className="profile-bbtn" onClick={onProfileClick}>
            <FontAwesomeIcon icon={faUser} className="user-iicon" />
          </button>
        </nav>
        <button className="mobile-menu-btn">
          <span className="menu-icon">☰</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="resumes-main">
        {/* Title Section */}
        <section className="title-section">
          <h1>Resume Templates</h1>
          <p>Make a lasting impression with customizable resume templates designed to suit any field and boost your chances at landing an internship.</p>
        </section>

        <div className="divider"></div>

        {/* Resume Images Section */}
        <section className="resumes-section">
          <h3>Available Templates</h3>
          <div className="resume-images-grid">
            {resumeTemplates.map((template) => (
              <div 
                key={template.id} 
                className="resume-image-card"
                onClick={() => handleCardClick(template)}
              >
                <div className="resume-image-wrapper">
                  <img 
                    src={template.image} 
                    alt={template.name}
                    className="resume-image"
                  />
                  <div className="resume-overlay">
                    <div className="preview-text">Click to Preview & Download</div>
                    <button 
                      className="download-btn"
                      onClick={(e) => handleDownload(template, e)}
                    >
                      <FontAwesomeIcon icon={faDownload} />
                      Download Template
                    </button>
                  </div>
                </div>
                <div className="resume-info">
                  <h4 className="resume-title">{template.name}</h4>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="divider"></div>

        {/* Footer */}
        <footer className="resumes-footer">
          <p>Empowering students to kickstart their careers.</p>
        </footer>
      </main>
    </div>
  );
};

export default Resumes;