// src/FirebaseTest.js
import React from 'react';
import { auth, db } from './firebase';
import { collection, getDocs } from 'firebase/firestore';

const FirebaseTest = () => {
  const testConnection = async () => {
    try {
      console.log("Testing Firebase connection...");
      
      // Test if we can access auth
      console.log("Auth object:", auth);
      console.log("Auth current user:", auth.currentUser);
      
      // Test Firestore connection by trying to read collections
      const companiesRef = collection(db, 'companies');
      const snapshot = await getDocs(companiesRef);
      console.log("Companies in database:", snapshot.size);
      snapshot.forEach(doc => {
        console.log(doc.id, "=>", doc.data());
      });
      
      alert("Firebase connection successful! Check console for details.");
    } catch (error) {
      console.error("Firebase connection error:", error);
      alert("Firebase connection failed: " + error.message);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <button onClick={testConnection}>Test Firebase Connection</button>
    </div>
  );
};

export default FirebaseTest;