import { CartProvider } from '@/contexts/cart-context';
import PosLayout from './components/pos-layout';
import { creditClients } from '@/lib/data';

export default function POSPage() {
  return (
    <CartProvider>
      <PosLayout creditClients={creditClients}/>
    </CartProvider>
  );
}
