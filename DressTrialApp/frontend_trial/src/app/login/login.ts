import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {
  email = '';
  password = '';
  isLoading = false;
  errorMsg = '';
  fieldErrors: { email?: string; password?: string } = {};

  constructor(private http: HttpClient, private router: Router) {}

  clearFieldError(field: 'email' | 'password'): void {
    this.fieldErrors[field] = undefined;
    this.errorMsg = '';
  }

  private validate(): boolean {
    const errors: string[] = [];

    if (!this.email.trim()) {
      errors.push('Email is required.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) {
      errors.push('Please enter a valid email address.');
    }

    if (!this.password) {
      errors.push('Password is required.');
    }

    if (errors.length > 0) {
      this.errorMsg = errors.join(' ');
      return false;
    }

    return true;
  }

  login(): void {
    this.errorMsg = '';
    if (!this.validate()) return;

    this.isLoading = true;

    this.http.post<{ msg: string; token: string; fullName: string }>(
      'http://localhost:5000/api/users/login',
      { email: this.email, password: this.password }
    ).subscribe({
      next: (res) => {
        console.log('Full response:', res);
        console.log('fullName:', res.fullName);

        localStorage.setItem('token', res.token);
        localStorage.setItem('userName', res.fullName);

        // Small delay ensures localStorage is set before AppComponent reads it
        setTimeout(() => {
          this.router.navigate(['/home']);
        }, 0);
      },
      error: (err) => {
        this.isLoading = false;
        const msg: string = err.error?.msg || '';
        if (
          msg.toLowerCase().includes('credentials') ||
          msg.toLowerCase().includes('password') ||
          msg.toLowerCase().includes('email') ||
          msg.toLowerCase().includes('user')
        ) {
          this.errorMsg = 'Incorrect email or password.';
        } else {
          this.errorMsg = 'Login failed. Please try again.';
        }
      }
    });
  }
}