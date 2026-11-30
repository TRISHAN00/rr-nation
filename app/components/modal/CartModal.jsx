"use client";

import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";

export default function CartModal({ isOpen, onClose, cartItems = [], onRemove }) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose?.()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Cart Items</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {cartItems.length === 0 ? (
            <p className="text-center text-gray-500">No items in cart</p>
          ) : (
            <ul className="max-h-80 space-y-3 overflow-y-auto">
              {cartItems.map((item, index) => (
                <li
                  key={item.id ?? index}
                  className="flex items-center justify-between rounded bg-gray-50 p-3"
                >
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    {item.phone && (
                      <p className="text-sm text-gray-500">{item.phone}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="font-bold text-red-500"
                    onClick={() => onRemove?.(index)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <DialogFooter className="flex justify-between gap-2">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
