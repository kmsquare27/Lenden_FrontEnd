import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import {
  DynamicParameter,
  DropdownOption,
  FilterValues,
} from './dynamic-filter.interface';
import { DynamicFilterService } from './dynamic-filter.service';

@Component({
  selector: 'app-dynamic-filter',
  templateUrl: './dynamic-filter.component.html',
  styleUrls: ['./dynamic-filter.component.scss'],
})
export class DynamicFilterComponent implements OnInit, OnChanges {
  @Input() parameters: DynamicParameter[] = [];
  @Input() reportCode: string = '';
  @Input() initialFilters: FilterValues = {};
  @Output() filterApplied = new EventEmitter<FilterValues>();
  @Output() filterReset = new EventEmitter<void>();

  filterValues: FilterValues = {};
  visibleParameters: DynamicParameter[] = [];
  nonDateParameters: DynamicParameter[] = [];
  dateParameters: DynamicParameter[] = [];
  loadingDependencies: { [key: string]: boolean } = {};

  constructor(private dynamicFilterService: DynamicFilterService) {}

  ngOnInit(): void {
    this.initializeFilters();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['parameters'] && !changes['parameters'].firstChange) {
      this.initializeFilters();
    }
    if (changes['initialFilters'] && !changes['initialFilters'].firstChange) {
      this.applyInitialFilters();
    }
  }

  initializeFilters(): void {
    // Sort parameters by order and filter visible ones
    this.visibleParameters = this.parameters
      .filter(
        (p) =>
          p.isVisible &&
          p.parameterKey !== 'pageNumber' &&
          p.parameterKey !== 'pageSize'
      )
      .sort((a, b) => a.parameterOrder - b.parameterOrder);

    // Separate date and non-date parameters
    this.nonDateParameters = this.visibleParameters.filter(
      (p) => p.parameterDataType !== 'Date'
    );
    this.dateParameters = this.visibleParameters.filter(
      (p) => p.parameterDataType === 'Date'
    );

    // Initialize filter values
    this.visibleParameters.forEach((param) => {
      if (this.filterValues[param.parameterKey] === undefined) {
        this.filterValues[param.parameterKey] = null;
      }
    });

    // Apply initial filters if provided
    this.applyInitialFilters();
  }

  applyInitialFilters(): void {
    if (this.initialFilters && Object.keys(this.initialFilters).length > 0) {
      Object.keys(this.initialFilters).forEach((key) => {
        const value = this.initialFilters[key];
        if (value !== null && value !== undefined && value !== '') {
          // Find the parameter to check if it's a date field
          const param = this.visibleParameters.find(p => p.parameterKey === key);
          
          // Convert date strings back to Date objects for calendar component
          if (param && param.parameterDataType === 'Date' && typeof value === 'string') {
            this.filterValues[key] = this.parseDate(value);
          } else {
            this.filterValues[key] = value;
          }
        }
      });
    }
  }

  onValueChange(param: DynamicParameter, value: any): void {
    this.filterValues[param.parameterKey] = value;

    // Handle dependencies - clear and reload dependent fields
    if (param.hasDropdown) {
      this.handleDependentFields(param);
    }
  }

  handleDependentFields(changedParam: DynamicParameter): void {
    // Find parameters that depend on the changed parameter
    const dependentParams = this.visibleParameters.filter(
      (p) =>
        p.hasDependency &&
        p.dependencyParameterCode === changedParam.parameterCode
    );

    dependentParams.forEach((depParam) => {
      // Clear the dependent field value
      this.filterValues[depParam.parameterKey] = null;

      // Clear any fields that depend on this dependent field
      this.handleDependentFields(depParam);

      // Load new options if parent has a value
      if (this.filterValues[changedParam.parameterKey]) {
        this.loadDependentOptions(
          depParam,
          changedParam.parameterKey,
          this.filterValues[changedParam.parameterKey]
        );
      } else {
        // Clear options if parent value is cleared
        depParam.dropdownOptionDtoList = [];
      }
    });
  }

  loadDependentOptions(
    param: DynamicParameter,
    filterKey: string,
    filterValue: string
  ): void {
    this.loadingDependencies[param.parameterKey] = true;

    this.dynamicFilterService
      .getDependentOptions(
        this.reportCode,
        param.parameterCode,
        filterKey,
        filterValue
      )
      .subscribe({
        next: (options: DropdownOption[]) => {
          param.dropdownOptionDtoList = options;
          this.loadingDependencies[param.parameterKey] = false;
        },
        error: (err: any) => {
          console.error('Error loading dependent options:', err);
          param.dropdownOptionDtoList = [];
          this.loadingDependencies[param.parameterKey] = false;
        },
      });
  }

  onApply(): void {
    // Build query params from filter values, excluding null/undefined values
    const queryParams: FilterValues = {};

    Object.keys(this.filterValues).forEach((key) => {
      const value = this.filterValues[key];
      if (value !== null && value !== undefined && value !== '') {
        // Find the parameter to check if it's a date field
        const param = this.visibleParameters.find(p => p.parameterKey === key);
        
        // Format date values to yyyy-MM-dd
        if (param && param.parameterDataType === 'Date' && value instanceof Date) {
          queryParams[key] = this.formatDate(value);
        } else {
          queryParams[key] = value;
        }
      }
    });

    this.filterApplied.emit(queryParams);
  }

  onReset(): void {
    // Clear all filter values
    this.filterValues = {};
    this.visibleParameters.forEach((param) => {
      this.filterValues[param.parameterKey] = null;

      // Clear dependent dropdown options
      if (param.hasDependency) {
        param.dropdownOptionDtoList = [];
      }
    });

    this.filterReset.emit();
  }

  isFieldDisabled(param: DynamicParameter): boolean {
    // Disable dependent fields if parent value is not selected
    if (param.hasDependency && param.dependencyParameterCode) {
      const parentParam = this.visibleParameters.find(
        (p) => p.parameterCode === param.dependencyParameterCode
      );

      if (parentParam) {
        const parentValue = this.filterValues[parentParam.parameterKey];
        return !parentValue || parentValue === '';
      }
    }

    return false;
  }

  getInputType(dataType: string): string {
    switch (dataType) {
      case 'Integer':
        return 'number';
      case 'Date':
        return 'date';
      default:
        return 'text';
    }
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  parseDate(dateString: string): Date | null {
    if (!dateString) return null;
    
    // Handle yyyy-MM-dd format
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
      const day = parseInt(parts[2], 10);
      return new Date(year, month, day);
    }
    
    return null;
  }
}
