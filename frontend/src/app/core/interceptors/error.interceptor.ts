import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

/**
 * Functional HTTP interceptor for global error handling.
 * Catches HTTP errors and routes user-friendly messages to ToastService.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const toast = inject(ToastService);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            let message = 'An unexpected error occurred';

            if (error.status === 0) {
                message = 'Cannot reach the server. Please check your connection.';
            } else if (error.status === 404) {
                message = 'Resource not found.';
            } else if (error.status === 422) {
                message = error.error?.detail || 'Invalid request data.';
            } else if (error.status >= 500) {
                message = 'Server error. Please try again later.';
            } else if (error.error?.message) {
                message = error.error.message;
            }

            toast.show(message, 'error');
            return throwError(() => new Error(message));
        })
    );
};
