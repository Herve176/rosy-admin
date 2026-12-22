import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  selector: 'app-settings-page',
  styleUrl: './settings-page.scss',
  templateUrl: './settings-page.html',
})
export class SettingsPage {
  storeName = 'Rosy Botanicals';
  contactEmail = 'hello@rosy.example';
  currency = 'USD';
  emailNotifications = true;
  lowStockAlerts = true;
  saved = false;

  saveSettings(): void {
    this.saved = true;
  }
}
