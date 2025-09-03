import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole, LoginCredentials } from '../../../core/models/user.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule,
    MatIconModule, MatSnackBarModule, MatSelectModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {

    form:any;
    
      constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private snack: MatSnackBar
  ) {

     this.form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    role: [this.roles[2].value, Validators.required], // optional: your mock login derives role by email
  });

  }
  hide = true;
  loading = false;
  returnUrl = '/stores';

  roles = [
    { label: 'Admin', value: UserRole.ADMIN },
    { label: 'Regional Manager', value: UserRole.REGIONAL_MANAGER },
    { label: 'Store Manager', value: UserRole.STORE_MANAGER },
  ];

 


  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/stores';
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.getRawValue();
    const credentials: LoginCredentials = {
      email: email!,                 // ensure non-null since form is valid
      password: password!            // your AuthService validates 'password123'
      // role: this.form.value.role as UserRole // only include if your interface requires it
    };

    this.loading = true;
    this.auth.login(credentials).subscribe({
      next: () => {
        this.loading = false;
        this.snack.open('Logged in successfully', 'Close', { duration: 2000 });
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err: unknown) => {
        this.loading = false;
        const message = err instanceof Error ? err.message : 'Login failed';
        this.snack.open(message, 'Close', { duration: 3000 });
      }
    });
  }
}
