import { Component } from '@angular/core';
import { BillDetails } from '../../components/bill-details/bill-details';

@Component({
  selector: 'app-home',
  imports: [BillDetails],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  standalone: true,
})
export class HomeComponent {}
