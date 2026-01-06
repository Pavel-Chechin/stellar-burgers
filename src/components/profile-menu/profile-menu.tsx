import { FC } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ProfileMenuUI } from '@ui';
import { useDispatch, RootState, useSelector } from '../../services/store';
import { userLogout } from '../../services/userSlice';

export const ProfileMenu: FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(userLogout())
      .unwrap()
      .then(() => {
        navigate('/login', { replace: true });
      })
      .catch((error) => {
        console.error('Ошибка при выходе из профиля:', error);
      });
  };
  const user = useSelector((state: RootState) => state.user.currentUser);

  return <ProfileMenuUI handleLogout={handleLogout} pathname={pathname} />;
};
