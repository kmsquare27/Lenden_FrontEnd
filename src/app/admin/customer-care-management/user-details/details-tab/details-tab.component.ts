import { Component, Input } from '@angular/core';
import { UserDetailsData } from '../user-details-response.interface';

@Component({
  selector: 'app-details-tab',
  templateUrl: './details-tab.component.html',
  styleUrls: ['./details-tab.component.scss'],
  standalone: false,
})
export class DetailsTabComponent {
  @Input() userDetailsData!: UserDetailsData;
  @Input() isLoading: boolean = false;

  constructor() {}
}
