import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/auth/auth';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-sign-in',
  styleUrl: './sign-in.scss',
  templateUrl: './sign-in.html',
})
export class SignIn {
  private readonly changeDetector = inject(ChangeDetectorRef);
  visible = false;
  private readonly auth = inject(Auth);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  login = '';
  password = '';
  errorMessage = '';
  isSubmitting = false;

  submit(): void {
    if (this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.auth.signIn(this.login.trim(), this.password).subscribe({
      next: () => {
        this.isSubmitting = false;
        void this.router.navigateByUrl(this.safeReturnUrl());
      },
      error: (error: unknown) => {
        this.isSubmitting = false;
        this.errorMessage = this.signInError(error);
        this.changeDetector.markForCheck();
      },
    });
  }

  private safeReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
      ? returnUrl
      : '/';
  }

  private signInError(error: unknown): string {
    if (error instanceof HttpErrorResponse && error.status === 401) {
      return 'Email or password is incorrect.';
    }

    if (error instanceof HttpErrorResponse && error.status === 429)
      return 'Too many attempts. Wait a minute before trying again.';
    if (
      error instanceof HttpErrorResponse &&
      [0, 403, 200].includes(error.status)
    ) {
      return 'Cannot reach Rosy. Check your connection and Cloudflare Access, then try again.';
    }

    return 'Sign-in failed. Please try again.';
  }
}
