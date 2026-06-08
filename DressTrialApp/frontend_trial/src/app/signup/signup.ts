import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
  templateUrl: './signup.html',
  styleUrls: ['./signup.css']
})
export class Signup {
  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';
  isLoading = false;
  errorMsg = '';
  successMsg = '';
  fieldErrors: { fullName?: string; email?: string; password?: string; confirmPassword?: string } = {};

  constructor(private http: HttpClient, private router: Router) {}

  clearFieldError(field: 'fullName' | 'email' | 'password' | 'confirmPassword'): void {
    this.fieldErrors[field] = undefined;
    this.errorMsg = '';
    this.successMsg = '';
  }

  private validate(): boolean {
    const errors: string[] = [];

    if (!this.fullName.trim()) {
      errors.push('Full name is required.');
    } else if (this.fullName.trim().length < 2) {
      errors.push('Full name must be at least 2 characters.');
    }

    if (!this.email.trim()) {
      errors.push('Email is required.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) {
      errors.push('Please enter a valid email address.');
    }

    if (!this.password) {
      errors.push('Password is required.');
    } else {
      if (this.password.length < 8) errors.push('Password must be at least 8 characters.');
      if (!/[A-Z]/.test(this.password)) errors.push('Password must contain at least one uppercase letter.');
      if (!/[a-z]/.test(this.password)) errors.push('Password must contain at least one lowercase letter.');
      if (!/[0-9]/.test(this.password)) errors.push('Password must contain at least one number.');
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(this.password)) errors.push('Password must contain at least one special character.');
    }

    if (!this.confirmPassword) {
      errors.push('Please confirm your password.');
    } else if (this.password !== this.confirmPassword) {
      errors.push('Passwords do not match.');
    }

    if (errors.length > 0) {
      this.errorMsg = errors.join(' • ');
      return false;
    }

    return true;
  }

  getPasswordStrength(): string {
    let score = 0;
    if (this.password.length >= 8) score++;
    if (/[A-Z]/.test(this.password)) score++;
    if (/[a-z]/.test(this.password)) score++;
    if (/[0-9]/.test(this.password)) score++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(this.password)) score++;
    if (score <= 2) return 'Weak';
    if (score <= 4) return 'Medium';
    return 'Strong';
  }

  getPasswordStrengthClass(): string {
    const strength = this.getPasswordStrength();
    if (strength === 'Weak') return 'weak';
    if (strength === 'Medium') return 'medium';
    return 'strong';
  }

  signup(): void {
    this.errorMsg = '';
    this.successMsg = '';
    if (!this.validate()) return;

    this.isLoading = true;

    this.http.post<{ msg: string }>(
      'http://localhost:5000/api/users/signup',
      { fullName: this.fullName.trim(), email: this.email, password: this.password }
    ).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMsg = 'Account created! Redirecting to login…';
        setTimeout(() => this.router.navigate(['/login']), 1800);
      },
      error: (err) => {
        this.isLoading = false;
        const msg: string = err.error?.msg || '';
        if (msg.toLowerCase().includes('exists') || msg.toLowerCase().includes('already')) {
          this.errorMsg = 'An account with this email already exists.';
        } else {
          this.errorMsg = 'Signup failed. Please try again.';
        }
      }
    });
  }

  isStrongPassword(): boolean {
    return (
      this.password.length >= 8 &&
      /[A-Z]/.test(this.password) &&
      /[a-z]/.test(this.password) &&
      /[0-9]/.test(this.password) &&
      /[!@#$%^&*(),.?":{}|<>]/.test(this.password)
    );
  }

  passwordsMatch(): boolean {
    return (
      this.password.length > 0 &&
      this.confirmPassword.length > 0 &&
      this.password === this.confirmPassword
    );
  }
}