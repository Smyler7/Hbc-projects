export type Level = "Grade 7" | "O Level" | "A Level";

export interface SyllabusData {
    [key: string]: {
        [key: string]: string[];
    };
}

export interface UserContext {
    school: string;
    city: string;
    topic: string;
    level: Level | null;
    cluster: string | null;
    subject: string | null;
}

export interface Solution {
    name: string;
    merits: string[];
    demerits: string[];
    schools?: string[];
}

export interface Stage {
    num: number;
    name: string;
    content: string;
    solutions?: Solution[];
    reasons?: string[];
    challenges?: string[];
    achievements?: string[];
    recommendations?: string[];
}

export interface ReportData {
    title: string;
    stages: Stage[];
}

export enum Step {
    Landing = 0,
    Level = 1,
    Subject = 2,
    Context = 3,
    Payment = 4,
    Loading = 5,
    Report = 6
}