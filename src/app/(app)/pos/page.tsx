import { CartProvider } from '@/contexts/cart-context';
import PosLayout from './components/pos-layout';

export default function POSPage() {
  return (
    <CartProvider>
      <PosLayout />
    </CartProvider>
  );
}
