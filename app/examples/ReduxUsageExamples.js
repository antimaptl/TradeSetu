/**
 * Example: How to use Redux in your screens
 * 
 * This file demonstrates various use cases for the Redux authentication system
 */

import { useDispatch, useSelector } from 'react-redux';
import {
  loginRequest,
  logoutRequest,
  refreshTokenRequest,
  getSessionsRequest,
  revokeAllSessionsRequest,
  getUserProfileRequest,
  updateUserProfileRequest,
  changePasswordRequest,
  selectAuth,
  selectUser,
  selectApp,
} from '../store';

/**
 * 1. LOGIN EXAMPLE
 */
export const loginExample = () => {
  const dispatch = useDispatch();
  
  const handleLogin = (email, password) => {
    dispatch(loginRequest({ email, password }));
  };

  // Usage:
  // handleLogin('hcladmin@hcl.com', 'Rohit@123');
};

/**
 * 2. LOGOUT EXAMPLE
 */
export const logoutExample = () => {
  const dispatch = useDispatch();
  
  const handleLogout = () => {
    dispatch(logoutRequest());
  };

  // Usage:
  // handleLogout();
};

/**
 * 3. ACCESS USER DATA EXAMPLE
 */
export const accessUserDataExample = () => {
  const { user, isAuthenticated, isLoading, error } = useSelector(selectAuth);
  
  if (isAuthenticated && user) {
    console.log('User Name:', user.name);
    console.log('User Email:', user.email);
    console.log('User Role:', user.role);
    console.log('Company ID:', user.company_id);
  }

  return { user, isAuthenticated, isLoading, error };
};

/**
 * 4. CHECK AUTHENTICATION STATUS EXAMPLE
 */
export const checkAuthStatusExample = () => {
  const { isAuthenticated } = useSelector(selectAuth);
  
  if (isAuthenticated) {
    // Navigate to home
    console.log('User is authenticated');
  } else {
    // Navigate to login
    console.log('User is not authenticated');
  }
};

/**
 * 5. HANDLE ERRORS EXAMPLE
 */
export const handleErrorsExample = () => {
  const { error } = useSelector(selectAuth);
  
  if (error) {
    // Show error message to user
    alert(error);
  }
};

/**
 * 6. GET ACTIVE SESSIONS EXAMPLE
 */
export const getSessionsExample = () => {
  const dispatch = useDispatch();
  const { sessions } = useSelector(selectAuth);
  
  const fetchSessions = () => {
    dispatch(getSessionsRequest());
  };

  // Usage:
  // fetchSessions();
  // console.log('Active sessions:', sessions);
};

/**
 * 7. REVOKE ALL SESSIONS EXAMPLE
 */
export const revokeAllSessionsExample = () => {
  const dispatch = useDispatch();
  
  const revokeAll = () => {
    dispatch(revokeAllSessionsRequest());
  };

  // Usage:
  // revokeAll();
};

/**
 * 8. UPDATE USER PROFILE EXAMPLE
 */
export const updateProfileExample = () => {
  const dispatch = useDispatch();
  
  const updateProfile = (updates) => {
    dispatch(updateUserProfileRequest(updates));
  };

  // Usage:
  // updateProfile({ name: 'New Name', email: 'newemail@example.com' });
};

/**
 * 9. CHANGE PASSWORD EXAMPLE
 */
export const changePasswordExample = () => {
  const dispatch = useDispatch();
  
  const changePassword = (oldPassword, newPassword) => {
    dispatch(changePasswordRequest({ oldPassword, newPassword }));
  };

  // Usage:
  // changePassword('oldPass123', 'newPass456');
};

/**
 * 10. PROTECTED ROUTE EXAMPLE
 */
export const ProtectedRouteExample = ({ children, navigation }) => {
  const { isAuthenticated } = useSelector(selectAuth);
  
  React.useEffect(() => {
    if (!isAuthenticated) {
      navigation.replace('SignIn');
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return null;
  }

  return children;
};

/**
 * 11. FULL COMPONENT EXAMPLE
 */
export const FullComponentExample = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, isLoading, error } = useSelector(selectAuth);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  // Handle login
  const handleLogin = () => {
    dispatch(loginRequest({ email, password }));
  };

  // Handle logout
  const handleLogout = () => {
    dispatch(logoutRequest());
  };

  // Navigate to home when authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      navigation.replace('DrawerNavigation');
    }
  }, [isAuthenticated]);

  return (
    // Your JSX here
    null
  );
};

/**
 * API ENDPOINTS REFERENCE
 * 
 * Base URL: http://localhost:5000/api
 * 
 * POST /auth/login
 * POST /auth/logout
 * POST /auth/refresh-token
 * GET /auth/sessions
 * POST /auth/revoke-all-sessions
 * 
 * GET /user/profile
 * PUT /user/profile
 * POST /user/change-password
 * GET /user/users
 */
