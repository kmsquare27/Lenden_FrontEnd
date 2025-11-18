import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'propertyName',
  standalone: false,
})
export class PropertyNamePipe implements PipeTransform {
  /**
   * Transforms property names to proper display format
   * Examples:
   * - "walletNo" -> "Wallet No"
   * - "activityName" -> "Activity Name"
   * - "Wallet No" -> "Wallet No" (already formatted)
   * - "activity_name" -> "Activity Name"
   */
  transform(value: string): string {
    if (!value) return '';

    // If already contains spaces, assume it's properly formatted
    if (value.includes(' ')) {
      return this.capitalizeWords(value);
    }

    // Handle snake_case
    if (value.includes('_')) {
      return this.capitalizeWords(value.replace(/_/g, ' '));
    }

    // Handle camelCase
    const result = value
      // Insert space before capital letters
      .replace(/([A-Z])/g, ' $1')
      // Insert space before numbers
      .replace(/([0-9]+)/g, ' $1')
      // Clean up any extra spaces
      .replace(/\s+/g, ' ')
      .trim();

    return this.capitalizeWords(result);
  }

  private capitalizeWords(str: string): string {
    return str
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
}
