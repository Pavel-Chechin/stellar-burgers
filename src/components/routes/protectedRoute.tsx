import { useLocation, Navigate } from 'react-router-dom';
import { ReactElement } from 'react';
import { useSelector } from '../../services/store';

type ProtectedRouteProps = {
  children: ReactElement;
  onlyUnAuth?: boolean;
};

export const ProtectedRoute = ({
  children,
  onlyUnAuth = false
}: ProtectedRouteProps) => {
  const location = useLocation();

  const { currentUser, isLoading } = useSelector((state) => state.user);
  // пока идёт проверка авторизации — ничего не рендерим
  if (isLoading) {
    return null;
  }

  if (onlyUnAuth && currentUser) {
    const from = location.state?.from || { pathname: '/' };
    return <Navigate to={from} replace />;
  }

  if (!onlyUnAuth && !currentUser) {
    return <Navigate to='/login' replace state={{ from: location }} />;
  }
  return children;
};
