import { supabase } from "../lib/supabase";
import { normalizeMediaValue, resolveMediaValue } from "../lib/storage";
import { getVisitorId } from "../lib/visitor";
import type {
  AdminStats,
  AchievementEntry,
  EducationEntry,
  ExperienceEntry,
  Invitation,
  LeaderboardEntry,
  LikeSummary,
  LikeTargetType,
  LoginResult,
  PortfolioTheme,
  Project,
  ProjectCategory,
  ProjectCreator,
  ProjectFilters,
  Report,
  SessionUser,
  SocialLink,
  Student,
  StudentFilters,
} from "../types";
import { defaultPrivacy, slugify } from "../utils/format";

function emitDataChanged(): void {
  window.dispatchEvent(new CustomEvent("sija:data-changed"));
}

function errorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message?: unknown }).message ?? "");
    if (message) return message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

interface StudentRow {
  id: string;
  username: string;
  name: string;
  class_name: string | null;
  cohort: string | null;
  tagline: string | null;
  bio: string | null;
  avatar_path: string | null;
  areas_of_interest: string[] | null;
  skills: string[] | null;
  interests: string[] | null;
  tools: string[] | null;
  languages: string[] | null;
  location: string | null;
  email: string | null;
  phone: string | null;
  date_of_birth: string | null;
  facebook: string | null;
  line: string | null;
  telegram: string | null;
  privacy: Record<string, boolean> | null;
  socials: SocialLink[] | null;
  education: EducationEntry[] | null;
  experience: ExperienceEntry[] | null;
  achievements: AchievementEntry[] | null;
  featured_project_ids: string[] | null;
  published: boolean;
  verified: boolean;
  featured: boolean;
  featured_order: number | null;
  theme: PortfolioTheme | null;
}

interface ProjectRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string | null;
  description: string | null;
  tech: string[] | null;
  team_name: string | null;
  year: string | null;
  role: string | null;
  timeline: string | null;
  contribution: string | null;
  links: SocialLink[] | null;
  featured: boolean;
  featured_order: number | null;
  accent: string | null;
  images: string[] | null;
  visual: string | null;
  gallery: string[] | null;
  status: "published" | "draft";
  updated_at: string | null;
  creator_ids: string[] | null;
}

interface CreatorRow {
  project_id: string;
  id: string;
  username: string;
  name: string;
  avatar_path: string | null;
  areas_of_interest: string[] | null;
}

function defaultTheme(): PortfolioTheme {
  return {
    template: "minimal",
    background: "#F5F3EE",
    text: "#1D1D1B",
    accent: "#526BFF",
    font: "sans",
    heading: "",
    intro: "",
    sections: [
      { id: "sec-hero", type: "hero", label: "Hero", visible: true },
      { id: "sec-about", type: "about", label: "About", visible: true },
      { id: "sec-skills", type: "skills", label: "Skills & interests", visible: true },
      { id: "sec-projects", type: "projects", label: "Selected projects", visible: true },
      { id: "sec-experience", type: "experience", label: "Experience", visible: true },
      { id: "sec-achievements", type: "achievements", label: "Achievements", visible: true },
      { id: "sec-contact", type: "contact", label: "Contact", visible: true },
    ],
  };
}

async function mapStudentRow(row: StudentRow): Promise<Student> {
  const experience = await Promise.all(
    (row.experience ?? []).map(async (entry) => ({
      ...entry,
      attachments: await Promise.all(
        (entry.attachments ?? []).map(async (attachment) => ({
          ...attachment,
          url: await resolveMediaValue(attachment.url),
        })),
      ),
    })),
  );
  const achievements = await Promise.all(
    (row.achievements ?? []).map(async (entry) => ({
      ...entry,
      image: entry.image ? await resolveMediaValue(entry.image) : undefined,
    })),
  );
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    className: row.class_name ?? "X SIJA",
    cohort: row.cohort ?? "8th Generation · 2026",
    tagline: row.tagline ?? "",
    bio: row.bio ?? "",
    avatar: row.avatar_path ?? "",
    areasOfInterest: row.areas_of_interest ?? [],
    skills: row.skills ?? [],
    interests: row.interests ?? [],
    tools: row.tools ?? [],
    languages: row.languages ?? [],
    location: row.location ?? "",
    email: row.email ?? "",
    phone: row.phone ?? undefined,
    dateOfBirth: row.date_of_birth ?? undefined,
    facebook: row.facebook ?? undefined,
    line: row.line ?? undefined,
    telegram: row.telegram ?? undefined,
    privacy: { ...defaultPrivacy, ...(row.privacy ?? {}) },
    socials: row.socials ?? [],
    education: row.education ?? [],
    experience,
    achievements,
    featuredProjectIds: row.featured_project_ids ?? [],
    published: row.published,
    verified: row.verified,
    theme: row.theme ?? defaultTheme(),
  };
}

async function fetchCreators(projectIds: string[]): Promise<Map<string, ProjectCreator[]>> {
  const map = new Map<string, ProjectCreator[]>();
  if (projectIds.length === 0) return map;
  const { data, error } = await supabase
    .from("public_project_creators")
    .select("project_id, id, username, name, avatar_path, areas_of_interest")
    .in("project_id", projectIds)
    .order("position", { ascending: true });
  if (error || !data) return map;
  (data as CreatorRow[]).forEach((row) => {
    const list = map.get(row.project_id) ?? [];
    list.push({
      id: row.id,
      username: row.username,
      name: row.name,
      avatar: row.avatar_path ?? "",
      areasOfInterest: row.areas_of_interest ?? [],
    });
    map.set(row.project_id, list);
  });
  return map;
}

async function mapProjectRow(row: ProjectRow, creators?: ProjectCreator[]): Promise<Project> {
  let resolvedCreators = creators;
  if (!resolvedCreators) {
    const map = await fetchCreators([row.id]);
    resolvedCreators = map.get(row.id) ?? [];
  }
  const creatorIds = row.creator_ids?.length
    ? row.creator_ids
    : resolvedCreators.map((creator) => creator.id);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    excerpt: row.excerpt ?? "",
    description: row.description ?? "",
    tech: row.tech ?? [],
    creatorIds,
    creators: resolvedCreators,
    teamName: row.team_name ?? undefined,
    year: row.year ?? "",
    role: row.role ?? "",
    timeline: row.timeline ?? "",
    contribution: row.contribution ?? "",
    links: row.links ?? [],
    featured: row.featured,
    accent: row.accent ?? "#526BFF",
    images: row.images ?? [],
    visual: row.visual ?? undefined,
    gallery: (row.gallery ?? []) as Project["gallery"],
    status: row.status,
    updatedAt: (row.updated_at ?? "").slice(0, 10),
  };
}

async function mapProjectRows(rows: ProjectRow[]): Promise<Project[]> {
  const creators = await fetchCreators(rows.map((row) => row.id));
  return Promise.all(rows.map((row) => mapProjectRow(row, creators.get(row.id) ?? [])));
}
interface AuthUserLike {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
}

async function sessionUserFromAuthUser(authUser: AuthUserLike): Promise<SessionUser> {
  const [{ data: profile }, { data: student }] = await Promise.all([
    supabase.from("profiles").select("role").eq("id", authUser.id).maybeSingle(),
    supabase.from("students").select("username, name, email").eq("id", authUser.id).maybeSingle(),
  ]);
  const metaName = authUser.user_metadata?.name;
  const fallbackName =
    typeof metaName === "string" && metaName.trim()
      ? metaName.trim()
      : (authUser.email ?? "").split("@")[0] || "User";
  return {
    id: authUser.id,
    name: student?.name ?? fallbackName,
    email: authUser.email ?? student?.email ?? "",
    role: profile?.role === "admin" ? "admin" : "student",
    username: student?.username ?? "",
  };
}

export const authApi = {
  async login(email: string, password: string): Promise<LoginResult> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) {
      const message = error.message.toLowerCase().includes("invalid")
        ? "Email or password is incorrect."
        : error.message;
      throw new Error(message);
    }
    if (!data.user || !data.session) throw new Error("Sign in failed. Please try again.");
    const user = await sessionUserFromAuthUser(data.user);
    return { token: data.session.access_token, user };
  },

  async sessionUser(authUser: AuthUserLike): Promise<SessionUser> {
    return sessionUserFromAuthUser(authUser);
  },

  async register(input: {
    name: string;
    email: string;
    password: string;
    inviteCode: string;
  }): Promise<{ message: string }> {
    const { data, error } = await supabase.functions.invoke("register-with-invitation", {
      body: input,
    });
    if (error) {
      let message = error.message || "Registration failed. Please try again.";
      const context = (error as { context?: Response }).context;
      if (context && typeof context.clone === "function") {
        try {
          const body = (await context.clone().json()) as { message?: string };
          if (body.message) message = body.message;
        } catch {
          // Keep the default message when the function returned no JSON body.
        }
      }
      throw new Error(message);
    }
    const payload = data as { message?: string } | null;
    return {
      message:
        payload?.message ??
        "Invitation accepted. Your account is ready — you can sign in now.",
    };
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo,
    });
    if (error && error.status === 429) throw new Error(error.message);
    return {
      message: `If an account exists for ${email}, a reset link has been sent. Check your inbox.`,
    };
  },

  async resetPassword(password: string): Promise<{ message: string }> {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error(error.message);
    await supabase.auth.signOut();
    return {
      message: "Your password has been reset. You can now sign in with the new password.",
    };
  },

  async changePassword(input: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) throw new Error("Sign in to change your password.");
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: input.currentPassword,
    });
    if (verifyError) throw new Error("The current password is incorrect.");
    const { error } = await supabase.auth.updateUser({ password: input.newPassword });
    if (error) throw new Error(error.message);
    return { message: "Your password has been updated." };
  },

  async changeEmail(email: string): Promise<{ message: string }> {
    const { error } = await supabase.auth.updateUser({ email: email.trim().toLowerCase() });
    if (error) throw new Error(error.message);
    return {
      message: `We sent a confirmation link to ${email}. Your sign-in email changes after you confirm it.`,
    };
  },
};
function sortStudents(list: Student[], sort: StudentFilters["sort"]): Student[] {
  const next = [...list];
  if (sort === "featured") {
    next.sort((a, b) => Number(b.published) - Number(a.published) || a.name.localeCompare(b.name));
  } else if (sort === "area") {
    next.sort(
      (a, b) =>
        (a.areasOfInterest[0] ?? "").localeCompare(b.areasOfInterest[0] ?? "") ||
        a.name.localeCompare(b.name),
    );
  } else {
    next.sort((a, b) => a.name.localeCompare(b.name));
  }
  return next;
}

function buildStudentUpdate(patch: Partial<Student>): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  if (patch.name !== undefined) payload.name = patch.name.trim();
  if (patch.className !== undefined) payload.class_name = patch.className;
  if (patch.cohort !== undefined) payload.cohort = patch.cohort;
  if (patch.tagline !== undefined) payload.tagline = patch.tagline;
  if (patch.bio !== undefined) payload.bio = patch.bio;
  if (patch.avatar !== undefined) payload.avatar_path = patch.avatar;
  if (patch.areasOfInterest !== undefined) {
    payload.areas_of_interest = patch.areasOfInterest.slice(0, 3);
  }
  if (patch.skills !== undefined) payload.skills = patch.skills;
  if (patch.interests !== undefined) payload.interests = patch.interests;
  if (patch.tools !== undefined) payload.tools = patch.tools ?? [];
  if (patch.languages !== undefined) payload.languages = patch.languages ?? [];
  if (patch.location !== undefined) payload.location = patch.location;
  if (patch.email !== undefined) payload.email = patch.email.trim().toLowerCase();
  if (patch.phone !== undefined) payload.phone = patch.phone?.trim() || null;
  if (patch.dateOfBirth !== undefined) payload.date_of_birth = patch.dateOfBirth || null;
  if (patch.facebook !== undefined) payload.facebook = patch.facebook?.trim() || null;
  if (patch.line !== undefined) payload.line = patch.line?.trim() || null;
  if (patch.telegram !== undefined) payload.telegram = patch.telegram?.trim() || null;
  if (patch.privacy !== undefined) payload.privacy = patch.privacy;
  if (patch.socials !== undefined) payload.socials = patch.socials;
  if (patch.education !== undefined) payload.education = patch.education;
  if (patch.experience !== undefined) {
    payload.experience = patch.experience.map((entry) => ({
      ...entry,
      attachments: (entry.attachments ?? []).map((attachment) => ({
        ...attachment,
        url: normalizeMediaValue(attachment.url),
      })),
    }));
  }
  if (patch.achievements !== undefined) {
    payload.achievements = patch.achievements.map((entry) => ({
      ...entry,
      image: entry.image ? normalizeMediaValue(entry.image) : undefined,
    }));
  }
  if (patch.theme !== undefined) payload.theme = patch.theme;
  if (patch.published !== undefined) payload.published = patch.published;
  return payload;
}

export const studentsApi = {
  async list(filters: StudentFilters = {}): Promise<Student[]> {
    const { data, error } = await supabase.from("public_students").select("*");
    if (error) throw new Error(errorMessage(error, "Could not load the student directory."));
    const mapped = await Promise.all(
      ((data ?? []) as StudentRow[]).map((row) => mapStudentRow(row)),
    );
    const query = filters.query?.trim().toLowerCase() ?? "";
    let result = mapped;
    if (query) {
      result = result.filter((student) =>
        [student.name, student.tagline, ...student.areasOfInterest, ...student.skills, ...(student.interests ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(query),
      );
    }
    if (filters.areas?.length) {
      const wanted = filters.areas.map((area) => area.toLowerCase());
      result = result.filter((student) =>
        student.areasOfInterest.some((area) => wanted.includes(area.toLowerCase())),
      );
    }
    if (filters.skill) {
      result = result.filter((student) => student.skills.includes(filters.skill as string));
    }
    return sortStudents(result, filters.sort);
  },

  async listFeatured(): Promise<Student[]> {
    const { data, error } = await supabase
      .from("public_students")
      .select("*")
      .eq("featured", true)
      .order("featured_order", { ascending: true, nullsFirst: false })
      .order("name", { ascending: true });
    if (error) throw new Error(errorMessage(error, "Could not load featured students."));
    return Promise.all(((data ?? []) as StudentRow[]).map((row) => mapStudentRow(row)));
  },

  async listAll(): Promise<Student[]> {
    const { data, error } = await supabase.from("students").select("*").order("name", { ascending: true });
    if (error) throw new Error(errorMessage(error, "Could not load students."));
    return Promise.all(((data ?? []) as StudentRow[]).map((row) => mapStudentRow(row)));
  },

  async getByUsername(username: string): Promise<Student> {
    const base = await supabase.from("students").select("*").eq("username", username).maybeSingle();
    if (base.data) return mapStudentRow(base.data as StudentRow);
    const pub = await supabase.from("public_students").select("*").eq("username", username).maybeSingle();
    if (pub.error) throw new Error(errorMessage(pub.error, "Portfolio not found."));
    if (!pub.data) throw new Error("Portfolio not found.");
    return mapStudentRow(pub.data as StudentRow);
  },

  async update(username: string, patch: Partial<Student>): Promise<Student> {
    const payload = buildStudentUpdate(patch);
    if (Object.keys(payload).length === 0) return studentsApi.getByUsername(username);
    const { data, error } = await supabase
      .from("students")
      .update(payload)
      .eq("username", username)
      .select("*")
      .single();
    if (error) throw new Error(errorMessage(error, "Could not update the profile."));
    emitDataChanged();
    return mapStudentRow(data as StudentRow);
  },

  async setFeatured(id: string, featured: boolean): Promise<void> {
    const { error } = await supabase.from("students").update({ featured }).eq("id", id);
    if (error) throw new Error(errorMessage(error, "Could not update featured status."));
    emitDataChanged();
  },

  async setSuspended(id: string): Promise<void> {
    const { error } = await supabase
      .from("students")
      .update({
        suspended: true,
        suspended_at: new Date().toISOString(),
        published: false,
        verified: false,
        featured: false,
      })
      .eq("id", id);
    if (error) throw new Error(errorMessage(error, "Could not suspend the student."));
    emitDataChanged();
  },

  async isFeatured(id: string): Promise<boolean> {
    const { data } = await supabase.from("students").select("featured").eq("id", id).maybeSingle();
    return Boolean(data?.featured);
  },

  async moveFeatured(id: string, direction: -1 | 1): Promise<void> {
    const { error } = await supabase.rpc("move_featured_student", {
      p_id: id,
      p_direction: direction,
    });
    if (error) throw new Error(errorMessage(error, "Could not change spotlight order."));
    emitDataChanged();
  },

  async filterOptions(): Promise<{ skills: string[]; areas: string[] }> {
    const { data, error } = await supabase.rpc("student_filter_options");
    if (error) throw new Error(errorMessage(error, "Could not load filter options."));
    const payload = (data ?? {}) as { skills?: string[]; areas?: string[] };
    return { skills: payload.skills ?? [], areas: payload.areas ?? [] };
  },
};
export type ProjectDraft = {
  title: string;
  category: ProjectCategory;
  excerpt: string;
  description: string;
  tech: string[];
  year: string;
  role: string;
  timeline: string;
  contribution: string;
  links: SocialLink[];
  accent: string;
  images?: string[];
  visual?: string;
  status: "published" | "draft";
};

function buildProjectUpdate(patch: Partial<Project>): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  if (patch.slug !== undefined) payload.slug = slugify(patch.slug) || patch.slug;
  if (patch.title !== undefined) payload.title = patch.title;
  if (patch.category !== undefined) payload.category = patch.category;
  if (patch.excerpt !== undefined) payload.excerpt = patch.excerpt;
  if (patch.description !== undefined) payload.description = patch.description;
  if (patch.tech !== undefined) payload.tech = patch.tech;
  if (patch.teamName !== undefined) payload.team_name = patch.teamName || null;
  if (patch.year !== undefined) payload.year = patch.year;
  if (patch.role !== undefined) payload.role = patch.role;
  if (patch.timeline !== undefined) payload.timeline = patch.timeline;
  if (patch.contribution !== undefined) payload.contribution = patch.contribution;
  if (patch.links !== undefined) payload.links = patch.links;
  if (patch.accent !== undefined) payload.accent = patch.accent;
  if (patch.images !== undefined) payload.images = patch.images.slice(0, 8);
  if (patch.visual !== undefined) payload.visual = patch.visual || null;
  if (patch.featured !== undefined) payload.featured = patch.featured;
  if (patch.status !== undefined) payload.status = patch.status;
  return payload;
}

async function ensureProjectSlug(title: string): Promise<string> {
  const base = slugify(title) || "project";
  for (let counter = 1; counter < 50; counter += 1) {
    const candidate = counter === 1 ? base : `${base}-${counter}`;
    const { data } = await supabase.from("projects").select("id").eq("slug", candidate).maybeSingle();
    if (!data) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export const projectsApi = {
  async list(filters: ProjectFilters = {}): Promise<Project[]> {
    const { data, error } = await supabase.from("public_projects").select("*");
    if (error) throw new Error(errorMessage(error, "Could not load projects."));
    const mapped = await mapProjectRows((data ?? []) as ProjectRow[]);
    const query = filters.query?.trim().toLowerCase() ?? "";
    let result = mapped;
    if (query) {
      result = result.filter((project) =>
        [project.title, project.excerpt, project.category, ...project.tech]
          .join(" ")
          .toLowerCase()
          .includes(query),
      );
    }
    if (filters.category) {
      result = result.filter((project) => project.category === filters.category);
    }
    const ordered = [...result];
    if (filters.sort === "title") {
      ordered.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      ordered.sort((a, b) => b.year.localeCompare(a.year) || a.title.localeCompare(b.title));
    }
    return ordered;
  },

  async listFeatured(): Promise<Project[]> {
    const { data, error } = await supabase.from("public_projects").select("*").eq("featured", true);
    if (error) throw new Error(errorMessage(error, "Could not load featured projects."));
    const mapped = await mapProjectRows((data ?? []) as ProjectRow[]);
    return mapped.sort((a, b) => a.title.localeCompare(b.title));
  },

  async listAll(): Promise<Project[]> {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) throw new Error(errorMessage(error, "Could not load projects."));
    return mapProjectRows((data ?? []) as ProjectRow[]);
  },

  async getBySlug(slug: string): Promise<Project> {
    const pub = await supabase.from("public_projects").select("*").eq("slug", slug).maybeSingle();
    if (pub.data) {
      const rows = await fetchCreators([(pub.data as ProjectRow).id]);
      return mapProjectRow(pub.data as ProjectRow, rows.get((pub.data as ProjectRow).id) ?? []);
    }
    const own = await supabase.from("projects").select("*").eq("slug", slug).maybeSingle();
    if (own.data) return mapProjectRow(own.data as ProjectRow);
    throw new Error("Project not found.");
  },

  async listForStudent(studentId: string): Promise<Project[]> {
    const published = await supabase
      .from("public_projects")
      .select("*")
      .contains("creator_ids", [studentId]);
    const drafts = await supabase
      .from("projects")
      .select("*")
      .eq("owner_id", studentId)
      .eq("status", "draft");
    const rows = [
      ...((published.data ?? []) as ProjectRow[]),
      ...((drafts.data ?? []) as ProjectRow[]),
    ];
    const seen = new Set<string>();
    const uniqueRows = rows.filter((row) => {
      if (seen.has(row.id)) return false;
      seen.add(row.id);
      return true;
    });
    const mapped = await mapProjectRows(uniqueRows);
    return mapped.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async create(studentId: string, draft: ProjectDraft): Promise<Project> {
    let slug = await ensureProjectSlug(draft.title);
    const basePayload = {
      owner_id: studentId,
      slug,
      title: draft.title,
      category: draft.category,
      excerpt: draft.excerpt,
      description: draft.description,
      tech: draft.tech,
      year: draft.year,
      role: draft.role,
      timeline: draft.timeline,
      contribution: draft.contribution,
      links: draft.links,
      accent: draft.accent,
      images: (draft.images ?? []).slice(0, 8),
      visual: draft.visual ?? null,
      status: draft.status,
    };
    let created = await supabase.from("projects").insert(basePayload).select("*").single();
    if (created.error?.code === "23505") {
      slug = `${slugify(draft.title) || "project"}-${Date.now().toString(36).slice(-4)}`;
      created = await supabase.from("projects").insert({ ...basePayload, slug }).select("*").single();
    }
    if (created.error || !created.data) {
      throw new Error(errorMessage(created.error, "Could not create the project."));
    }
    const projectRow = created.data as ProjectRow;
    const { error: creatorError } = await supabase.from("project_creators").insert({
      project_id: projectRow.id,
      student_id: studentId,
      position: 0,
    });
    if (creatorError) {
      await supabase.from("projects").delete().eq("id", projectRow.id);
      throw new Error(errorMessage(creatorError, "Could not save the project creator."));
    }
    emitDataChanged();
    return mapProjectRow(projectRow);
  },

  async update(id: string, patch: Partial<Project>): Promise<Project> {
    const payload = buildProjectUpdate(patch);
    if (Object.keys(payload).length === 0) {
      const { data, error } = await supabase.from("projects").select("*").eq("id", id).single();
      if (error || !data) throw new Error(errorMessage(error, "Project not found."));
      return mapProjectRow(data as ProjectRow);
    }
    const { data, error } = await supabase
      .from("projects")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(errorMessage(error, "Could not update the project."));
    emitDataChanged();
    return mapProjectRow(data as ProjectRow);
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw new Error(errorMessage(error, "Could not delete the project."));
    emitDataChanged();
  },

  async setFeatured(id: string, featured: boolean): Promise<void> {
    const { error } = await supabase.from("projects").update({ featured }).eq("id", id);
    if (error) throw new Error(errorMessage(error, "Could not update project featured status."));
    emitDataChanged();
  },
};

export const portfolioApi = {
  async get(username: string): Promise<Student> {
    return studentsApi.getByUsername(username);
  },
  async save(username: string, theme: PortfolioTheme): Promise<Student> {
    return studentsApi.update(username, { theme });
  },
};

export const likesApi = {
  async summary(input: {
    portfolioId?: string;
    projectIds?: string[];
    userId?: string;
    visitorId?: string;
  }): Promise<LikeSummary> {
    const { data, error } = await supabase.rpc("like_summary", {
      p_portfolio_id: input.portfolioId ?? null,
      p_project_ids: input.projectIds ?? [],
      p_visitor_id: input.visitorId ?? null,
    });
    if (error) throw new Error(errorMessage(error, "Could not load likes."));
    const payload = (data ?? {}) as {
      portfolio?: number;
      projects?: Record<string, number>;
      likedPortfolio?: boolean;
      likedProjects?: string[];
    };
    return {
      portfolio: Number(payload.portfolio ?? 0),
      projects: payload.projects ?? {},
      likedPortfolio: Boolean(payload.likedPortfolio),
      likedProjects: payload.likedProjects ?? [],
    };
  },

  async toggle(
    itemType: LikeTargetType,
    itemId: string,
    userId: string,
  ): Promise<{ liked: boolean; total: number }> {
    void userId;
    const { data, error } = await supabase.rpc("toggle_like", {
      p_item_type: itemType,
      p_item_id: itemId,
      p_visitor_id: getVisitorId(),
    });
    if (error) throw new Error(errorMessage(error, "Could not update like."));
    const payload = (data ?? {}) as { liked?: boolean; total?: number };
    emitDataChanged();
    return { liked: Boolean(payload.liked), total: Number(payload.total ?? 0) };
  },

  async leaderboard(): Promise<LeaderboardEntry[]> {
    const { data, error } = await supabase.rpc("leaderboard");
    if (error) throw new Error(errorMessage(error, "Could not load the leaderboard."));
    const rows = (data ?? []) as Array<{
      student_id: string;
      username: string;
      name: string;
      avatar: string | null;
      areas: string[] | null;
      portfolio_likes: number | string;
      project_likes: number | string;
      total_likes: number | string;
    }>;
    return rows.map((row, index) => ({
      rank: index + 1,
      studentId: row.student_id,
      username: row.username,
      name: row.name,
      avatar: row.avatar ?? "",
      areas: row.areas ?? [],
      portfolioLikes: Number(row.portfolio_likes ?? 0),
      projectLikes: Number(row.project_likes ?? 0),
      totalLikes: Number(row.total_likes ?? 0),
    }));
  },
};
interface InvitationRow {
  id: string;
  code: string;
  email: string;
  status: Invitation["status"];
  created_at: string;
  used_by: string | null;
}

async function mapInvitationRows(rows: InvitationRow[]): Promise<Invitation[]> {
  const usedIds = rows
    .map((row) => row.used_by)
    .filter((id): id is string => Boolean(id));
  const names = new Map<string, string>();
  if (usedIds.length > 0) {
    const { data } = await supabase.from("students").select("id, name").in("id", usedIds);
    (data ?? []).forEach((row: { id: string; name: string }) => names.set(row.id, row.name));
  }
  return rows.map((row) => ({
    id: row.id,
    code: row.code,
    email: row.email,
    status: row.status,
    createdAt: row.created_at,
    usedBy: row.used_by ? names.get(row.used_by) : undefined,
  }));
}

export const invitationsApi = {
  async list(): Promise<Invitation[]> {
    const { data, error } = await supabase
      .from("invitations")
      .select("id, code, email, status, created_at, used_by")
      .order("created_at", { ascending: false });
    if (error) throw new Error(errorMessage(error, "Could not load invitations."));
    return mapInvitationRows((data ?? []) as InvitationRow[]);
  },
  async create(email: string): Promise<Invitation> {
    const { data, error } = await supabase
      .from("invitations")
      .insert({ email: email.trim().toLowerCase() })
      .select("id, code, email, status, created_at, used_by")
      .single();
    if (error || !data) throw new Error(errorMessage(error, "Could not create the invitation."));
    emitDataChanged();
    const mapped = await mapInvitationRows([data as InvitationRow]);
    return mapped[0];
  },
  async revoke(id: string): Promise<void> {
    const { error } = await supabase
      .from("invitations")
      .update({ status: "revoked" })
      .eq("id", id);
    if (error) throw new Error(errorMessage(error, "Could not revoke the invitation."));
    emitDataChanged();
  },
};

interface ReportRow {
  id: string;
  target_type: Report["targetType"];
  target_name: string;
  target_url: string;
  reason: string;
  details: string;
  reporter: string;
  created_at: string;
  status: Report["status"];
}

function mapReportRow(row: ReportRow): Report {
  return {
    id: row.id,
    targetType: row.target_type,
    targetName: row.target_name,
    targetUrl: row.target_url,
    reason: row.reason,
    details: row.details,
    reporter: row.reporter,
    createdAt: row.created_at,
    status: row.status,
  };
}

export const reportsApi = {
  async list(): Promise<Report[]> {
    const { data, error } = await supabase
      .from("reports")
      .select("id, target_type, target_name, target_url, reason, details, reporter, created_at, status")
      .order("created_at", { ascending: false });
    if (error) throw new Error(errorMessage(error, "Could not load reports."));
    return ((data ?? []) as ReportRow[]).map(mapReportRow);
  },
  async create(input: {
    targetType: Report["targetType"];
    targetName: string;
    targetUrl: string;
    reason: string;
    details: string;
    reporter?: string;
  }): Promise<Report> {
    const { data, error } = await supabase.rpc("submit_report", {
      p_target_type: input.targetType,
      p_target_name: input.targetName,
      p_target_url: input.targetUrl,
      p_reason: input.reason,
      p_details: input.details,
      p_reporter: input.reporter ?? null,
    });
    if (error || !data) throw new Error(errorMessage(error, "Could not submit the report."));
    emitDataChanged();
    return mapReportRow(data as ReportRow);
  },
  async setStatus(id: string, status: Report["status"]): Promise<void> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("reports")
      .update({
        status,
        resolved_by: status === "open" ? null : (user?.id ?? null),
        resolved_at: status === "open" ? null : new Date().toISOString(),
      })
      .eq("id", id);
    if (error) throw new Error(errorMessage(error, "Could not update the report."));
    emitDataChanged();
  },
};

export const adminApi = {
  async stats(): Promise<AdminStats> {
    const { data, error } = await supabase.rpc("admin_stats");
    if (error) throw new Error(errorMessage(error, "Could not load admin statistics."));
    const payload = (data ?? {}) as Record<string, number | undefined>;
    return {
      totalStudents: Number(payload.totalStudents ?? 0),
      publishedPortfolios: Number(payload.publishedPortfolios ?? 0),
      totalProjects: Number(payload.totalProjects ?? 0),
      openReports: Number(payload.openReports ?? 0),
      activeInvitations: Number(payload.activeInvitations ?? 0),
      featuredProjects: Number(payload.featuredProjects ?? 0),
    };
  },
};

export const platformApi = {
  async overview(): Promise<{
    totalStudents: number;
    areas: number;
    projects: number;
    generation: string;
  }> {
    const { data, error } = await supabase.rpc("platform_overview");
    if (error) throw new Error(errorMessage(error, "Could not load the platform overview."));
    const payload = (data ?? {}) as {
      totalStudents?: number;
      areas?: number;
      projects?: number;
      generation?: string;
    };
    return {
      totalStudents: Number(payload.totalStudents ?? 0),
      areas: Number(payload.areas ?? 0),
      projects: Number(payload.projects ?? 0),
      generation: payload.generation ?? "8th Generation",
    };
  },
};
