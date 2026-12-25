import { HttpErrorResponse } from '@angular/common/http';

export class AdminRequired extends Error {}

export function apiError(error: unknown, login = false): string {
  if (error instanceof AdminRequired)
    return 'This account does not have administrator access.';
  if (error instanceof HttpErrorResponse) {
    switch (error.status) {
      case 0:
        return 'Cannot reach Rosy. Check your connection and try again.';
      case 401:
        return login
          ? 'Email or password is incorrect.'
          : 'Session expired. Please sign in again.';
      case 403:
        return 'Access denied. Check your administrator permissions.';
      case 404:
        return 'This product could not be found.';
      case 422:
        return 'Check the highlighted fields and try again.';
      case 429:
        return 'Too many requests. Wait a minute before trying again.';
    }
    if (error.status >= 500)
      return 'The store service is temporarily unavailable. Please try again later.';
  }
  return 'Unexpected response from Rosy. Check service availability and try again.';
}

export function validationErrors(error: unknown): Record<string, string> {
  const fields: Record<string, string> = {};
  if (error instanceof HttpErrorResponse && error.status === 422) {
    const messages = error.error?.errors;
    for (const field of [
      'email',
      'password',
      'name',
      'description',
      'image_url',
      'price',
    ]) {
      const message = messages?.[field]?.[0];
      if (
        typeof message === 'string' &&
        message.length <= 250 &&
        !/[<>]/.test(message)
      )
        fields[field] = message;
    }
  }
  return fields;
}
