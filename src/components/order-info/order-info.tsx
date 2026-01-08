import { FC, useMemo, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Preloader } from '../ui/preloader';
import { OrderInfoUI } from '../ui/order-info';
import { TIngredient, TOrder } from '@utils-types';
import { useSelector } from '../../services/store';
import { selectOrderModalData } from '../../services/burgerConstructorSlice';
import { selectIngredients } from '../../services/ingredientsSlice';
import { selectFeedOrders } from '../../services/feedSlice';
import { getOrderByNumberApi } from '../../utils/burger-api';

export const OrderInfo: FC = () => {
  /** TODO: взять переменные orderData и ingredients из стора */
  /* const orderData = {
    createdAt: '',
    ingredients: [],
    _id: '',
    status: '',
    name: '',
    updatedAt: 'string',
    number: 0
  }; */

  const { number } = useParams<{ number: string }>();
  const modalOrder = useSelector(selectOrderModalData);
  const feedOrders = useSelector(selectFeedOrders);
  const allIngredients: TIngredient[] = useSelector(selectIngredients) ?? [];

  const [serverOrder, setServerOrder] = useState<TOrder | null>(null);
  const [isLoading, setLoading] = useState(true);

  const currentOrderData =
    modalOrder ??
    feedOrders.find((order) => String(order.number) === number) ??
    serverOrder;

  useEffect(() => {
    if (!currentOrderData && number) {
      setLoading(true);
      getOrderByNumberApi(Number(number))
        .then((responce) => {
          if (responce.orders && responce.orders.length > 0) {
            setServerOrder(responce.orders[0]);
          }
        })
        .catch((error) => console.error('Ошибка при получении заказа:', error))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [number, currentOrderData]);

  /* Готовим данные для отображения */
  const orderInfo = useMemo(() => {
    if (!currentOrderData || !allIngredients.length) return null;

    const date = new Date(currentOrderData.createdAt);

    type TIngredientsWithCount = {
      [key: string]: TIngredient & { count: number };
    };

    const ingredientsInfo = currentOrderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = allIngredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = { ...ingredient, count: 1 };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return { ...currentOrderData, ingredientsInfo, date, total };
  }, [currentOrderData, allIngredients]);

  if (isLoading || !orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
