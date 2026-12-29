import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { TokenService } from 'src/app/servicios/token.service';

@Component({
  selector: 'app-logo-ap',
  templateUrl: './logo-ap.component.html',
  styleUrls: ['./logo-ap.component.css']
})
export class LogoAPComponent implements OnInit, OnDestroy {
  isLogged: boolean = false;
  isAdmin: boolean = false;
  private subs = new Subscription();

  constructor(private router: Router, private tokenService: TokenService) { }

  ngOnInit(): void {
    this.isLogged = this.tokenService.isLogged();
    this.isAdmin = this.tokenService.isAdmin();

    this.subs.add(
      this.tokenService.isLogged$.subscribe(logged => {
        this.isLogged = logged;
      })
    );
    this.subs.add(
      this.tokenService.isAdmin$.subscribe(admin => {
        this.isAdmin = admin;
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  login(): void {
    this.router.navigate(['/login']);
  }

  logout(): void {
    this.tokenService.logOut();
    this.router.navigate(['/']);
  }
}
