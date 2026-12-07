import { readFileSync } from 'node:fs';
import { Injectable } from '@nestjs/common';
import type { TemplateValues } from './templates/template-values.js';

@Injectable()
export class MailTemplateService {
  private readonly separator = '\n---\n';
  private readonly templates = {
    'quiz-invitation': this._loadTemplate('quiz-invitation'),
    'magic-link': this._loadTemplate('magic-link'),
    'organization-invitation': this._loadTemplate('organization-invitation'),
  };

  /**
   * Renders the fields used to send a plain-text email.
   * @param name - Name of the mail template.
   * @param values - Placeholder values for the selected template.
   * @returns The rendered subject and plain-text body as `{ subject, text }`.
   * @throws If the template references a placeholder missing from `values`.
   */
  renderMessage<N extends keyof TemplateValues>(
    name: N,
    values: TemplateValues[N],
  ) {
    const template = this.templates[name];
    const placeholders: Readonly<Record<string, string>> = values;
    const interpolate = (source: string) =>
      source.replace(/{{([^{}]*)}}/g, (_, key: string) => {
        if (!Object.hasOwn(placeholders, key)) {
          throw new Error(`Unknown placeholder "{{${key}}}" in ${name}.txt`);
        }
        return placeholders[key];
      });
    return {
      subject: interpolate(template.subject),
      text: interpolate(template.text),
    };
  }

  private _loadTemplate(name: keyof TemplateValues) {
    const file = new URL(`./templates/${name}.txt`, import.meta.url);
    const source = readFileSync(file, 'utf8')
      .replaceAll('\r\n', '\n')
      .trimEnd();
    const boundary = source.indexOf(this.separator);
    const subject = source.slice(0, boundary);
    const text = source.slice(boundary + this.separator.length);
    if (boundary < 1 || subject.includes('\n') || !text.trim()) {
      throw new Error(
        `Expected a subject, a --- line, and a body in ${name}.txt`,
      );
    }
    return { subject, text };
  }
}
