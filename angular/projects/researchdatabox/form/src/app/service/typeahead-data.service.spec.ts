import { TestBed } from '@angular/core/testing';
import { APP_BASE_HREF } from '@angular/common';
import { typeaheadSelectedObject } from '@researchdatabox/sails-ng-common';
import { HttpContext, withXhr } from '@angular/common/http';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ConfigService, getStubConfigService, LoggerService, UtilityService } from '@researchdatabox/portal-ng-common';
import { TypeaheadDataService } from './typeahead-data.service';

describe('TypeaheadDataService', () => {
  let service: TypeaheadDataService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: APP_BASE_HREF, useValue: '' },
        { provide: ConfigService, useValue: getStubConfigService() },
        LoggerService,
        UtilityService,
        TypeaheadDataService,
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(TypeaheadDataService);
    httpTesting = TestBed.inject(HttpTestingController);
    spyOn(service, 'waitForInit').and.resolveTo(service);
    (service as any).brandingAndPortalUrl = 'http://localhost/default/rdmp';
    (service as any).httpContext = new HttpContext();
  });

  afterEach(() => {
    if (httpTesting) {
      httpTesting.verify();
    }
  });

  it('filters static options by label/value', async () => {
    const result = await service.searchStatic('br', [
      { label: 'Alpha', value: 'a' },
      { label: 'Bravo', value: 'b' },
      { label: 'Charlie', value: 'c' },
    ]);
    expect(result.length).toBe(1);
    expect(result[0].label).toBe('Bravo');
    expect(result[0].sourceType).toBe('static');
  });

  it('normalizes vocabulary endpoint data shape', async () => {
    const promise = service.searchVocabularyEntries('access-rights', 'op', 10, 0);
    await Promise.resolve();

    const req = httpTesting.expectOne(
      request =>
        request.method === 'GET' &&
        request.url.includes('/vocab/access-rights/entries') &&
        request.params.get('search') === 'op'
    );
    req.flush({
      data: [
        { label: 'Open', value: 'open' },
        { label: 'Closed', value: 'closed' },
      ],
    });
    const result = await promise;
    expect(result.length).toBe(2);
    expect(result[0].sourceType).toBe('vocabulary');
  });

  it('requests historical vocabulary entries when asked', async () => {
    const promise = service.searchVocabularyEntries('access-rights', 'leg', 10, 0, true);
    await Promise.resolve();

    const req = httpTesting.expectOne(
      request =>
        request.method === 'GET' &&
        request.url.includes('/vocab/access-rights/entries') &&
        request.params.get('search') === 'leg' &&
        request.params.get('includeHistoricalValues') === 'true'
    );
    req.flush({
      data: [{ label: 'Legacy', value: 'legacy', historical: true }],
    });

    const result = await promise;
    expect(result.length).toBe(1);
    expect(result[0].historical).toBeTrue();
  });

  it('normalizes named query response.docs shape with mapping paths', async () => {
    const promise = service.searchNamedQuery('contributors', 'ja', 0, 10, 'person.display.label', 'person.id');
    await Promise.resolve();

    const req = httpTesting.expectOne(
      request => request.method === 'GET' && request.url.includes('/query/vocab/contributors')
    );
    req.flush({
      data: {
        response: {
          docs: [
            { person: { display: { label: 'Jane Doe' }, id: 'jane-1' } },
            { person: { display: { label: 'John Smith' }, id: 'john-2' } },
          ],
        },
      },
    });

    const result = await promise;
    expect(result.length).toBe(2);
    expect(result[0].label).toBe('Jane Doe');
    expect(result[0].value).toBe('jane-1');
    expect(result[0].sourceType).toBe('namedQuery');
  });

  it('normalizes external provider response using resultArrayProperty', async () => {
    const promise = service.searchExternal('geonamesCountries', 'aus', 'response.docs', 'utf8_name', 'utf8_name');
    await Promise.resolve();

    const req = httpTesting.expectOne(
      request => request.method === 'POST' && request.url.includes('/external/vocab/geonamesCountries')
    );
    expect(req.request.body).toEqual({
      options: {
        query: 'aus',
      },
    });
    req.flush({
      data: {
        response: {
          docs: [{ utf8_name: 'Australia' }, { utf8_name: 'Austria' }],
        },
      },
    });

    const result = await promise;
    expect(result.length).toBe(2);
    expect(result[0].label).toBe('Australia');
    expect(result[0].value).toBe('Australia');
    expect(result[0].sourceType).toBe('external');
  });

  for (const [provider, labelPath, valuePath, row, label, value] of [
    ['ror', 'display_name', 'display_name', { display_name: 'Example University' }, 'Example University', 'Example University'],
    ['funding', 'title', 'title', { title: 'Open Research Grant' }, 'Open Research Grant', 'Open Research Grant'],
    ['party', 'metadata.fullName', 'metadata.orcid', { metadata: { fullName: 'Avery Lee', orcid: '0000-0002-1825-0097' } }, 'Avery Lee', '0000-0002-1825-0097'],
    ['rdmp', 'title', 'oid', { title: 'Example plan', oid: 'plan-1' }, 'Example plan', 'plan-1'],
  ] as const) {
    it('uses the configured label and stored field for ' + provider, async () => {
      const pending = service.searchNamedQuery(provider, label, 0, 25, labelPath, valuePath);
      await Promise.resolve();
      httpTesting.expectOne(request => request.url.endsWith('/query/vocab/' + provider)).flush({ data: { records: [row] } });
      const [option] = await pending;
      expect(option).toEqual({ label, value, sourceType: 'namedQuery', raw: row });
    });
  }

  it('reads the GeoNames Places result list and preserves the raw result', async () => {
    const pending = service.searchExternal('geonames', 'adel', 'response.docs', 'utf8_name', 'utf8_name');
    await Promise.resolve();
    const row = { utf8_name: 'Adelaide', id: '2078025' };
    httpTesting.expectOne(request => request.url.endsWith('/external/vocab/geonames'))
      .flush({ data: { response: { docs: [row] } } });
    expect(await pending).toEqual([{ label: 'Adelaide', value: 'Adelaide', sourceType: 'external', raw: row }]);
  });

  it('projects the DataCite citation, DOI and first title into the configured answer object', async () => {
    const pending = service.searchService('dataciteDois', 'ocean');
    await Promise.resolve();
    httpTesting.expectOne(request => request.url.endsWith('/service/vocab/dataciteDois')).flush({ data: [{
      label: 'Ocean data (10.1234/example)', value: '10.1234/example',
      raw: { attributes: { titles: [{ title: 'Ocean data' }], publisher: 'Open Research', publicationYear: 2026 } },
    }] });
    const [option] = await pending;
    expect(typeaheadSelectedObject(option, { citation: 'label', doi: 'value', title: 'attributes.titles[0].title' }))
      .toEqual({ citation: 'Ocean data (10.1234/example)', doi: '10.1234/example', title: 'Ocean data' });
  });

  describe('in-flight request dedup', () => {
    it('collapses concurrent identical named-query lookups into a single request', async () => {
      const p1 = service.searchNamedQuery('party', 'Clair Meade', 0, 25);
      const p2 = service.searchNamedQuery('party', 'Clair Meade', 0, 25);
      await Promise.resolve();

      const req = httpTesting.expectOne(
        request =>
          request.method === 'GET' &&
          request.url.includes('/query/vocab/party') &&
          request.params.get('search') === 'Clair Meade'
      );
      req.flush({ records: [{ label: 'Clair Meade', value: 'u-1' }] });

      const [r1, r2] = await Promise.all([p1, p2]);
      expect(r1[0].label).toBe('Clair Meade');
      expect(r2[0].label).toBe('Clair Meade');
    });

    it('re-fetches once the in-flight request has resolved (no result caching)', async () => {
      const p1 = service.searchVocabularyEntries('access-rights', 'op', 10, 0);
      await Promise.resolve();
      const req1 = httpTesting.expectOne(
        request => request.url.includes('/vocab/access-rights/entries') && request.params.get('search') === 'op'
      );
      req1.flush([{ label: 'Open', value: 'open' }]);
      await p1;

      const p2 = service.searchVocabularyEntries('access-rights', 'op', 10, 0);
      await Promise.resolve();
      // Same key, but the first request has resolved — expect a fresh network call.
      const req2 = httpTesting.expectOne(
        request => request.url.includes('/vocab/access-rights/entries') && request.params.get('search') === 'op'
      );
      req2.flush([{ label: 'Open (updated)', value: 'open' }]);
      const result = await p2;
      expect(result[0].label).toBe('Open (updated)');
    });
  });

  it('posts service lookup request and normalizes wrapped response', async () => {
    const promise = service.searchService('contributors', 'jan', 5, 20);
    await Promise.resolve();

    const req = httpTesting.expectOne(
      request => request.method === 'POST' && request.url.includes('/service/vocab/contributors')
    );
    expect(req.request.body).toEqual({
      search: 'jan',
      start: 5,
      rows: 20,
    });
    req.flush({
      data: [
        {
          label: 'Jane Doe',
          value: 'party-1',
          historical: true,
          disabled: true,
          raw: { id: 'party-1' },
        },
      ],
      meta: {
        total: 1,
      },
    });

    const result = await promise;
    expect(result).toEqual([
      {
        label: 'Jane Doe',
        value: 'party-1',
        sourceType: 'service',
        historical: true,
        disabled: true,
        raw: { id: 'party-1' },
      },
    ]);
  });
});
