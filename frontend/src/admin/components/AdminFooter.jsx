import "../styles/AdminFooter.css";

const AdminFooter = () => {
  return (
    <footer className="admin-footer">
      <p>&copy; {new Date().getFullYear()} Civic Admin Panel. All rights reserved.</p>
    </footer>
  );
};

export default AdminFooter;
