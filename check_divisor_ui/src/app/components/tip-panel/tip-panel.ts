import { Component, inject, signal } from '@angular/core';
import { BillService } from '../../services/bill-service';

@Component({
  selector: 'app-tip-panel',
  imports: [],
  templateUrl: './tip-panel.html',
  styleUrl: './tip-panel.css',
  standalone: true,
})
export class TipPanelComponent {
  billService = inject(BillService);
  showCustomInput = signal(false);

  readonly presets = [10, 15, 20];

  selectPreset(value: number): void {
    this.billService.setTip(value);
    this.showCustomInput.set(false);
  }
}
