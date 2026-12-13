import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import {
  ContentFieldComponentConfig,
  RelatedObjectDataComponentName,
  RelatedObjectDataFieldComponentConfig,
} from '@researchdatabox/sails-ng-common';
import { FormService } from '../form.service';
import { ContentComponent } from './content.component';

@Component({
  selector: 'redbox-related-object-data',
  template: `
    @if (isVisible) {
      <ng-container *ngTemplateOutlet="getTemplateRef('before')" />
      @if (previewFormService.isDraftPreview) {
        <p class="small text-muted">{{ 'form-preview-sample-results' | i18next }}</p>
      }
      <span class="rb-form-content" [class.rb-form-rich-text-content]="isRichTextContent" [innerHtml]="content"></span>
      <ng-container *ngTemplateOutlet="getTemplateRef('after')" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class RelatedObjectDataComponent extends ContentComponent {
  protected readonly previewFormService = inject(FormService);
  protected override logName = RelatedObjectDataComponentName;

  protected override shouldRenderWithTemplate(config: ContentFieldComponentConfig): boolean {
    return !!config?.template;
  }

  protected override buildTemplateContext(
    config: RelatedObjectDataFieldComponentConfig,
    formData: Record<string, unknown>
  ): Record<string, unknown> {
    return {
      ...super.buildTemplateContext(config, formData),
      relatedObjects: config.relatedObjects ?? [],
      accessDeniedOids: config.accessDeniedOids ?? [],
      failedOids: config.failedOids ?? [],
    };
  }
}
