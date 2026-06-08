import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgIf, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements OnInit {
  menuActive = false;
  isCollectionsOpen = false;
  loggedInUser: string | null = null;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.loadUser();
    this.router.events.subscribe(() => {
      this.loadUser();
    });
  }

  loadUser(): void {
    if (typeof localStorage !== 'undefined') {
      const name = localStorage.getItem('userName');
      this.loggedInUser = (name && name !== 'undefined') ? name : null;
    }
  }

  toggleMenu(): void {
    this.menuActive = !this.menuActive;
  }

  toggleCollections(): void {
    this.isCollectionsOpen = !this.isCollectionsOpen;
  }

  closeMenu(): void {
    this.isCollectionsOpen = false;
    this.menuActive = false;
  }

  logout(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('userName');
    }
    this.loggedInUser = null;
    this.closeMenu();
    this.router.navigate(['/login']);
  }
}