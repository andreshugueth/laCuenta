import { Component, inject } from '@angular/core';
import { BillService } from '../../services/bill-service';
import { AddItemForm } from '../add-item-form/add-item-form';
import { BillItemComponent } from '../bill-item/bill-item';

@Component({
  selector: 'app-bill-details',
  imports: [AddItemForm, BillItemComponent],
  templateUrl: './bill-details.html',
  styleUrl: './bill-details.css',
  standalone: true,
})
export class BillDetails {
  billService = inject(BillService);
}
