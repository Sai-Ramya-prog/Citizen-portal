import { useEffect, useState } from "react";
import { adminUsersAPI } from "../../api";
import "../styles/AdminUsers.css";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, user: null });
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const { data } = await adminUsersAPI.getAll();
        setUsers(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleDeleteClick = (user) => {
    setDeleteModal({ show: true, user });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.user) return;
    
    try {
      setDeleting(true);
      await adminUsersAPI.delete(deleteModal.user._id);
      setUsers(users.filter((u) => u._id !== deleteModal.user._id));
      setDeleteModal({ show: false, user: null });
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModal({ show: false, user: null });
  };

  const getRoleBadgeClass = (role) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return 'role-admin';
      case 'moderator':
        return 'role-moderator';
      case 'user':
      default:
        return 'role-user';
    }
  };

  const getUserStats = () => {
    const totalUsers = users.length;
    const adminCount = users.filter(u => u.role?.toLowerCase() === 'admin').length;
    const moderatorCount = users.filter(u => u.role?.toLowerCase() === 'moderator').length;
    const regularUserCount = users.filter(u => u.role?.toLowerCase() === 'user').length;

    return { totalUsers, adminCount, moderatorCount, regularUserCount };
  };

  const stats = getUserStats();

  if (loading) {
    return (
      <div className="admin-users-container">
        <h2>users</h2>
        <div className="loading-state">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-users-container">
      <h2>users</h2>
      
      {/* Stats Overview */}
      <div className="users-stats">
        <div className="users-stat-card">
          <div className="users-stat-number">{stats.totalUsers}</div>
          <div className="users-stat-label">total users</div>
        </div>
        <div className="users-stat-card">
          <div className="users-stat-number">{stats.adminCount}</div>
          <div className="users-stat-label">admins</div>
        </div>
        <div className="users-stat-card">
          <div className="users-stat-number">{stats.moderatorCount}</div>
          <div className="users-stat-label">moderators</div>
        </div>
        <div className="users-stat-card">
          <div className="users-stat-number">{stats.regularUserCount}</div>
          <div className="users-stat-label">regular users</div>
        </div>
      </div>

      {/* Users Table */}
      {users.length === 0 ? (
        <div className="empty-state">
          <p>no users found</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>name</th>
                <th>email</th>
                <th>role</th>
                <th>actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`role-badge ${getRoleBadgeClass(user.role)}`}>
                      {user.role || 'user'}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      {/* <button 
                        className="edit-btn" 
                        onClick={() => console.log('Edit user:', user._id)}
                        title="Edit User"
                      >
                        ✏️ edit
                      </button> */}
                      <button 
                        className="delete-btn" 
                        onClick={() => handleDeleteClick(user)}
                        title="Delete User"
                      >
                        🗑️ delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="delete-modal-overlay">
          <div className="delete-modal">
            <div className="delete-modal-content">
              <h3>delete user</h3>
              <p>
                are you sure you want to delete <strong>{deleteModal.user?.name}</strong>? 
                this action cannot be undone and will permanently remove the user and all their data.
              </p>
              <div className="delete-modal-actions">
                <button 
                  className="btn btn-outline" 
                  onClick={handleDeleteCancel}
                  disabled={deleting}
                >
                  cancel
                </button>
                <button 
                  className="btn btn-danger" 
                  onClick={handleDeleteConfirm}
                  disabled={deleting}
                >
                  {deleting ? 'deleting...' : 'delete user'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;