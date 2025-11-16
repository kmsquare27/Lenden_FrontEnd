import { Injectable } from '@angular/core';
import { isAfter } from 'date-fns';
import { AlertService } from './alert.service';

export interface DateRangeConstraints {
    maxToDate: Date;
    minToDate: Date;
    maxFromDate: Date;
}

export interface DateRangeValidationResult {
    isValid: boolean;
    errorMessage?: string;
}

@Injectable({
    providedIn: 'root',
})
export class DateRangeValidationService {
    constructor(private alertService: AlertService) { }

    /**
     * Get initial date constraints
     */
    getInitialConstraints(): DateRangeConstraints {
        const today = new Date();
        return {
            maxToDate: new Date(today),
            minToDate: new Date(today),
            maxFromDate: new Date(today),
        };
    }

    /**
     * Validate that fromDate is not in the future
     */
    validateFromDateNotInFuture(fromDate: Date | null): DateRangeValidationResult {
        if (!fromDate) {
            return { isValid: true };
        }

        const from = new Date(fromDate);
        const today = new Date();

        if (isAfter(from, today)) {
            return {
                isValid: false,
                errorMessage: 'From Date cannot be in the future. Please select a valid date.',
            };
        }

        return { isValid: true };
    }

    /**
     * Validate that fromDate is not greater than toDate
     */
    validateDateRange(fromDate: Date | null, toDate: Date | null): DateRangeValidationResult {
        if (!fromDate || !toDate) {
            return { isValid: true };
        }

        const from = new Date(fromDate);
        const to = new Date(toDate);

        if (isAfter(from, to)) {
            return {
                isValid: false,
                errorMessage: 'From Date cannot be greater than To Date. Please adjust the date range.',
            };
        }

        return { isValid: true };
    }

    /**
     * Validate date range for filtering
     */
    validateDateRangeForFilter(fromDate: Date | null, toDate: Date | null): DateRangeValidationResult {
        // First validate fromDate is not in future
        const futureValidation = this.validateFromDateNotInFuture(fromDate);
        if (!futureValidation.isValid) {
            return {
                isValid: false,
                errorMessage: 'From Date cannot be in the future. Please adjust the date range.',
            };
        }

        // Then validate date range
        return this.validateDateRange(fromDate, toDate);
    }

    /**
     * Validate date range for download request
     */
    validateDateRangeForDownload(fromDate: Date | null, toDate: Date | null): DateRangeValidationResult {
        if (!fromDate || !toDate) {
            return {
                isValid: false,
                errorMessage: 'Please select both From Date and To Date for download request.',
            };
        }

        // Validate fromDate is not in future
        const futureValidation = this.validateFromDateNotInFuture(fromDate);
        if (!futureValidation.isValid) {
            return {
                isValid: false,
                errorMessage: 'From Date cannot be in the future. Please adjust the date range for download.',
            };
        }

        // Validate date range
        const rangeValidation = this.validateDateRange(fromDate, toDate);
        if (!rangeValidation.isValid) {
            return {
                isValid: false,
                errorMessage: 'From Date cannot be greater than To Date. Please adjust the date range for download.',
            };
        }

        return { isValid: true };
    }

    /**
     * Set max date constraints when fromDate changes
     */
    setMaxToDateConstraints(
        fromDate: Date | null,
        currentToDate: Date | null
    ): {
        constraints: DateRangeConstraints;
        shouldResetToDate: boolean;
    } {
        const today = new Date();
        const constraints: DateRangeConstraints = {
            maxToDate: new Date(today),
            minToDate: fromDate ? new Date(fromDate) : new Date(today),
            maxFromDate: new Date(today),
        };

        let shouldResetToDate = false;

        if (fromDate) {
            const from = new Date(fromDate);

            // If toDate is already set and is before the new fromDate, reset it
            if (currentToDate && isAfter(from, currentToDate)) {
                shouldResetToDate = true;
            }
        }

        return { constraints, shouldResetToDate };
    }

    /**
     * Validate and handle fromDate selection
     */
    handleFromDateSelection(
        fromDate: Date | null,
        currentToDate: Date | null
    ): {
        isValid: boolean;
        shouldResetFromDate: boolean;
        shouldResetToDate: boolean;
        constraints: DateRangeConstraints;
        errorMessage?: string;
    } {
        const futureValidation = this.validateFromDateNotInFuture(fromDate);

        if (!futureValidation.isValid) {
            return {
                isValid: false,
                shouldResetFromDate: true,
                shouldResetToDate: false,
                constraints: this.getInitialConstraints(),
                errorMessage: futureValidation.errorMessage,
            };
        }

        const { constraints, shouldResetToDate } = this.setMaxToDateConstraints(fromDate, currentToDate);

        return {
            isValid: true,
            shouldResetFromDate: false,
            shouldResetToDate,
            constraints,
        };
    }

    /**
     * Validate and handle toDate selection
     */
    handleToDateSelection(
        fromDate: Date | null,
        toDate: Date | null
    ): {
        isValid: boolean;
        shouldResetToDate: boolean;
        errorMessage?: string;
    } {
        const rangeValidation = this.validateDateRange(fromDate, toDate);

        if (!rangeValidation.isValid) {
            return {
                isValid: false,
                shouldResetToDate: true,
                errorMessage: 'To Date cannot be earlier than From Date. Please select a valid date range.',
            };
        }

        return {
            isValid: true,
            shouldResetToDate: false,
        };
    }

    /**
     * Show error message using alert service
     */
    showValidationError(message: string): void {
        this.alertService.showErrorMessage(message);
    }
}

