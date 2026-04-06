import { Component, inject } from '@angular/core';
import { BillService } from '../../services/bill-service';

@Component({
  selector: 'app-summary-panel',
  imports: [],
  templateUrl: './summary-panel.html',
  styleUrl: './summary-panel.css',
  standalone: true,
})
export class SummaryPanelComponent {
  billService = inject(BillService);

  fmt(n: number): string {
    return n.toFixed(2);
  }
}
