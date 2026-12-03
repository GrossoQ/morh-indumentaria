// lib/store/cart.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  id: string; // Un ID único generado al agregar
  type: "SINGLE" | "JACKET_PANTS" | "FULL_SET";
  quantity: number;
  
  // Datos para mostrar en el carrito
  title: string;
  imageUrl: string | null;
  price: number; // Precio final (puede ser el del conjunto con descuento)
  
  // Variantes elegidas (IDs de la base de datos)
  jacketVariantId?: string;
  pantsVariantId?: string;
  capVariantId?: string;
  
  // Datos visuales (talle y color)
  jacketSize?: string;
  pantsSize?: string;
  capSize?: string;
  color: string;
};

type CartStore = {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

            addItem: (newItem) => {
        set((state) => {
          // Buscamos si ya existe un ítem idéntico en el carrito
          const existingItemIndex = state.items.findIndex((item) => 
            item.title === newItem.title &&
            item.color === newItem.color &&
            item.jacketSize === newItem.jacketSize &&
            item.pantsSize === newItem.pantsSize &&
            item.capSize === newItem.capSize &&
            item.type === newItem.type
          );

          // Si ya existe, le sumamos la cantidad
          if (existingItemIndex >= 0) {
            const updatedItems = [...state.items];
            updatedItems[existingItemIndex] = {
              ...updatedItems[existingItemIndex],
              quantity: updatedItems[existingItemIndex].quantity + newItem.quantity,
            };
            return { items: updatedItems, isOpen: true };
          }

          // Si no existe, lo agregamos como nuevo
          const id = Math.random().toString(36).substring(2, 9);
          return {
            items: [...state.items, { ...newItem, id }],
            isOpen: true,
          };
        });
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        }));
      },

      updateQuantity: (id, quantity) => {
        if (quantity < 1) return;
        set((state) => ({
          items: state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
        }));
      },

      clearCart: () => set({ items: [] }),

      getTotal: () => {
        return get().items.reduce((acc, item) => acc + item.price * item.quantity, 0);
      },

      getItemCount: () => {
        return get().items.reduce((acc, item) => acc + item.quantity, 0);
      },
    }),
    {
      name: "ambos-medicos-cart", // Nombre en el localStorage
    }
  )
);