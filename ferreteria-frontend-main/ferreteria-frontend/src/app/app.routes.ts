import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Inventory } from './pages/inventory/inventory';
import { Pos } from './pages/pos/pos';
import { Login } from './pages/login/login';
import { History } from './pages/history/history';
import { Users } from './pages/users/users';
import { authGuard } from './guards/auth.guard';

/**
 * Definición de las rutas principales de la aplicación.
 *
 * Configura la navegación del sistema de ferretería con las siguientes rutas:
 * - `/login` - Página de inicio de sesión (pública, sin guard).
 * - `/dashboard` - Panel de control con estadísticas y gráficos (protegida con authGuard).
 * - `/inventory` - Gestión del inventario de productos (protegida con authGuard).
 * - `/pos` - Punto de venta para registrar transacciones (protegida con authGuard).
 * - `/history` - Historial de ventas con generación de reportes (protegida con authGuard).
 * - `/users` - Administración de usuarios del sistema (protegida con authGuard).
 * - Ruta vacía y comodín (`**`) redirigen al login por defecto.
 */
export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'inventory', component: Inventory, canActivate: [authGuard] },
  { path: 'pos', component: Pos, canActivate: [authGuard] },
  { path: 'history', component: History, canActivate: [authGuard] },
  { path: 'users', component: Users, canActivate: [authGuard] },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
