import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useApiData } from "./useApiData";
import { studentsApi } from "../services/api";
import type { Student } from "../types";

export function useStudentProfile(username?: string) {
  const { user } = useAuth();
  const target = username ?? (user?.role === "student" ? user.username : undefined);

  const result = useApiData<Student | null>(async () => {
    if (!target) return null;
    return studentsApi.getByUsername(target);
  }, `student-profile-${target ?? "none"}`);

  const reload = result.reload;

  useEffect(() => {
    const handle = () => reload();
    window.addEventListener("sija:data-changed", handle);
    return () => window.removeEventListener("sija:data-changed", handle);
  }, [reload]);

  return { ...result, student: result.data };
}
