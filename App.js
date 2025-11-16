// src/App.js
import React, { useState } from "react";
import Home from "./Home";
import Resumes from "./Resumes";
import Login from "./Login";
import BusinessDashboard from "./BusinessDashboard";
import StudentDashboard from "./StudentDashboard";
import PostInternship from "./PostInternship";
import EditProfile from "./EditProfile"; // Import the EditProfile component
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [showLogin, setShowLogin] = useState(false);
  const [userData, setUserData] = useState(null);

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  const handleProfileClick = () => {
    setShowLogin(true);
  };

  const handleLogin = (loginData) => {
    console.log("User logged in:", loginData);
    setUserData(loginData);
    setShowLogin(false);

    if (loginData.userType === 'business') {
      setCurrentPage('business-dashboard');
    } else if (loginData.userType === 'student') {
      setCurrentPage('student-dashboard');
    } else {
      setCurrentPage('home');
    }
  };

  const handleLogout = () => {
    setUserData(null);
    setCurrentPage('home');
    alert("You have been logged out.");
  };

  const handleGoHome = () => {
    if (userData && userData.userType === 'business') {
      setCurrentPage('business-dashboard');
    } else if (userData && userData.userType === 'student') {
      setCurrentPage('student-dashboard');
    } else {
      setCurrentPage('home');
    }
    setShowLogin(false);
  };

  // Handle saving profile (placeholder function)
  const handleSaveProfile = async (profileData) => {
    console.log('Profile data to save:', profileData);
    // Here you would typically update the user data in your backend
    // For now, just update the local state
    setUserData(prev => ({
      ...prev,
      companyName: profileData.name,
      email: profileData.email,
      about: profileData.about
    }));
    alert("Profile updated successfully!");
  };

  // Show login modal if needed
  if (showLogin) {
    return (
      <Login 
        onLogin={handleLogin}
        onGoHome={handleGoHome}
      />
    );
  }

  // Edit Profile page for business users
  if (userData && userData.userType === 'business' && currentPage === 'edit-profile') {
    return (
      <EditProfile 
        userData={userData}
        onBack={() => setCurrentPage('business-dashboard')}
        onSaveProfile={handleSaveProfile}
      />
    );
  }

  // Business Dashboard logic
  if (userData && userData.userType === 'business' && currentPage === 'business-dashboard') {
    return (
      <BusinessDashboard 
        userData={userData}
        onLogout={handleLogout}
        onPostInternship={() => setCurrentPage('post-internship')}
        onEditProfile={() => setCurrentPage('edit-profile')} // Add this line!
      />
    );
  }

  // Student Dashboard logic
  if (userData && userData.userType === 'student' && currentPage === 'student-dashboard') {
    return (
      <StudentDashboard 
        userData={userData}
        onLogout={handleLogout}
        onApply={(internship) => {
          console.log("Applying for:", internship);
          alert(`🎉 Ready to apply for ${internship.title} at ${internship.companyName}!`);
        }}
        onProfileClick={() => {
          console.log("Student profile clicked");
        }}
        onNavigate={handleNavigate}
      />
    );
  }

  // Post Internship page
  if (userData && userData.userType === 'business' && currentPage === 'post-internship') {
    return (
      <PostInternship 
        userData={userData}
        onBack={() => setCurrentPage('business-dashboard')}
      />
    );
  }

  // Regular home page for visitors or when no specific dashboard is active
  return (
    <div className="App">
      {currentPage === 'home' && (
        <Home 
          onNavigate={handleNavigate}
          onProfileClick={handleProfileClick}
          userData={userData}
          onLogout={handleLogout}
        />
      )}
      {currentPage === 'resumes' && (
        <Resumes 
          onNavigate={handleNavigate}
          onProfileClick={handleProfileClick}
          userData={userData}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default App;