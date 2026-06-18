import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav style={navStyle}>
      <Link to="/" style={logoStyle}>QuizHub Pro</Link>
      <div style={linkGroupStyle}>
        <Link to="/about" style={linkStyle}>About</Link>
        <Link to="/contact" style={linkStyle}>Contact</Link>
        {/* Your existing Login/Logout buttons */}
      </div>
    </nav>
  );
};