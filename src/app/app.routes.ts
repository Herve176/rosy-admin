import { Routes } from '@angular/router';
import { DashboardPage } from './pages/dashboard/dashboard-page/dashboard-page';
import { OrderList } from './pages/orders/order-list/order-list';
import { OrderDetail } from './pages/orders/order-detail/order-detail';
import { ProductList } from './pages/products/product-list/product-list';
import { ProductForm } from './pages/products/product-form/product-form';
import { InventoryList } from './pages/inventory/inventory-list/inventory-list';
import { CustomerList } from './pages/customers/customer-list/customer-list';
import { CustomerDetail } from './pages/customers/customer-detail/customer-detail';
import { ReportsPage } from './pages/reports/reports-page/reports-page';
import { SettingsPage } from './pages/settings/settings-page/settings-page';
import { SignIn } from './pages/auth/sign-in/sign-in';
import { PasswordReset } from './pages/auth/password-reset/password-reset';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  { path: 'auth/sign-in', component: SignIn, title: 'Sign in | Rosy' },
  {
    path: 'auth/password-reset',
    component: PasswordReset,
    title: 'Reset password | Rosy',
  },
  {
    path: '',
    canActivateChild: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        component: DashboardPage,
        title: 'Overview | Rosy',
      },
      { path: 'orders', component: OrderList, title: 'Orders | Rosy' },
      {
        path: 'orders/detail',
        component: OrderDetail,
        title: 'Order details | Rosy',
      },
      { path: 'products', component: ProductList, title: 'Products | Rosy' },
      {
        path: 'products/new',
        component: ProductForm,
        title: 'Add product | Rosy',
      },
      {
        path: 'products/:id/edit',
        component: ProductForm,
        title: 'Edit product | Rosy',
      },
      {
        path: 'inventory',
        component: InventoryList,
        title: 'Inventory | Rosy',
      },
      { path: 'customers', component: CustomerList, title: 'Customers | Rosy' },
      {
        path: 'customers/detail',
        component: CustomerDetail,
        title: 'Customer details | Rosy',
      },
      { path: 'reports', component: ReportsPage, title: 'Reports | Rosy' },
      { path: 'settings', component: SettingsPage, title: 'Settings | Rosy' },
    ],
  },
  { path: '**', redirectTo: '' },
];
