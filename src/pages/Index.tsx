import { Navigate } from 'react-router-dom';

/** Index redirects to the main app — Landing or Dashboard based on auth */
export default function Index() {
  return <Navigate to="/" replace />;
}
