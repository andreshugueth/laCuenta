import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BillService } from '../../services/bill-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-add-item-form',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './add-item-form.html',
  styleUrl: './add-item-form.css',
  standalone: true,
})
export class AddItemForm {
  billService = inject(BillService);
  private fb = inject(FormBuilder);

  addItemForm = this.fb.group({
    itemName: ['', [Validators.required, Validators.pattern('^[a-zA-ZÀ-ÿ\u00f1\u00d1\\s]*$')]],
    itemQuantity: [1, [Validators.required, Validators.min(1)]],
    itemPrice: [null as number | null, [Validators.required, Validators.min(0)]],
  });

  async handleAddItem(): Promise<void> {
    if (this.addItemForm.invalid) {
      this.addItemForm.markAllAsTouched();
      return;
    }

    const { itemName, itemQuantity, itemPrice } = this.addItemForm.value;

    if (
      !itemName ||
      itemQuantity === null ||
      itemQuantity === undefined ||
      itemPrice === null ||
      itemPrice === undefined
    ) {
      return;
    }

    await this.billService.addItem(itemName, itemQuantity, itemPrice);

    this.addItemForm.reset({
      itemName: '',
      itemQuantity: 1,
      itemPrice: null,
    });
  }
}
