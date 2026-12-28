import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

const TOKEN_KEY = 'AuthToken';
const USERNAME_KEY = 'AuthUserName';
const AUTHORITIES_KEY = 'AuthAuthorities';

@Injectable({
  providedIn: 'root'
})
export class TokenService {
  roles: Array<string> = [];

  private loggedInSubject = new BehaviorSubject<boolean>(this.hasToken());
  private adminSubject = new BehaviorSubject<boolean>(this.checkIsAdmin());

  public readonly isLogged$: Observable<boolean> = this.loggedInSubject.asObservable();
  public readonly isAdmin$: Observable<boolean> = this.adminSubject.asObservable();

  constructor() { }

  private hasToken(): boolean {
    return Boolean(window.sessionStorage.getItem(TOKEN_KEY));
  }

  private checkIsAdmin(): boolean {
    return this.hasToken() && this.getAuthorities().includes('ROLE_ADMIN');
  }

  private notifyStateChange(): void {
    this.loggedInSubject.next(this.hasToken());
    this.adminSubject.next(this.checkIsAdmin());
  }

  public isLogged(): boolean {
    return this.hasToken();
  }

  public isAdmin(): boolean {
    return this.checkIsAdmin();
  }

  public setToken(token: string): void {
    window.sessionStorage.removeItem(TOKEN_KEY);
    window.sessionStorage.setItem(TOKEN_KEY, token);
    this.notifyStateChange();
  }

  public getToken(): string | null {
    return window.sessionStorage.getItem(TOKEN_KEY);
  }

  public setUserName(userName: string): void {
    window.sessionStorage.removeItem(USERNAME_KEY);
    window.sessionStorage.setItem(USERNAME_KEY, userName);
  }

  public getUserName(): string | null {
    return window.sessionStorage.getItem(USERNAME_KEY);
  }

  public setAuthorities(authorities: any[]): void {
    window.sessionStorage.removeItem(AUTHORITIES_KEY);
    window.sessionStorage.setItem(AUTHORITIES_KEY, JSON.stringify(authorities));
    this.notifyStateChange();
  }

  public getAuthorities(): string[] {
    this.roles = [];
    const rawAuthorities = window.sessionStorage.getItem(AUTHORITIES_KEY);
    if (rawAuthorities) {
      try {
        const parsed = JSON.parse(rawAuthorities);
        if (Array.isArray(parsed)) {
          parsed.forEach((authority: any) => {
            if (typeof authority === 'string') {
              this.roles.push(authority);
            } else if (authority && authority.authority) {
              this.roles.push(authority.authority);
            }
          });
        }
      } catch (e) {
        console.error('Error parsing authorities', e);
      }
    }
    return this.roles;
  }

  public logOut(): void {
    window.sessionStorage.clear();
    this.roles = [];
    this.notifyStateChange();
  }
}