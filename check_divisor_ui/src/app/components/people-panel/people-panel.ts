import { Component, inject } from '@angular/core';
import { BillService } from '../../services/bill-service';

@Component({
  selector: 'app-people-panel',
  imports: [],
  templateUrl: './people-panel.html',
  styleUrl: './people-panel.css',
  standalone: true,
})
export class PeoplePanelComponent {
  billService = inject(BillService);
}
