import { Link, useNavigate } from "react-router-dom";
import "../styles/AdminNavbar.css";

const AdminNavbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/");
  };

  return (
    <nav className="admin-navbar"> {/* Changed from navbar to admin-navbar */}
      <div className="logo">
        <Link to="/admin/dashboard">Civic Admin</Link>
      </div>
      <ul className="nav-links">
        <li><Link to="/admin/dashboard">Dashboard</Link></li>
        <li><Link to="/admin/users">Users</Link></li>
        <li><Link to="/admin/complaints">Complaints</Link></li>
        <li><Link to="/admin/departments">Departments</Link></li>
        <li><button onClick={handleLogout} className="logout-btn">Logout</button></li> {/* Added class */}
      </ul>
    </nav>
  );
};

export default AdminNavbar;