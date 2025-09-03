// core/guards/auth.guard.ts
import { Injectable } from '@angular/core';
import {
  CanActivate, CanActivateChild, CanMatch, Route, UrlSegment,
  ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanActivateChild, CanMatch {
  constructor(private auth: AuthService, private router: Router) {}

  canMatch(route: Route, segments: UrlSegment[]): boolean | UrlTree {
    const url = '/' + segments.map(s => s.path).join('/');
    const roles = (route.data?.['roles'] as UserRole[] | undefined) ?? [];
    return this.eval(roles, url);
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    const roles = (route.data?.['roles'] as UserRole[] | undefined) ?? [];
    return this.eval(roles, state.url);
  }

  canActivateChild(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    const roles = (route.data?.['roles'] as UserRole[] | undefined) ?? [];
    return this.eval(roles, state.url);
  }

  private eval(required: UserRole[], url: string): boolean | UrlTree {
    if (!this.auth.isAuthenticated()) {
      return this.router.createUrlTree(['/login'], { queryParams: { returnUrl: url } });
    }
    if (required.length && !this.auth.hasAnyRole(required)) {
      return this.router.createUrlTree(['/unauthorized']);
    }
    return true;
  }
}
