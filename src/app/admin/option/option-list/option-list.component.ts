import { Component, OnInit } from '@angular/core';
import {OptionService} from "../option.service";


@Component({
    selector: 'app-options',
    templateUrl: './option-list.component.html',
    styleUrls: ['./option-list.component.scss'],
    standalone: false
})
export class OptionListComponent implements OnInit {

  options: any = [];

  constructor(private optionService: OptionService) {
  }

  ngOnInit() {
    this.getOptions();
  }

  getOptions() {
    this.optionService.getOptions().subscribe(data => {
      this.options = data;
    });
  }

}

