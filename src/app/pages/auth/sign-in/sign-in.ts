import { apiError, validationErrors } from '../../../core/api/errors';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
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
  readonly auth = inject(Auth);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly destroy = inject(DestroyRef);
  fields: Record<string, string> = {};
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
    this.fields = {};
    this.auth
      .signIn(this.login.trim(), this.password)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: () => {
          this.isSubmitting = false;
          this.password = '';
          void this.router.navigateByUrl(this.safeReturnUrl(), {
            replaceUrl: true,
          });
        },
        error: (error: unknown) => {
          this.isSubmitting = false;
          this.errorMessage = apiError(error, true);
          this.fields = validationErrors(error);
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
}
