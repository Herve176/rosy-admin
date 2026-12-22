import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-password-reset',
  styleUrl: './password-reset.scss',
  templateUrl: './password-reset.html',
})
export class PasswordReset {
  email = '';
  notice = '';

  submit(): void {
    this.notice = 'Password recovery is not connected yet. Connect an authentication provider to send a reset email.';
  }
}
