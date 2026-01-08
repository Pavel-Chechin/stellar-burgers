import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { FC, useEffect } from 'react';
import { useSelector, useDispatch } from '../../services/store';
import { fetchFeed, selectFeedOrders } from '../../services/feedSlice';
import { selectIngredientsItems } from '../../services/ingredientsSlice';

export const Feed: FC = () => {
  /** TODO: взять переменную из стора */
  const dispatch = useDispatch();
  const orders = useSelector(selectFeedOrders);
  const ingredients = useSelector(selectIngredientsItems);

  useEffect(() => {
    dispatch(fetchFeed());
  }, [dispatch]);

  if (!orders.length || !ingredients.length) {
    return <Preloader />;
  }

  return (
    <FeedUI
      orders={orders}
      ingredients={ingredients}
      handleGetFeeds={() => dispatch(fetchFeed())}
    />
  );
};
