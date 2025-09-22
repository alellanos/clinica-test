import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { IntResultDto, IntTrialRow, IntTrialsApiResponse } from '../model/studios.model';
import { EstudiesMapperServices } from './studies-mapper.service';
import { EstudiesStoreServices } from './studies-store.service';
import { StorageService } from './storage.service';


@Injectable({ providedIn: 'root' })
export class EstudiesServices {
    private http = inject(HttpClient);
    private mapper = inject(EstudiesMapperServices);
    private store = inject(EstudiesStoreServices);
    private storage = inject(StorageService);
    private readonly baseUrl = 'https://clinicaltrials.gov/api/v2';
    private fields = [
        'protocolSection.identificationModule',
        'protocolSection.statusModule',
        'protocolSection.designModule',
        'protocolSection.conditionsModule',
        'protocolSection.descriptionModule',
        'protocolSection.eligibilityModule',
        'protocolSection.contactsLocationsModule',
        'protocolSection.sponsorCollaboratorsModule'
    ].join(',');


    searchByCondition(pageSize = 6, condition?: string, pageToken?: string): Observable<IntResultDto> {
        let params = new HttpParams()
            .set('pageSize', pageSize)
            .set('fields', this.fields);

        if (condition?.length && condition.length > 0) {
            params = params.set('query.cond', condition)
        }

        if (pageToken) {
            params = params.set('pageToken', pageToken);
        }

        return this.http.get<IntTrialsApiResponse>(`${this.baseUrl}/studies`, { params })
            .pipe(
                map(resp => this.mapper.mapStudyToStructureResponde(resp)),
                tap(respMap => this.store.updateStudies(respMap))
            );
    }

    searchByNctIds(nctIds: string[]): Observable<IntResultDto> {
        let params = new HttpParams()
            .set('fields', this.fields);
        const expr = nctIds.join('%');
        return this.http.get<IntTrialsApiResponse>(`${this.baseUrl}/studies?postFilter.ids=${expr}`,{params})
            .pipe(
                map(resp => this.mapper.mapStudyToStructureResponde(resp)),
                tap(respMap => this.storage.set<IntTrialRow[]>('studies-follow', respMap.rows))
            );
    }
}