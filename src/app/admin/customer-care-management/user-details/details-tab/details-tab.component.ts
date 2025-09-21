import { Component, Input } from '@angular/core';
import { UserDetails } from '../user-details-response.interface';

@Component({
  selector: 'app-details-tab',
  templateUrl: './details-tab.component.html',
  styleUrls: ['./details-tab.component.scss']
})
export class DetailsTabComponent {
  @Input() userDetails!: UserDetails;
  @Input() isLoading: boolean = false;

  constructor() { }
}
