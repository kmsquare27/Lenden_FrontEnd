import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'cameltoTitleCase',
    standalone: false
})
export class CameltoTitleCasePipe implements PipeTransform {

  transform(value: string): string {
    if (!value) return '';

    // Insert space before capital letters
    value = value.replace(/([a-z])([A-Z])/g, '$1 $2');

    // Capitalize first letter of each word
    return value.replace(/\w\S*/g, (txt) =>
      txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase()
    );
  }

}
