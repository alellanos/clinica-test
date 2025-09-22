import { inject, Injectable } from "@angular/core";
import { IntResultDto, IntStudyDetailDto, IntTrialRow, IntTrialsApiResponse } from "../model/studios.model";
import { StorageService } from "./storage.service";

@Injectable({ providedIn: 'root' })
export class EstudiesMapperServices {

    private storage = inject(StorageService);

    mapStudyToStructureResponde(resp: IntTrialsApiResponse): IntResultDto {
        const follows = this.storage.get<IntTrialRow[]>('studies-follow');
        return {
            rows: (resp.studies ?? []).map(r => this.mapStudyToRow(r, follows ?? [])),
            total: resp.totalCount,
            next: resp.nextPageToken
        }

    }
    private mapStudyToRow(s: any, follows: IntTrialRow[]): IntTrialRow {
        const ps = s?.protocolSection ?? {};
        const idm = ps.identificationModule ?? {};
        const stm = ps.statusModule ?? {};
        const dsm = ps.designModule ?? {};
        const cdm = ps.conditionsModule ?? {};

        const phasesRaw = dsm?.phases ?? dsm?.phase ?? stm?.phase ?? null;
        const phase = Array.isArray(phasesRaw) ? phasesRaw.join(', ') : (phasesRaw ?? 'Not Applicable');

        const conditionsRaw = cdm?.conditions ?? cdm?.conditionList ?? [];
        const condition = Array.isArray(conditionsRaw) ? conditionsRaw.join(', ') : (conditionsRaw ?? '');

        const title = idm.briefTitle ?? '(sin título)';

        const detail = this.mapStudyToDetail(s);

        const nctId = idm?.nctId ?? '';

        return {
            nctId: nctId,
            title,
            phase,
            status: stm?.overallStatus ?? '',
            condition,
            details: detail,
            follow: follows?.some(item => item.nctId === nctId)
        };
    }

    private mapStudyToDetail(apiStudy: any): IntStudyDetailDto {
        const idMod = apiStudy?.protocolSection?.identificationModule;
        const descMod = apiStudy?.protocolSection?.descriptionModule;
        const eligMod = apiStudy?.protocolSection?.eligibilityModule;
        const locMod = apiStudy?.protocolSection?.contactsLocationsModule;
        const statusMod = apiStudy?.protocolSection?.statusModule;
        const sponsorMod = apiStudy?.protocolSection?.sponsorCollaboratorsModule;

        const locations = (locMod?.locations ?? []).map((l: any) => {
            const f = l?.facility ?? '';
            const city = l?.city ?? '';
            const state = l?.state ?? '';
            const country = l?.country ?? '';
            return [f, city, state, country].filter(Boolean).join(' — ');
        });

        return {
            nctId: idMod?.nctId ?? '',
            title: idMod?.briefTitle || idMod?.officialTitle || '',

            briefSummary: descMod?.briefSummary ?? '',
            detailedDescription: descMod?.detailedDescription ?? '',

            eligibilityCriteria: eligMod?.eligibilityCriteria ?? '',
            sex: eligMod?.sex ?? '',
            minimumAge: eligMod?.minimumAge ?? '',
            maximumAge: eligMod?.maximumAge ?? '',

            locations: locations,

            overallStatus: statusMod?.overallStatus ?? 'UNKNOWN',
            startDate: statusMod?.startDateStruct?.date ?? statusMod?.startDateStruct ?? '',
            primaryCompletionDate: statusMod?.primaryCompletionDateStruct?.date ?? statusMod?.primaryCompletionDateStruct ?? '',
            completionDate: statusMod?.completionDateStruct?.date ?? statusMod?.completionDateStruct ?? '',

            sponsor: sponsorMod?.leadSponsor?.name ?? sponsorMod?.leadSponsor?.agency ?? ''
        };
    }

}