import { Component, inject, input } from '@angular/core';
import { BillItem } from '../../interfaces/bill';
import { Person } from '../../interfaces/user';
import { BillService } from '../../services/bill-service';

@Component({
  selector: 'app-bill-item',
  imports: [],
  templateUrl: './bill-item.html',
  styleUrl: './bill-item.css',
  standalone: true,
})
export class BillItemComponent {
  item = input.required<BillItem>();
  itemIndex = input.required<number>();

  billService = inject(BillService);

  getPersonColor(person: Person): string {
    return this.billService.personColors[(person.id - 1) % this.billService.personColors.length];
  }

  getPersonUnitCount(person: Person): number {
    return this.item().payers.filter((p) => p === person.id).length;
  }

  isAssigned(person: Person): boolean {
    return this.item().payers.includes(person.id);
  }

  isAtCapacity(person: Person): boolean {
    const hasNullSlot = this.item().payers.includes(null);
    return !hasNullSlot && this.getPersonUnitCount(person) === 0;
  }

  showPerUnit(): boolean {
    const assignedCount = this.item().payers.filter((p) => p !== null).length;
    return this.item().quantity > 1 && assignedCount > 1;
  }

  perUnitCost(): number {
    const assignedCount = this.item().payers.filter((p) => p !== null).length;
    return assignedCount > 0 ? this.item().price / assignedCount : 0;
  }

  togglePerson(person: Person): void {
    const payers = this.item().payers;
    const nullIndex = payers.indexOf(null);

    if (nullIndex !== -1) {
      this.billService.togglePayer(this.itemIndex(), nullIndex, person.id);
    } else {
      const lastPersonIndex = payers.lastIndexOf(person.id);
      if (lastPersonIndex !== -1) {
        this.billService.togglePayer(this.itemIndex(), lastPersonIndex, person.id);
      }
    }
  }
}
