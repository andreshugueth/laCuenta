import { Component, inject } from '@angular/core';
import { BillService } from '../../services/bill-service';
import { AddItemForm } from '../add-item-form/add-item-form';

@Component({
  selector: 'app-bill-details',
  imports: [AddItemForm],
  templateUrl: './bill-details.html',
  styleUrl: './bill-details.css',
  standalone: true,
})
export class BillDetails {
  billService = inject(BillService);
}
