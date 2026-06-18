import React from 'react';

// --- 1. FOOTER COMPONENT ---
export const Footer = () => (
  <footer style={{
    backgroundColor: '#1e293b', 
    color: 'white', 
    padding: '1.5rem 0', 
    marginTop: 'auto', 
    width: '100%',
    fontFamily: 'sans-serif'
  }}>
    <div style={{ textAlign: 'center' }}>
      <h3 style={{ margin: '0', color: '#38bdf8' }}>QuizHub Pro</h3>
      <p style={{ margin: '5px 0', fontSize: '0.9rem' }}>
        Final Year BCA Project | Bit’s Hi-tech College, Chitradurga
      </p>
      <div style={{ borderTop: '1px solid #334155', marginTop: '10px', paddingTop: '10px', fontSize: '0.8rem' }}>
        &copy; {new Date().getFullYear()} All Rights Reserved. 
        Developed by: Suhana P & Team
      </div>
    </div>
  </footer>
);

// --- 2. ABOUT COMPONENT ---
export const About = () => (
  <div style={{ padding: '50px 20px', maxWidth: '900px', margin: '0 auto', fontFamily: 'sans-serif' }}>
    <h1 style={{ borderBottom: '3px solid #38bdf8', paddingBottom: '10px' }}>About the Project</h1>
    <p style={{ fontSize: '1.1rem', color: '#475569', lineHeight: '1.6' }}>
      <strong>QuizHub Pro</strong> is a full-stack examination management system designed to digitize the 
      process of conducting exams. Built using <strong>React</strong> and <strong>Flask</strong>, it ensures 
      security, instant evaluation, and easy accessibility for students and faculty.
    </p>
    <div style={{ marginTop: '30px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
      <div style={{ backgroundColor: '#f1f5f9', padding: '20px', borderRadius: '8px' }}>
        <h3 style={{ color: '#0369a1' }}>Core Features</h3>
        <ul style={{ lineHeight: '1.8' }}>
          <li>JWT-based Secure Login</li>
          <li>Real-time Exam Timer</li>
          <li>Automatic Result Calculation</li>
          <li>Digital Certificate Generation</li>
        </ul>
      </div>
      <div style={{ backgroundColor: '#f1f5f9', padding: '20px', borderRadius: '8px' }}>
        <h3 style={{ color: '#0369a1' }}>Technologies Used</h3>
        <ul style={{ lineHeight: '1.8' }}>
          <li>Frontend: React.js</li>
          <li>Backend: Python (Flask)</li>
          <li>Database: SQLite</li>
          <li>Security: Password Hashing & JWT</li>
        </ul>
      </div>
    </div>
  </div>
);

// --- 3. CONTACT COMPONENT ---
export const Contact = () => (
  <div style={{ padding: '50px 20px', textAlign: 'center', fontFamily: 'sans-serif' }}>
    <h1 style={{ color: '#1e293b' }}>Contact Us</h1>
    <p>Have questions about the platform? Reach out to the department.</p>
    <div style={{ 
      marginTop: '40px', 
      display: 'inline-block', 
      padding: '30px', 
      boxShadow: '0 4px 15px rgba(0,0,0,0.1)', 
      borderRadius: '12px',
      backgroundColor: 'white',
      border: '1px solid #e2e8f0',
      textAlign: 'left'
    }}>
      <h4 style={{ color: '#38bdf8', marginBottom: '10px' }}>Our Location</h4>
      <p><strong>Bit’s Hi-tech College</strong></p>
      <p>Dept. of BCA, Chitradurga, Karnataka</p>
      <p><strong>Email:</strong> info@bitshitech.edu.in</p>
      <hr style={{ margin: '20px 0', border: '0', borderTop: '1px solid #eee' }} />
      <div style={{ fontSize: '0.9rem', color: '#64748b' }}>
        <strong>For Technical Support:</strong> suhana.project@gmail.com
      </div>
    </div>
  </div>
);