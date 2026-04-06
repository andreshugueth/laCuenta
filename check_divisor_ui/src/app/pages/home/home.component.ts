import { Component, inject } from '@angular/core';
import { BillDetails } from '../../components/bill-details/bill-details';
import { PeoplePanelComponent } from '../../components/people-panel/people-panel';
import { TipPanelComponent } from '../../components/tip-panel/tip-panel';
import { SummaryPanelComponent } from '../../components/summary-panel/summary-panel';
import { BillService } from '../../services/bill-service';

@Component({
  selector: 'app-home',
  imports: [BillDetails, PeoplePanelComponent, TipPanelComponent, SummaryPanelComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  standalone: true,
})
export class HomeComponent {
  billService = inject(BillService);
}
