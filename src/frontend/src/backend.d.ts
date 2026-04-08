import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Type {
    timezone: string;
    displayName: string;
    creationDate: bigint;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Type__7 {
    id: bigint;
    text: string;
    isFavorite: boolean;
    category: Type__8;
}
export interface GrowthStats {
    totalAffirmations: bigint;
    totalGoals: bigint;
    totalSessions: bigint;
}
export interface Type__6 {
    id: bigint;
    goalType: GoalType;
    text: string;
    position: bigint;
}
export interface http_header {
    value: string;
    name: string;
}
export interface Type__2 {
    id: bigint;
    date: bigint;
    revisedScript: string;
    badScene: string;
    goodScene: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Type__5 {
    id: bigint;
    gratitudeItems: Array<string>;
    date: bigint;
    reflection: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface Type__3 {
    id: bigint;
    timestamp: bigint;
    newIdentity: string;
    oldFeeling: string;
}
export interface Type__1 {
    date: bigint;
    lackCount: bigint;
    abundanceCount: bigint;
}
export interface Type__4 {
    id: bigint;
    title: string;
    createdAt: bigint;
    myPlan: string;
    evidenceImageKey: string;
    aiSteps: string;
    evidenceText: string;
}
export enum GoalType {
    shortTerm = "shortTerm",
    longTerm = "longTerm",
    daily = "daily"
}
export enum MilestoneBadge {
    goalAchiever = "goalAchiever",
    days30 = "days30",
    affirmationStarter = "affirmationStarter",
    affirmationPro = "affirmationPro",
    days7 = "days7",
    firstGoal = "firstGoal",
    days100 = "days100",
    days365 = "days365"
}
export enum Type__8 {
    other = "other",
    career = "career",
    relationships = "relationships",
    wealth = "wealth",
    health = "health"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addAffirmation(text: string, category: Type__8): Promise<bigint>;
    addGoal(text: string, goalType: GoalType): Promise<bigint>;
    addGratitudeEntry(items: Array<string>, reflection: string): Promise<bigint>;
    addIAmReset(oldFeeling: string, newIdentity: string): Promise<bigint>;
    addLifeGoal(title: string, myPlan: string): Promise<bigint>;
    addScriptDoctorEntry(badScene: string, goodScene: string, revisedScript: string): Promise<bigint>;
    addVisionBoardItem(title: string, imageKey: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteLifeGoal(id: bigint): Promise<void>;
    fetchAndSaveAiPlan(goalId: bigint, goalTitle: string): Promise<string>;
    getAffirmations(): Promise<Array<Type__7>>;
    getAiTipsForGoal(goalText: string, goalType: GoalType): Promise<string>;
    getCallerUserProfile(): Promise<Type | null>;
    getCallerUserRole(): Promise<UserRole>;
    getGoals(): Promise<Array<Type__6>>;
    getGoalsByType(goalType: GoalType): Promise<Array<Type__6>>;
    getGratitudeEntries(): Promise<Array<Type__5>>;
    getGrowthStats(): Promise<GrowthStats>;
    getLifeGoals(): Promise<Array<Type__4>>;
    getMilestoneBadges(streakCount: bigint, totalAffirmations: bigint, goalsCompleted: bigint): Promise<Array<MilestoneBadge>>;
    getRecentIAmResets(limit: bigint): Promise<Array<Type__3>>;
    getScriptDoctorEntries(): Promise<Array<Type__2>>;
    getTodayMentalDietTally(date: bigint): Promise<Type__1 | null>;
    getUserProfile(user: Principal): Promise<Type | null>;
    increment369SessionCount(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    reorderVisionBoardItem(id: bigint, newPosition: bigint): Promise<void>;
    saveCallerUserProfile(profile: Type): Promise<void>;
    toggleFavoriteAffirmation(id: bigint): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateGoal(id: bigint, newText: string): Promise<void>;
    updateGoalType(id: bigint, goalType: GoalType): Promise<void>;
    updateLifeGoalEvidence(id: bigint, evidenceText: string, evidenceImageKey: string): Promise<void>;
    updateLifeGoalPlan(id: bigint, myPlan: string): Promise<void>;
    updateMentalDietTally(date: bigint, abundance: boolean, increment: boolean): Promise<void>;
}
