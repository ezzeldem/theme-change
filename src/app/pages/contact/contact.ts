import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Icon } from '../../shared/components/icon/icon';
import { PageHero } from '../../shared/components/page-hero/page-hero';

type ContactField = 'name' | 'email' | 'subject' | 'message';

const MIN_LENGTH: Readonly<Partial<Record<ContactField, number>>> = { name: 2, message: 10 };

@Component({
  selector: 'app-contact-page',
  imports: [ReactiveFormsModule, TranslatePipe, Icon, PageHero],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactPage {
  private readonly document = inject(DOCUMENT);
  private readonly language = inject(LanguageService);

  protected readonly subjects: readonly { readonly value: string; readonly labelKey: string }[] = [
    { value: 'general', labelKey: 'CONTACT.SUBJECTS.GENERAL' },
    { value: 'quote', labelKey: 'CONTACT.SUBJECTS.QUOTE' },
    { value: 'support', labelKey: 'CONTACT.SUBJECTS.SUPPORT' },
  ];

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(MIN_LENGTH.name ?? 0)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', Validators.required],
    message: ['', [Validators.required, Validators.minLength(MIN_LENGTH.message ?? 0)]],
  });

  /** The name of the last sender, shown in the success message (kept in memory only). */
  protected readonly sentBy = signal<string | null>(null);
  protected readonly showErrorSummary = signal(false);

  protected isInvalid(field: ContactField): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  protected errorFor(field: ContactField): string | null {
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
    return this.language.translate('VALIDATION.MIN_LENGTH', { min: MIN_LENGTH[field] ?? 0 });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.showErrorSummary.set(true);
      this.sentBy.set(null);
      this.focusFirstInvalidField();
      return;
    }

    // Demo: no request is sent. A real app would post the form to its API here.
    this.showErrorSummary.set(false);
    this.sentBy.set(this.form.controls.name.value);
    this.form.reset();
  }

  private focusFirstInvalidField(): void {
    const fields: readonly ContactField[] = ['name', 'email', 'subject', 'message'];
    const first = fields.find((field) => this.form.controls[field].invalid);
    if (first) {
      this.document.getElementById(`contact-${first}`)?.focus();
    }
  }
}
