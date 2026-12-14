import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { notifyError } from '../components/feedback';

// Notifies in an effect, not during render.
const RedirectToLogin = () => {
    useEffect(() => {
        notifyError('Please log in');
    }, []);
    return <Navigate to="/login" replace />;
};

const RoleCheck = ({ role, children }) => {
    const myRole = sessionStorage.getItem("myRole");
    if (myRole === null) return <RedirectToLogin />;
    if (myRole.toLowerCase() === role) return children;
    return <Navigate to={"/denied"} />;
};

export default RoleCheck
