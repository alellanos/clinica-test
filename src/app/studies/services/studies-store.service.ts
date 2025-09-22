import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import { IntResultDto, IntStudyDetailDto, IntTrialRow } from "../model/studios.model";

@Injectable({ providedIn: 'root' })
export class EstudiesStoreServices {
    private readonly _resultado$ = new BehaviorSubject<IntResultDto | null>(null);
    readonly studiesResult$ = this._resultado$.asObservable();

    private readonly _current$ = new BehaviorSubject<IntStudyDetailDto | null>(null);
    readonly current$ = this._current$.asObservable();

    updateStudies(data: IntResultDto) {
        this._resultado$.next(data);
    }

    setCurrent(study: IntStudyDetailDto) {
        this._current$.next(study)
    }
}