import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Icon } from '../../shared/components/icon/icon';

type LoginField = 'email' | 'password';

const PASSWORD_MIN_LENGTH = 8;

/**
 * Demo sign-in form. Nothing is sent or stored: no token, no password in storage (SAFE-05),
 * nothing written to the console (SAFE-08).
 */
@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, Icon],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly document = inject(DOCUMENT);
  private readonly language = inject(LanguageService);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(PASSWORD_MIN_LENGTH)]],
    remember: [false],
  });

  protected readonly passwordVisible = signal(false);
  protected readonly succeeded = signal(false);

  protected isInvalid(field: LoginField): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  protected errorFor(field: LoginField): string | null {
    const control = this.form.controls[field];
    if (!this.isInvalid(field)) {
      return null;
    }
    if (control.hasError('required')) {
      return this.language.translate('VALIDATION.REQUIRED');
    }
    if (control.hasError('email')) {
      return this.language.translate('VALIDATION.EMAIL');
    }
    return this.language.translate('VALIDATION.MIN_LENGTH', { min: PASSWORD_MIN_LENGTH });
  }

  protected togglePassword(): void {
    this.passwordVisible.update((visible) => !visible);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.succeeded.set(false);
      const first = (['email', 'password'] as const).find((field) => this.form.controls[field].invalid);
      if (first) {
        this.document.getElementById(`login-${first}`)?.focus();
      }
      return;
    }

    this.succeeded.set(true);
    this.form.controls.password.reset();
  }
}
