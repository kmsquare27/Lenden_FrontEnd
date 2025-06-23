import { Component } from '@angular/core';

@Component({
  selector: 'app-statistical-dashboard',
  templateUrl: './statistical-dashboard.component.html',
  styleUrls: ['./statistical-dashboard.component.scss'],
})
export class StatisticalDashboardComponent {
  data = [
    {
      name: 'Basic Info',
      segments: [
        {
          name: 'No of Customer',
          startValue: '43434',
          endValue: '998',
          changed: '3.3%',
          segments: [
            {
              name: 'No of Customer',
              startValue: '43434',
              endValue: '998',
              changed: '3.3%',
              segments: [
                {
                  name: 'urban',
                  startValue: '43434',
                  endValue: '998',
                  changed: '3.3%',
                  segments: [],
                },
                {
                  name: 'Rural',
                  startValue: '43434',
                  endValue: '998',
                  changed: '3.3%',
                  segments: [],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'Product Wise Info',
      segments: [
        {
          name: 'Utility Bill',
          startValue: '43434',
          endValue: '998',
          changed: '3.3%',
          segments: [
            {
              name: 'No of Customer',
              startValue: '43434',
              endValue: '998',
              changed: '3.3%',
              segments: [
                {
                  name: 'urban',
                  startValue: '43434',
                  endValue: '998',
                  changed: '3.3%',
                  segments: [],
                },
                {
                  name: 'Rural',
                  startValue: '43434',
                  endValue: '998',
                  changed: '3.3%',
                  segments: [],
                },
              ],
            },
          ],
        },
      ],
    },
  ];

  defaultDate = new Date(2025, 3, 1); // April 2025
  maxDate = new Date(2025, 5, 30);
}
