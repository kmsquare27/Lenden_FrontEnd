import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-tokenization-info-tab',
  templateUrl: './tokenization-info-tab.component.html',
  styleUrls: ['./tokenization-info-tab.component.scss']
})
export class TokenizationInfoTabComponent {
  @Input() userDetails: any = {};
  @Input() isLoading: boolean = false;

  constructor() { }
}
