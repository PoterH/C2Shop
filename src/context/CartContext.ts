import { createContext, useContext } from 'react';
import type { Product, LicenseOption } from '../data/products';

interface CartContextType {
  cartItems: Product[];
  cartAddVersion: number;
  isCartOpen: boolean;
  couponCode: string;
  subtotal: number;
  discountAmount: number;
  total: number;
  discountPercentage: number;
  addToCart: (
    product: Product,
    subOption?: 'recurrent' | 'avulso',
    licenseOption?: LicenseOption,
    deviceCount?: number
  ) => void;
  addOrderBump: (product: Product, licenseOption?: LicenseOption) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  updateQuantity: (key: string, quantity: number) => void;
  setIsCartOpen: (isOpen: boolean) => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
