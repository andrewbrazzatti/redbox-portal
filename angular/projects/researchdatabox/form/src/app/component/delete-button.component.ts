import { Component, computed, ChangeDetectionStrategy } from '@angular/core';
import {
  DeleteButtonComponentName,
  DeleteButtonFieldComponentDefinitionOutline,
} from '@researchdatabox/sails-ng-common';
import { createFormDeleteRequestedEvent } from '../form-state';
import { ButtonBaseComponent } from './button-base.component';

@Component({
  selector: 'redbox-form-delete-button',
  template: `
    @if (isVisible) {
      <ng-container *ngTemplateOutlet="getTemplateRef('before')" />
      <div class="rb-form-delete-button">
        <button #actionButton data-preview-action
          type="button"
          [class]="buttonCssClasses"
          (click)="delete(actionButton)"
          [disabled]="disabled()"
          [innerHtml]="displayLabel"
        ></button>
      </div>
      <ng-container *ngTemplateOutlet="getTemplateRef('after')" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class DeleteButtonComponent extends ButtonBaseComponent {
  public override logName = DeleteButtonComponentName;
  public override componentDefinition?: DeleteButtonFieldComponentDefinitionOutline;

  protected override fallbackVariantClass: string = 'btn-danger';

  protected readonly disabled = computed(() => {
    const canOpen = this.getFormComponent.previewMode || !!this.getFormComponent.oid()?.trim();
    return this.isDisabled || this.formStateFacade.isDeleting() || this.formStateFacade.isSaving() || !canOpen;
  });

  get displayLabel(): string {
    const label = this.translate(this.componentDefinition?.config?.label) ?? '';
    return label.trim() || this.formService.translate('@form-delete-button');
  }

  async delete(button?: HTMLButtonElement): Promise<void> {
    if (this.disabled() || !(await this.confirmDelete())) return;
    if (this.getFormComponent.previewMode) {
      this.getFormComponent.showPreviewActionNotice(button);
      return;
    }

    const redirectLocation = String(this.componentDefinition?.config?.redirectLocation ?? '').trim();
    this.eventBus.publish(
      createFormDeleteRequestedEvent({
        closeOnDelete: this.componentDefinition?.config?.closeOnDelete,
        redirectLocation: await this.resolveRedirectLocation(redirectLocation),
        redirectDelaySeconds: this.componentDefinition?.config?.redirectDelaySeconds,
        sourceId: this.name ?? undefined,
      })
    );
  }

  private async confirmDelete(): Promise<boolean> {
    const confirmationMessage = this.componentDefinition?.config?.confirmationMessage?.trim();
    if (!confirmationMessage) {
      return true;
    }

    return this.confirmationDialogService.confirm({
      title: this.componentDefinition?.config?.confirmationTitle,
      message: confirmationMessage,
      confirmLabel: this.componentDefinition?.config?.confirmButtonMessage,
      cancelLabel: this.componentDefinition?.config?.cancelButtonMessage,
      confirmButtonClass: this.resolveButtonCssClasses(this.buttonCssClasses, this.fallbackVariantClass),
    });
  }
}
