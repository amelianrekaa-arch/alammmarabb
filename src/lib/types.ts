export type Role = "student" | "teacher";
export type Profile = { id: string; name: string; role: Role; classId: string | null; className?: string };
export type Progress = { stars: number; viewed: string[]; completed: string[]; updatedAt?: string };
export type AttemptKind = "evaluation" | "game";
export type Attempt = {
  id: string; studentId: string; chapterId: string; kind: AttemptKind; game: string | null;
  score: number; total: number; stars: number; wrong: string[]; at: string;
};
export type StudentData = { profile: Profile; progress: Progress; attempts: Attempt[] };
export type ClassInfo = { id: string; name: string; code: string };
export type GameResult = { score: number; total: number; stars: number; wrong: string[] };
export const emptyProgress = (): Progress => ({ stars: 0, viewed: [], completed: [] });
