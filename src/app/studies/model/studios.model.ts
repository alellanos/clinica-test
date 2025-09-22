
export interface IntResultDto {
    rows: IntTrialRow[];
    total?: number;
    next?: string;
}

export interface IntTrialsApiResponse {
    studies: any[];
    totalCount?: number;
    nextPageToken?: string;
}

export interface IntTrialRow {
    nctId: string;
    title: string;
    phase: string;
    status: string;
    condition: string;
    follow: boolean;
    details: IntStudyDetailDto;
}

export interface IntStudyDetailDto {
    nctId: string;
    title: string;
    briefSummary?: string;
    detailedDescription?: string;

    eligibilityCriteria?: string;
    sex?: string;
    minimumAge?: string;
    maximumAge?: string;

    locations: string[];
    overallStatus: string;
    startDate?: string;
    primaryCompletionDate?: string;
    completionDate?: string;

    sponsor: string;
}