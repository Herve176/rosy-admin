import { CurrencyPipe } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Article {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
}

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-dashboard-page',
  styleUrl: './dashboard-page.scss',
  templateUrl: './dashboard-page.html',
})
export class DashboardPage {
  readonly articles: Article[] = [
    {
      id: 'article-1',
      name: 'Botanical Glow Serum',
      description: 'A nourishing daily serum for a radiant complexion.',
      price: 42,
      imageUrl: '',
    },
    {
      id: 'article-2',
      name: 'Rosewater Face Mist',
      description: 'A refreshing rosewater mist for everyday hydration.',
      price: 26,
      imageUrl: '',
    },
    {
      id: 'article-3',
      name: 'Daily Ritual Gift Set',
      description: 'A thoughtful set of skincare essentials.',
      price: 68,
      imageUrl: '',
    },
  ];
}
