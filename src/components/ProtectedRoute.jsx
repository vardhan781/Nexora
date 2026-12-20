import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ menuCode, children }) => {
  const { user, menus, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const hasMenuAccess = (menuList, code) => {
    return menuList.some(
      (menu) =>
        menu.menuCode === code || hasMenuAccess(menu.children || [], code),
    );
  };

  if (!hasMenuAccess(menus, menuCode)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
