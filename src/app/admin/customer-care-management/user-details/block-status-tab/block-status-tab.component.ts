import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-block-status-tab',
  templateUrl: './block-status-tab.component.html',
  styleUrls: ['./block-status-tab.component.scss']
})
export class BlockStatusTabComponent {
  @Input() userDetails: any = {};
  @Input() isLoading: boolean = false;

  constructor() { }
}
