import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';

export interface AppError {
  id: string;
  message: string;
  type: 'error' | 'warning' | 'info' | 'success';
  timestamp: Date;
  details?: any;
  dismissed: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  private errorsSubject = new BehaviorSubject<AppError[]>([]);
  public errors$ = this.errorsSubject.asObservable();

  private readonly MAX_ERRORS = 10;

  handleError(message: string, error?: any, type: AppError['type'] = 'error'): void {
    const appError: AppError = {
      id: this.generateId(),
      message: this.sanitizeMessage(message),
      type,
      timestamp: new Date(),
      details: this.extractErrorDetails(error),
      dismissed: false
    };

    this.addError(appError);
    this.logError(appError, error);
  }

  handleHttpError(error: HttpErrorResponse): void {
    let message: string;
    
    if (error.error?.message) {
      message = error.error.message;
    } else if (error.status === 0) {
      message = 'Network error. Please check your connection.';
    } else {
      message = `HTTP ${error.status}: ${error.statusText}`;
    }

    this.handleError(message, error);
  }

  dismissError(errorId: string): void {
    const currentErrors = this.errorsSubject.value;
    const updatedErrors = currentErrors.map(err => 
      err.id === errorId ? { ...err, dismissed: true } : err
    );
    this.errorsSubject.next(updatedErrors);
  }

  clearErrors(): void {
    this.errorsSubject.next([]);
  }

  showSuccess(message: string): void {
    this.handleError(message, null, 'success');
  }

  showInfo(message: string): void {
    this.handleError(message, null, 'info');
  }

  showWarning(message: string): void {
    this.handleError(message, null, 'warning');
  }

  private addError(error: AppError): void {
    const currentErrors = this.errorsSubject.value.filter(e => !e.dismissed);
    
    if (currentErrors.length >= this.MAX_ERRORS) {
      currentErrors.shift(); // Remove oldest error
    }
    
    this.errorsSubject.next([...currentErrors, error]);
  }

  private generateId(): string {
    return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private sanitizeMessage(message: string): string {
    // Remove technical details that shouldn't be shown to users
    return message
      .replace(/stack trace:/i, '')
      .replace(/at\s+.*\(.*\)/g, '')
      .replace(/\n\s*at\s+.*/g, '')
      .trim();
  }

  private extractErrorDetails(error: any): any {
    if (!error) return null;
    
    return {
      name: error.name,
      status: error.status,
      statusText: error.statusText,
      url: error.url,
      timestamp: new Date().toISOString()
    };
  }

  private logError(appError: AppError, originalError?: any): void {
    const logLevel = this.getLogLevel(appError.type);
    const logMessage = `[${appError.type.toUpperCase()}] ${appError.message}`;
    
    switch (logLevel) {
      case 'error':
        console.error(logMessage, originalError);
        break;
      case 'warn':
        console.warn(logMessage, originalError);
        break;
      case 'info':
        console.info(logMessage, originalError);
        break;
      default:
        console.log(logMessage, originalError);
    }
  }

  private getLogLevel(type: AppError['type']): string {
    switch (type) {
      case 'error':
        return 'error';
      case 'warning':
        return 'warn';
      case 'info':
      case 'success':
        return 'info';
      default:
        return 'log';
    }
  }
}
