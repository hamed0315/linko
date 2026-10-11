
'use client';

import { useState } from 'react';
import { FoodCard } from './food-card';
import { ItemModal } from './item-modal';
import type { Item } from '../types';

export function FoodGrid({ items }: { items: Item[] }) {
  const [selected, setSelected] = useState<Item | null>(null);

  if (items.length === 0) return null;

  return (
    <>
      <div className="px-4 flex flex-col gap-4">
        {items.map((item, i) => (
          <FoodCard key={item.id} item={item} onOpen={setSelected} priority={i < 2} />
        ))}
      </div>

      <ItemModal item={selected} open={!!selected} onClose={() => setSelected(null)} />
    </>
  );
}
