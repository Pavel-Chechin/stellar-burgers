import {
  ConstructorPage,
  Feed,
  ForgotPassword,
  Login,
  NotFound404,
  Profile,
  Register,
  ResetPassword
} from '@pages';
import ProfileOrders from '../../pages/profile-orders';
import '../../index.css';
import styles from './app.module.css';

import { AppHeader, Modal, OrderInfo, IngredientDetails } from '@components';
import { IngredientDetailsUI } from '@ui';

import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useMatch
} from 'react-router-dom';
import { useDispatch } from '../../services/store';
import { fetchIngredients } from '../../services/ingredientsSlice';
import { userFetch } from '../../services/userSlice';
import { ProtectedRoute } from '../routes/protectedRoute';
import { useEffect, FC } from 'react';

const MainLayout: FC = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  // Фоновая локация для модальных окон
  const backgroundLocation = location.state?.background;

  // Загрузка данных при монтировании приложения
  useEffect(() => {
    dispatch(fetchIngredients());

    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      dispatch(userFetch());
    }
  }, [dispatch]);

  // Закрытие модального окна с возвратом на предыдущую страницу
  const closeModal = () => navigate(-1);

  const profileOrderMatch = useMatch('/profile/orders/:number');
  const feedOrderMatch = useMatch('/feed/:number');
  const currentOrderNumber =
    profileOrderMatch?.params.number || feedOrderMatch?.params.number;

  return (
    <>
      <AppHeader />

      {/* Основные маршруты */}
      <Routes location={backgroundLocation || location}>
        <Route path='/' element={<ConstructorPage />} />
        <Route path='/feed' element={<Feed />} />

        {/* Публичные страницы заказов */}
        <Route path='/feed/:number' element={<OrderInfo />} />

        {/* Авторизация */}
        <Route
          path='/login'
          element={
            <ProtectedRoute onlyUnAuth>
              <Login />
            </ProtectedRoute>
          }
        />
        <Route
          path='/register'
          element={
            <ProtectedRoute onlyUnAuth>
              <Register />
            </ProtectedRoute>
          }
        />
        <Route
          path='/forgot-password'
          element={
            <ProtectedRoute onlyUnAuth>
              <ForgotPassword />
            </ProtectedRoute>
          }
        />
        <Route
          path='/reset-password'
          element={
            <ProtectedRoute onlyUnAuth>
              <ResetPassword />
            </ProtectedRoute>
          }
        />

        {/* Профиль */}
        <Route
          path='/profile'
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path='/profile/orders'
          element={
            <ProtectedRoute>
              <ProfileOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path='/profile/orders/:number'
          element={
            <ProtectedRoute>
              <OrderInfo />
            </ProtectedRoute>
          }
        />

        {/* Страница детали ингредиента */}
        <Route
          path='/ingredients/:id'
          element={
            <div className={styles.detailPageWrap}>
              <h3
                className={`text text_type_digits-default ${styles.detailHeader}`}
              >
                Детали ингредиента
              </h3>
              <IngredientDetails />
            </div>
          }
        />

        {/* 404 */}
        <Route path='*' element={<NotFound404 />} />
      </Routes>

      {/* Модальные окна — отображаются только при наличии background */}
      {backgroundLocation && (
        <Routes>
          {/* Модалка заказа из ленты */}
          <Route
            path='/feed/:number'
            element={
              <Modal title='' onClose={closeModal}>
                <OrderInfo />
              </Modal>
            }
          />

          {/* Модалка детали ингредиента */}
          <Route
            path='/ingredients/:id'
            element={
              <Modal title='Детали ингредиента' onClose={closeModal}>
                <IngredientDetails />
              </Modal>
            }
          />

          {/* Модалка заказа из профиля */}
          <Route
            path='/profile/orders/:number'
            element={
              <ProtectedRoute>
                <Modal title='' onClose={closeModal}>
                  <OrderInfo />
                </Modal>
              </ProtectedRoute>
            }
          />
        </Routes>
      )}
    </>
  );
};

const App: FC = () => (
  <div className={styles.app}>
    <BrowserRouter>
      <MainLayout />
    </BrowserRouter>
  </div>
);
export default App;
