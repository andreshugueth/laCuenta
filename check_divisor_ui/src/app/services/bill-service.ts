import { computed, Injectable, signal, WritableSignal } from '@angular/core';
import { BillItem } from '../interfaces/bill';
import { Person, PersonTotal } from '../interfaces/user';

@Injectable({
  providedIn: 'root',
})
export class BillService {
  items: WritableSignal<BillItem[]> = signal([]);
  people: WritableSignal<Person[]> = signal([]);
  tipPercentage = signal(0);
  isAddingItem = signal(false);

  readonly personColors = [
    '#ec6d13',
    '#3b82f6',
    '#8b5cf6',
    '#a855f7',
    '#ec4899',
    '#ef4444',
    '#f97316',
    '#eab308',
    '#84cc16',
    '#22c55e',
  ];

  constructor() {
    this.resetCalculator();
  }

  personTotals = computed<PersonTotal[]>(() => {
    const totals = this.people().map((p) => ({
      person: p,
      subtotal: 0,
    }));

    this.items().forEach((item) => {
      item.payers.forEach((payerId) => {
        if (payerId !== null) {
          const personIndex = totals.findIndex((t) => t.person.id === payerId);
          if (personIndex !== -1) {
            totals[personIndex].subtotal += item.price;
          }
        }
      });
    });

    const tipRate = this.tipPercentage() / 100;
    return totals.map((personTotal) => {
      const tip = personTotal.subtotal * tipRate;
      return { ...personTotal, tip, total: personTotal.subtotal + tip };
    });
  });

  grandTotal = computed(() => this.personTotals().reduce((sum, p) => sum + p.total, 0));

  setTip(percentage: number): void {
    this.tipPercentage.set(percentage);
  }

  updatePeopleCount(count: number): void {
    const currentPeople = this.people();
    const currentCount = currentPeople.length;

    if (count > currentCount) {
      const newPeople: Person[] = [];
      for (let i = currentCount + 1; i <= count; i++) {
        newPeople.push({ id: i, name: `Persona ${i}` });
      }
      this.people.update((p) => [...p, ...newPeople]);
    } else if (count < currentCount) {
      const removedPeopleIds = currentPeople.slice(count).map((p) => p.id);
      this.people.update((p) => p.slice(0, count));

      this.items.update((items) =>
        items.map((item) => ({
          ...item,
          payers: item.payers.map((payer) =>
            removedPeopleIds.includes(payer as number) ? null : payer
          ),
        }))
      );
    }
  }

  updatePersonName(id: number, name: string): void {
    this.people.update((people) => people.map((p) => (p.id === id ? { ...p, name } : p)));
  }

  async addItem(name: string, quantity: number, price: number): Promise<void> {
    this.isAddingItem.set(true);
    try {
      const existingItemIndex = this.items().findIndex(
        (item) => item.name.toLowerCase() === name.toLowerCase() && item.price === price
      );

      if (existingItemIndex !== -1) {
        this.items.update((currentItems) => {
          const updatedItems = [...currentItems];
          const itemToUpdate = { ...updatedItems[existingItemIndex] };
          itemToUpdate.quantity += quantity;
          const newPayers = Array(quantity).fill(null);
          itemToUpdate.payers = [...itemToUpdate.payers, ...newPayers];
          updatedItems[existingItemIndex] = itemToUpdate;
          return updatedItems;
        });
      } else {
        // const emoji = await this.getEmojiForProduct(name);
        const newItem: BillItem = {
          id: Date.now(),
          name: name,
          category: 'food',
          price: price,
          quantity: quantity,
          emoji: '🍔',
          payers: Array(quantity).fill(null),
        };
        this.items.update((currentItems) => [...currentItems, newItem]);
      }
    } finally {
      this.isAddingItem.set(false);
    }
  }

  removeItem(id: number): void {
    this.items.update((items) => items.filter((item) => item.id !== id));
  }

  togglePayer(itemIndex: number, unitIndex: number, personId: number): void {
    this.items.update((currentItems) => {
      const itemsCopy = [...currentItems];
      const item = { ...itemsCopy[itemIndex] };
      const payersCopy = [...item.payers];

      payersCopy[unitIndex] = payersCopy[unitIndex] === personId ? null : personId;

      item.payers = payersCopy;
      itemsCopy[itemIndex] = item;
      return itemsCopy;
    });
  }

  resetCalculator(): void {
    this.items.set([]);
    this.people.set([]);
    this.tipPercentage.set(0);
    this.updatePeopleCount(2);
  }
}
