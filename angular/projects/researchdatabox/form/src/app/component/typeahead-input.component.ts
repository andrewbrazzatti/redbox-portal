import { Component, DestroyRef, inject, Input, signal, ChangeDetectionStrategy, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import {
  FormFieldBaseComponent,
  FormFieldCompMapEntry,
  FormFieldModel,
  HandlebarsTemplateService,
  ModifyOptions,
} from '@researchdatabox/portal-ng-common';
import {
  typeaheadCanStoreFreeText,
  typeaheadLabelMapping,
  typeaheadObjectFields,
  typeaheadMinChars,
  typeaheadMaxResults,
  normalizeStaticTypeaheadOption,
  typeaheadSelectedObject,
  typeaheadStoredField,
  typeaheadStoredLabel,
  typeaheadValueMapping,
  DynamicScriptResponse,
  handlebarsTemplate,
  HistoricalVocabMode,
  TypeaheadInputComponentName,
  TypeaheadInputDefaultNoResultsMessageKey,
  TypeaheadInputFieldComponentConfig,
  TypeaheadInputModelOptionValue,
  TypeaheadInputModelName,
  TypeaheadInputModelValueType,
  TypeaheadOption,
  TypeaheadSourceType,
  TypeaheadValueMode,
} from '@researchdatabox/sails-ng-common';
import { TypeaheadDirective, TypeaheadMatch } from 'ngx-bootstrap/typeahead';
import { defer, from, Observable } from 'rxjs';
import { set, toPath } from 'lodash-es';
import { FormComponent } from '../form.component';
import { FormService } from '../form.service';
import { TypeaheadDataService } from '../service/typeahead-data.service';

type TypeaheadStatus = 'idle' | 'loading' | 'no-results' | 'error' | 'misconfigured';

export class TypeaheadInputModel extends FormFieldModel<TypeaheadInputModelValueType> {
  protected override logName = TypeaheadInputModelName;
}

@Component({
  selector: 'redbox-typeahead-input',
  template: `
    @if (isVisible) {
      <ng-container *ngTemplateOutlet="getTemplateRef('before')" />
      <input
        type="text"
        class="form-control"
        [attr.aria-labelledby]="layoutLabelId"
        [attr.aria-label]="layoutLabelId ? null : (accessibleFieldLabel | i18next)"
        [attr.aria-required]="isRequired ? 'true' : null"
        [attr.aria-invalid]="!isValid ? 'true' : null"
        [formControl]="displayControl"
        [class.is-valid]="showValidState"
        [class.is-invalid]="!isValid"
        [placeholder]="placeholder | i18next"
        [title]="tooltip | i18next"
        [readonly]="isReadonly || readOnlyAfterSelectLocked"
        [attr.role]="'combobox'"
        [attr.aria-expanded]="isOpen"
        [attr.aria-autocomplete]="'list'"
        [attr.aria-busy]="searchState === 'loading'"
        [attr.aria-describedby]="layoutErrorDescription ? statusElementId + ' ' + layoutErrorDescription : statusElementId"
        [typeahead]="suggestions$"
        [typeaheadAsync]="true"
        [typeaheadMinLength]="minChars"
        [typeaheadWaitMs]="debounceMs"
        [typeaheadOptionsLimit]="maxResults"
        [typeaheadOptionField]="'label'"
        [typeaheadSingleWords]="false"
        [dropup]="false"
        [adaptivePosition]="true"
        [typeaheadScrollable]="true"
        (typeaheadOnShown)="onDropdownShown()"
        (typeaheadOnHidden)="onDropdownHidden()"
        (typeaheadOnPreview)="onHighlight($event)"
        (typeaheadOnSelect)="onSelect($event)"
        (blur)="onBlur()"
      />
      <div class="small mt-1 text-muted" [id]="statusElementId" aria-live="polite">
        @if (usesPreviewLookup) {
          {{ 'form-preview-sample-results' | i18next }}
        }
        @if (searchState === 'loading') {
          {{ '@form-typeahead-searching' | i18next }}
        }
        @if (searchState === 'no-results') {
          {{ noResultsMessageKey | i18next }}
        }
        @if (searchState === 'error') {
          {{ statusMessage || '@form-typeahead-lookup-failed' | i18next }}
        }
        @if (searchState === 'misconfigured') {
          @if (statusMessage === '@form-typeahead-no-lookup-service') {
            {{ statusMessage | i18next: { defaultValue: 'Suggestions are unavailable because this field has no lookup service.' } }}
          } @else {
            {{ statusMessage || '@form-typeahead-misconfigured' | i18next }}
          }
        }
      </div>
      <ng-container *ngTemplateOutlet="getTemplateRef('after')" />
    }
  `,
  styles: [
    `
      ::ng-deep typeahead-container.dropdown-menu {
        display: block !important;
        z-index: 5000;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class TypeaheadInputComponent extends FormFieldBaseComponent<TypeaheadInputModelValueType> {
  protected override logName = TypeaheadInputComponentName;

  public tooltip = '';
  public placeholder = '';
  @ViewChild(TypeaheadDirective) private typeahead?: TypeaheadDirective;

  public minChars = 2;
  public debounceMs = 250;
  public maxResults = 25;
  public allowFreeText = true;
  private readonly searchStateValue = signal<TypeaheadStatus>('idle');
  public get searchState(): TypeaheadStatus {
    return this.searchStateValue();
  }
  public set searchState(value: TypeaheadStatus) {
    this.searchStateValue.set(value);
  }
  public statusMessage = '';
  public statusElementId = 'typeahead-status';
  public noResultsMessageKey: string = TypeaheadInputDefaultNoResultsMessageKey;
  public isOpen = false;
  public readOnlyAfterSelectLocked = false;

  protected sourceType: TypeaheadSourceType = 'static';
  private queryId = '';
  private serviceId = '';
  private vocabRef = '';
  private provider = '';
  private resultArrayProperty = '';
  private labelField = 'label';
  private valueField = 'value';
  private valueMode: TypeaheadValueMode = 'value';
  private optionObjectFields: Record<string, string> = {};
  private cacheResults = true;
  private historicalVocabMode: HistoricalVocabMode = 'hide';
  private hasHistoricalOrUnknownModelValue = false;
  private staticOptions: TypeaheadOption[] = [];
  private cache = new Map<string, TypeaheadOption[]>();
  // Promise-backed lookups continue after input changes, blur, or selection.
  // Incrementing this identifier prevents late results from restoring stale feedback.
  private lookupRequestId = 0;
  private programmaticDisplayUpdate = false;
  private lastConfirmedDisplayValue = '';
  private modelSubscriptionInitialised = false;
  private modelDisabledSubscriptionInitialised = false;
  private labelTemplate = '';
  private labelTemplatePath: (string | number)[] = [];
  private compiledItems?: DynamicScriptResponse;
  private readonly destroyRef = inject(DestroyRef);
  private readonly handlebarsTemplateService = inject(HandlebarsTemplateService);
  protected readonly formService = inject(FormService);
  private readonly typeaheadDataService = inject(TypeaheadDataService);

  public readonly displayControl = new FormControl<string>('');
  public readonly selectedItem = signal<TypeaheadOption | null>(null);
  public readonly suggestions$: Observable<TypeaheadOption[]> = defer(() =>
    from(this.lookup(String(this.displayControl.value ?? '')))
  );

  @Input() public override model?: TypeaheadInputModel;

  protected get getFormComponent(): FormComponent {
    return this.formComponent;
  }

  protected override setPropertiesFromComponentMapEntry(formFieldCompMapEntry: FormFieldCompMapEntry): void {
    super.setPropertiesFromComponentMapEntry(formFieldCompMapEntry);
    this.statusElementId = `${this.name ?? 'typeahead'}-status`;

    const cfg =
      (this.componentDefinition?.config as TypeaheadInputFieldComponentConfig) ??
      new TypeaheadInputFieldComponentConfig();
    this.tooltip = this.getStringProperty('tooltip');
    this.placeholder = String(cfg.placeholder ?? '');
    this.noResultsMessageKey =
      String(cfg.noResultsMessageKey ?? TypeaheadInputDefaultNoResultsMessageKey).trim() ||
      TypeaheadInputDefaultNoResultsMessageKey;
    this.sourceType = cfg.sourceType ?? 'static';
    this.queryId = String(cfg.queryId ?? '').trim();
    this.serviceId = String(cfg.serviceId ?? '').trim();
    this.vocabRef = String(cfg.vocabRef ?? '').trim();
    this.provider = String(cfg.provider ?? '').trim();
    this.resultArrayProperty = String(cfg.resultArrayProperty ?? '').trim();
    this.labelField = String(cfg.labelField ?? 'label').trim() || 'label';
    this.labelTemplate = String(cfg.labelTemplate ?? '').trim();
    this.labelTemplatePath = [
      ...(this.formFieldCompMapEntry?.lineagePaths?.formConfig ?? []),
      'component',
      'config',
      'labelTemplate',
    ];
    this.compiledItems = undefined;
    this.valueField = String(cfg.valueField ?? 'value').trim() || 'value';
    // optionObjectFields is meaningful only for valueMode: 'optionObject'; it
    // maps persisted field names to paths on the selected option/raw lookup row.
    this.optionObjectFields = typeaheadObjectFields(cfg.optionObjectFields);
    this.minChars = typeaheadMinChars(cfg.minChars);
    this.debounceMs = Number.isInteger(cfg.debounceMs) && (cfg.debounceMs ?? 0) >= 0 ? Number(cfg.debounceMs) : 250;
    this.maxResults = typeaheadMaxResults(cfg.maxResults);
    this.valueMode = cfg.valueMode === 'optionObject' ? 'optionObject' : 'value';
    this.allowFreeText = cfg.requireSelection !== true && typeaheadCanStoreFreeText(this.valueMode, this.labelField, this.optionObjectFields);
    this.cacheResults = cfg.cacheResults ?? (this.sourceType !== 'namedQuery' && this.sourceType !== 'service');
    this.historicalVocabMode = cfg.historicalVocabMode === 'disable' ? 'disable' : 'hide';
    this.hasHistoricalOrUnknownModelValue = false;
    this.readOnlyAfterSelectLocked = Boolean(cfg.readOnlyAfterSelect) && Boolean(this.model?.getValue());
    this.staticOptions = Array.isArray(cfg.staticOptions) ? cfg.staticOptions : [];

    this.applyInitialDisplayFromModel();
    this.bindModelValueSync();
    this.bindModelDisabledSync();
    this.displayControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(value => {
      if (this.programmaticDisplayUpdate) {
        return;
      }
      if (this.selectedItem() !== null) {
        this.selectedItem.set(null);
      }
      this.onInputTextChanged(String(value ?? ''));
    });
  }

  protected override async initData(): Promise<void> {
    if (!this.validateConfiguration()) {
      return;
    }
    await this.prepareLabelTemplate();
  }

  public onSelect(event: TypeaheadMatch): void {
    const selected = (event?.item ?? null) as TypeaheadOption | null;
    if (!selected || selected.disabled === true) {
      return;
    }
    this.lookupRequestId += 1;
    this.isOpen = false;
    this.searchState = 'idle';
    this.statusMessage = '';
    this.setDisplayValue(selected.label);
    this.selectedItem.set(selected);
    this.setModelFromOption(selected);
    if (
      this.readOnlyAfterSelectLocked ||
      (this.componentDefinition?.config as TypeaheadInputFieldComponentConfig)?.readOnlyAfterSelect
    ) {
      this.readOnlyAfterSelectLocked = true;
    }
  }

  public onBlur(): void {
    // Lookup feedback belongs to the active interaction. Clear it as focus leaves,
    // while retaining configuration errors that the form author needs to see.
    this.lookupRequestId += 1;
    this.isOpen = false;
    if (this.searchState !== 'misconfigured') {
      this.searchState = 'idle';
      this.statusMessage = '';
    }
    const text = String(this.displayControl.value ?? '').trim();
    if (!text) {
      this.setModelValue(null);
      this.lastConfirmedDisplayValue = '';
      return;
    }
    if (!this.allowFreeText) {
      // requireSelection: free text is not permitted. Discard whatever was typed
      // and restore the last confirmed lookup selection, clearing the model when
      // no selection has ever been made.
      this.setDisplayValue(this.lastConfirmedDisplayValue);
      if (!this.lastConfirmedDisplayValue) {
        this.setModelValue(null);
      }
      return;
    }
    this.setModelFromFreeText(text);
  }

  public override get isDisabled(): boolean {
    return super.isDisabled || this.model?.isDisabled || false;
  }

  public override setDisabled(disabled: boolean, opts?: ModifyOptions): void {
    super.setDisabled(disabled, opts);

    try {
      // Mirroring model state is not user input. Enabling an empty display control
      // otherwise emits a value change and marks the model dirty during hydration.
      if (!disabled && this.displayControl?.disabled) {
        this.displayControl?.enable({ ...opts, emitEvent: false });
      } else if (disabled && this.displayControl?.enabled) {
        this.displayControl?.disable({ ...opts, emitEvent: false });
      }
    } catch (error) {
      this.loggerService.error(
        `Could not set typeahead disabled state with value ${disabled} and opts ${JSON.stringify(opts)}.`,
        error
      );
    }
  }

  private onInputTextChanged(text: string): void {
    if (this.isDisabled || this.isReadonly || this.readOnlyAfterSelectLocked) {
      return;
    }
    this.lookupRequestId += 1;
    if (!text) {
      this.searchState = 'idle';
      this.statusMessage = '';
      this.isOpen = false;
      if (this.allowFreeText) {
        this.setModelValue(null);
      }
      return;
    }
    if (text.length < this.minChars) {
      this.searchState = 'idle';
      this.statusMessage = '';
      this.isOpen = false;
    }
  }

  public onHighlight(match: TypeaheadMatch | undefined): void {
    const typeahead = this.typeahead;
    // The first highlight fires before ngx-bootstrap connects its active-option listener.
    if (match && typeahead) typeahead.activeDescendant ??= typeahead.popupId + '-0';
  }

  public onDropdownShown(): void {
    this.isOpen = true;
  }

  public onDropdownHidden(): void {
    this.isOpen = false;
  }

  private validateConfiguration(): boolean {
    if (this.sourceType === 'vocabulary' && !this.vocabRef) {
      this.searchState = 'misconfigured';
      this.statusMessage = '@form-typeahead-missing-vocab-ref';
      return false;
    }
    if (this.sourceType === 'namedQuery' && !this.queryId) {
      this.searchState = 'misconfigured';
      this.statusMessage = '@form-typeahead-missing-query-id';
      return false;
    }
    if (this.sourceType === 'service' && !this.serviceId) {
      this.searchState = 'misconfigured';
      this.statusMessage = '@form-typeahead-no-lookup-service';
      return false;
    }
    if (this.sourceType === 'external' && !this.provider) {
      this.searchState = 'misconfigured';
      this.statusMessage = '@form-typeahead-missing-provider';
      return false;
    }
    if (this.sourceType === 'static' && this.staticOptions.length === 0) {
      this.searchState = 'misconfigured';
      this.statusMessage = '@form-typeahead-missing-static-options';
      return false;
    }
    this.searchState = 'idle';
    this.statusMessage = '';
    return true;
  }

  private async lookup(
    term: string,
    includeHistoricalValues = this.shouldIncludeHistoricalValues()
  ): Promise<TypeaheadOption[]> {
    const requestId = ++this.lookupRequestId;
    if (this.usesPreviewLookup) {
      this.searchState = 'idle';
      return this.previewLookupOptions().slice(0, this.maxResults);
    }
    if (!this.validateConfiguration()) {
      return [];
    }
    const trimmedTerm = term.trim();
    if (trimmedTerm.length < this.minChars) {
      return [];
    }
    const cacheKey = `${this.sourceType}:${includeHistoricalValues ? 'historical' : 'current'}:${trimmedTerm}`;
    if (this.cacheResults && this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey) ?? [];
      if (requestId === this.lookupRequestId) {
        this.searchState = cached.length > 0 ? 'idle' : 'no-results';
      }
      return cached;
    }

    this.searchState = 'loading';
    this.statusMessage = '';
    try {
      let options: TypeaheadOption[] = [];
      if (this.sourceType === 'static') {
        options = await this.typeaheadDataService.searchStatic(trimmedTerm, this.staticOptions, this.maxResults);
      } else if (this.sourceType === 'vocabulary') {
        options = await this.typeaheadDataService.searchVocabularyEntries(
          this.vocabRef,
          trimmedTerm,
          this.maxResults,
          0,
          includeHistoricalValues
        );
      } else if (this.sourceType === 'external') {
        options = await this.typeaheadDataService.searchExternal(
          this.provider,
          trimmedTerm,
          this.resultArrayProperty,
          this.labelField,
          this.valueField
        );
      } else if (this.sourceType === 'service') {
        options = await this.typeaheadDataService.searchService(this.serviceId, trimmedTerm, 0, this.maxResults);
      } else {
        options = await this.typeaheadDataService.searchNamedQuery(
          this.queryId,
          trimmedTerm,
          0,
          this.maxResults,
          this.labelField,
          this.valueField
        );
      }
      options = this.filterHistoricalOptions(options);
      options = this.applyTemplateLabels(options);

      // A newer input value, blur, selection, or request invalidates this UI status,
      // although its options may still be safely cached below for a future lookup.
      if (requestId === this.lookupRequestId) {
        this.searchState = options.length > 0 ? 'idle' : 'no-results';
      }
      if (this.cacheResults) {
        this.cache.set(cacheKey, options);
      }
      return options;
    } catch (error) {
      this.loggerService.warn(`${this.logName}: typeahead lookup failed`, error);
      if (requestId === this.lookupRequestId) {
        this.searchState = 'error';
        this.statusMessage = '@form-typeahead-unable-to-fetch';
      }
      return [];
    }
  }

  protected get usesPreviewLookup(): boolean {
    return this.formService.isDraftPreview && this.sourceType !== 'static';
  }

  private previewLookupOptions(): TypeaheadOption[] {
    return [1, 2].map(number => {
      const label = this.formService.translate('form-preview-option-' + number);
      const sampleField = (field: string): string | number | undefined => {
        switch (toPath(field).at(-1)) {
          case 'publisher': return 'Example Publisher';
          case 'publicationYear': return 2025;
          case 'doi': return '10.1234/example-' + number;
          case 'email': return 'sample' + number + '@example.org';
          case 'orcid': return '0000-0002-1825-0097';
          case 'url': return 'https://example.org/item/' + number;
          case 'resourceType': return 'Dataset';
          case 'oid': return 'sample-record-' + number;
          default: return undefined;
        }
      };
      const value = this.sourceType === 'vocabulary' ? 'SAMPLE-' + number
        : this.sourceType === 'service' && this.serviceId === 'dataciteDois' ? '10.1234/example-' + number
        : (this.sourceType === 'external' || this.sourceType === 'namedQuery') && this.valueField === this.labelField ? label
        : String(sampleField(this.valueField) ?? 'preview-option-' + number);
      const raw: Record<string, unknown> = {};
      for (const field of Object.values(this.optionObjectFields)) {
        if (['label', 'value', 'sourceType'].includes(field)) continue;
        const path = toPath(field);
        if (!path.length || path.length > 12 || path.some(part =>
          !part || ['__proto__', 'constructor', 'prototype'].includes(part) || /^\d+$/.test(part) && Number(part) > 10)) continue;
        const sample = field === this.labelField ? label : field === this.valueField ? value
          : sampleField(field) ?? label;
        set(raw, path, sample);
      }
      return { label, value, sourceType: this.sourceType, raw };
    });
  }

  private applyInitialDisplayFromModel(): void {
    const value = this.model?.getValue();
    if (this.valueMode === 'optionObject' && this.isOptionObjectValue(value)) {
      this.setHistoricalLookupState(this.isStoredHistoricalVocabularyValue(value));
      this.setDisplayValue(this.getOptionObjectLabel(value));
      return;
    }
    if (this.valueMode === 'value' && typeof value === 'string') {
      this.setHistoricalLookupState(this.sourceType === 'vocabulary' && value.trim().length > 0);
      const previewOption = this.usesPreviewLookup && this.previewLookupOptions().find(option => option.value === value);
      const label = this.sourceType === 'static' && value.trim() && this.fixedChoiceLabel(value);
      this.setDisplayValue(previewOption ? previewOption.label : label || value);
      return;
    }
    this.setHistoricalLookupState(false);
    this.setDisplayValue('');
  }

  private fixedChoiceLabel(value: string): string | undefined {
    const selected = this.selectedItem();
    if (selected?.value === value) return selected.label;
    const configured = this.staticOptions.find(option => String(option?.value ?? '') === value);
    return configured && this.applyTemplateLabels([normalizeStaticTypeaheadOption(configured)])[0].label;
  }

  private bindModelValueSync(): void {
    if (this.modelSubscriptionInitialised || !this.formControl) {
      return;
    }
    this.modelSubscriptionInitialised = true;
    this.formControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      void this.syncDisplayFromModel();
    });
  }

  /**
   * Keep the display control's disabled state in step with the model control.
   *
   * setDisabled() only runs when something explicitly toggles this component, but the
   * model control can also be disabled by its parent: a repeatable row added while a
   * `field.disabled` gate is applied inherits the disabled state from the parent form
   * array after this component has initialised. Without this sync the model control is
   * disabled while the search input stays editable, letting a user type into a gated field.
   */
  private bindModelDisabledSync(): void {
    if (this.modelDisabledSubscriptionInitialised || !this.formControl) {
      return;
    }
    this.modelDisabledSubscriptionInitialised = true;
    this.syncDisplayControlDisabled();
    this.formControl.statusChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.syncDisplayControlDisabled();
    });
  }

  private syncDisplayControlDisabled(): void {
    const shouldDisable = this.isDisabled;
    if (shouldDisable === this.displayControl.disabled) {
      return;
    }
    if (shouldDisable) {
      this.displayControl.disable({ emitEvent: false, onlySelf: true });
    } else {
      this.displayControl.enable({ emitEvent: false, onlySelf: true });
    }
  }

  public async syncDisplayFromModel(): Promise<void> {
    this.applyInitialDisplayFromModel();
    const value = this.model?.getValue();
    this.setHistoricalLookupState(this.isHistoricalOrUnknownModelValue(value));
    this.requestRender();
  }

  private setModelFromOption(option: TypeaheadOption): void {
    this.setHistoricalLookupState(this.isHistoricalOption(option));
    if (this.valueMode === 'optionObject') {
      this.setModelValue(this.buildOptionObjectValue(option));
      return;
    }
    this.setModelValue(option.value);
  }

  private setModelFromFreeText(text: string): void {
    this.setHistoricalLookupState(this.sourceType === 'vocabulary');
    if (this.valueMode === 'optionObject') {
      const freeTextValue: TypeaheadInputModelOptionValue = {
        label: text,
        value: text,
        sourceType: 'freeText',
      };
      this.setModelValue(this.hasOptionObjectFields() ? this.buildConfiguredFreeTextValue(text) : freeTextValue);
      return;
    }
    this.setModelValue(text);
  }

  private setDisplayValue(value: string): void {
    this.programmaticDisplayUpdate = true;
    this.displayControl.setValue(value, { emitEvent: false });
    this.programmaticDisplayUpdate = false;
    this.lastConfirmedDisplayValue = value;
  }

  private setModelValue(value: TypeaheadInputModelValueType): void {
    if (value === null || value === undefined || value === '') {
      this.setHistoricalLookupState(false);
    }
    this.model?.setValue(value);
    this.formControl.markAsDirty();
    this.formControl.markAsTouched();
  }

  private async prepareLabelTemplate(): Promise<void> {
    if (!this.labelTemplate) {
      return;
    }
    try {
      await this.handlebarsTemplateService.prepareTemplates(this.labelTemplate);
      this.compiledItems = await this.getFormComponent.getRecordCompiledItems();
    } catch (error) {
      this.loggerService.warn(
        `${this.logName}: Unable to load compiled suggestion label template, using default labels.`,
        error
      );
      this.compiledItems = undefined;
    }
  }

  private applyTemplateLabels(options: TypeaheadOption[]): TypeaheadOption[] {
    if (!this.labelTemplate || !this.compiledItems || this.labelTemplatePath.length === 0) {
      return options;
    }
    return options.map(option => {
      const label = this.renderOptionLabel(option);
      return { ...option, label };
    });
  }

  private filterHistoricalOptions(options: TypeaheadOption[]): TypeaheadOption[] {
    if (this.sourceType !== 'vocabulary') {
      return options;
    }
    const selectedValues = this.selectedValuesFromModel();
    return options.flatMap(option => {
      if (!this.isHistoricalOption(option)) {
        return [option];
      }
      if (this.historicalVocabMode === 'disable') {
        return [{ ...option, disabled: true }];
      }
      if (selectedValues.has(String(option.value ?? ''))) {
        return [option];
      }
      return [];
    });
  }

  private selectedValuesFromModel(): Set<string> {
    const values = new Set<string>();
    const value = this.model?.getValue();
    if (value === null || value === undefined) {
      return values;
    }
    if (this.isOptionObjectValue(value)) {
      values.add(this.getOptionObjectValue(value));
      return values;
    }
    values.add(String(value));
    return values;
  }

  private isHistoricalOption(option: TypeaheadOption): boolean {
    if (option.historical === true) {
      return true;
    }
    const raw = option.raw as { historical?: unknown } | null | undefined;
    return raw?.historical === true;
  }

  private shouldIncludeHistoricalValues(): boolean {
    return (
      this.sourceType === 'vocabulary' &&
      (this.historicalVocabMode === 'disable' || this.hasHistoricalOrUnknownModelValue)
    );
  }

  private setHistoricalLookupState(required: boolean): void {
    this.hasHistoricalOrUnknownModelValue = this.sourceType === 'vocabulary' && required;
  }

  private renderOptionLabel(option: TypeaheadOption): string {
    try {
      const context = {
        option,
        result: option.raw ?? option,
        raw: option.raw ?? option,
        label: option.label,
        value: option.value,
        sourceType: option.sourceType,
      };
      const extra = { libraries: { handlebars: handlebarsTemplate } };
      const rendered = this.compiledItems?.evaluate(this.labelTemplatePath, context, extra);
      const output = String(rendered ?? '').trim();
      return output || option.label;
    } catch (error) {
      this.loggerService.warn(`${this.logName}: Failed to evaluate typeahead label template.`, error);
      return option.label;
    }
  }

  private isOptionObjectValue(
    value: TypeaheadInputModelValueType | undefined
  ): value is TypeaheadInputModelOptionValue {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return false;
    }
    if (typeof value['label'] === 'string' && typeof value['value'] === 'string') {
      return true;
    }
    return this.hasOptionObjectFields() && Object.keys(this.optionObjectFields).some(fieldName => fieldName in value);
  }

  private hasOptionObjectFields(): boolean {
    return Object.keys(this.optionObjectFields).length > 0;
  }

  /**
   * Default optionObject mode keeps the historic label/value/sourceType object.
   * Configured fields project selected raw result paths into a domain-specific object,
   * so lookup-backed forms can persist fields such as dc_title and grant_number.
   */
  private buildOptionObjectValue(option: TypeaheadOption): TypeaheadInputModelOptionValue {
    const storedValue = typeaheadSelectedObject(option, this.optionObjectFields);
    if (!this.hasOptionObjectFields()) return storedValue;
    this.preserveVocabularyState(option, storedValue);
    return storedValue;
  }

  private preserveVocabularyState(option: TypeaheadOption, storedValue: TypeaheadInputModelOptionValue): void {
    if (this.sourceType !== 'vocabulary') {
      return;
    }
    storedValue['sourceType'] ??= option.sourceType;
    if (this.isHistoricalOption(option)) {
      storedValue['historical'] = true;
    }
  }

  /**
   * Free text has no raw result, so only the display label can be safely populated
   * while preserving the configured object shape.
   */
  private buildConfiguredFreeTextValue(text: string): TypeaheadInputModelOptionValue {
    return Object.keys(this.optionObjectFields).reduce<TypeaheadInputModelOptionValue>((storedValue, fieldName) => {
      const sourcePath = this.optionObjectFields[fieldName];
      if (this.isConfiguredLabelField(fieldName, sourcePath)) {
        storedValue[fieldName] = text;
      }
      return storedValue;
    }, {});
  }

  private isHistoricalOrUnknownModelValue(value: TypeaheadInputModelValueType | undefined): boolean {
    if (this.sourceType !== 'vocabulary') {
      return false;
    }
    if (this.isOptionObjectValue(value)) {
      return this.isStoredHistoricalVocabularyValue(value);
    }
    return typeof value === 'string' && value.trim().length > 0;
  }

  private isStoredHistoricalVocabularyValue(value: Record<string, unknown>): boolean {
    return value['sourceType'] === 'historical' || value['historical'] === true;
  }

  // Display helpers accept both legacy label/value objects and configured objects.
  private getOptionObjectLabel(value: Record<string, unknown>): string {
    return typeaheadStoredLabel(value, this.optionObjectFields, this.labelField, this.valueField);
  }

  private getOptionObjectValue(value: Record<string, unknown>): string {
    return String(
      value['value'] ??
        typeaheadStoredField(value, this.optionObjectFields, this.valueField, typeaheadValueMapping) ??
        value[this.valueField] ??
        typeaheadStoredField(value, this.optionObjectFields, this.labelField, typeaheadLabelMapping) ??
        value[this.labelField] ??
        value['label'] ??
        ''
    );
  }

  private isConfiguredLabelField(fieldName: string, sourcePath: string): boolean {
    return typeaheadLabelMapping(this.labelField, fieldName, sourcePath);
  }
}
