import {
  getDefaultStudentRecord,
  invitations as seedInvitations,
  projects as seedProjects,
  reports as seedReports,
  students as seedStudents,
} from "../data/mockData";
import type {
  AdminStats,
  Invitation,
  LeaderboardEntry,
  LikeEntry,
  LikeSummary,
  LikeTargetType,
  LoginResult,
  Project,
  ProjectCategory,
  ProjectFilters,
  Report,
  SessionUser,
  SocialLink,
  Student,
  StudentFilters,
  PortfolioTheme,
} from "../types";
import { defaultPrivacy, normalizeDateInput, randomCode, slugify } from "../utils/format";

const env = import.meta.env;
export const apiConfig = {
  baseUrl: (env.VITE_API_URL as string | undefined) ?? "http://localhost:8000/api",
  useMock: (env.VITE_USE_MOCK as string | undefined) !== "false",
};

const STORAGE_PREFIX = "sija:mock:v2:";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return clone(fallback);
    return JSON.parse(raw) as T;
  } catch {
    return clone(fallback);
  }
}

function writeStore<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Mock persistence is best-effort. The session still works without storage.
  }
}

interface MockAccount {
  email: string;
  password: string;
  user: SessionUser;
}

const seedAccounts: MockAccount[] = [
  {
    email: "alya.putri@student.smkn9bekasi.sch.id",
    password: "demo1234",
    user: {
      id: "stu-01",
      name: "Alya Putri Ramadhani",
      email: "alya.putri@student.smkn9bekasi.sch.id",
      role: "student",
      username: "alya-putri",
    },
  },
  {
    email: "bagas.pratama@student.smkn9bekasi.sch.id",
    password: "demo1234",
    user: {
      id: "stu-02",
      name: "Bagas Pratama",
      email: "bagas.pratama@student.smkn9bekasi.sch.id",
      role: "student",
      username: "bagas-pratama",
    },
  },
  {
    email: "admin@smkn9bekasi.sch.id",
    password: "demo1234",
    user: {
      id: "adm-01",
      name: "Admin SIJA Nine",
      email: "admin@smkn9bekasi.sch.id",
      role: "admin",
      username: "admin",
    },
  },
];

const toolsByArea: Record<string, string[]> = {
  "Web Development": ["VS Code", "Git", "Figma"],
  "Mobile Applications": ["Android Studio", "Git", "Figma"],
  "UI/UX Design": ["Figma", "Framer", "Adobe Illustrator"],
  Networking: ["Cisco Packet Tracer", "Wireshark", "GNS3"],
  "Database Systems": ["MySQL Workbench", "DBeaver", "pgAdmin"],
  Multimedia: ["Adobe Premiere", "After Effects", "Photoshop"],
  "Full-stack Development": ["VS Code", "Git", "Docker"],
};

const languagesByArea: Record<string, string[]> = {
  "Web Development": ["TypeScript", "JavaScript", "PHP"],
  "Mobile Applications": ["Kotlin", "Dart", "JavaScript"],
  "UI/UX Design": ["JavaScript", "HTML", "CSS"],
  Networking: ["Python", "Bash", "PHP"],
  "Database Systems": ["SQL", "Python", "PHP"],
  Multimedia: ["JavaScript", "GLSL", "Python"],
  "Full-stack Development": ["TypeScript", "SQL", "Go"],
};

function withProfileDefaults(student: Student): Student {
  const legacy = student as Student & { specialization?: string };
  const areasOfInterest = (
    student.areasOfInterest ?? (legacy.specialization ? [legacy.specialization] : [])
  )
    .map((area) => area.trim())
    .filter(Boolean)
    .slice(0, 3);
  const primaryArea = areasOfInterest[0] ?? legacy.specialization ?? "";
  return {
    ...student,
    areasOfInterest,
    tools: student.tools ?? toolsByArea[primaryArea] ?? [],
    languages: student.languages ?? languagesByArea[primaryArea] ?? [],
    privacy: { ...defaultPrivacy, ...student.privacy },
    theme: {
      ...student.theme,
      sections: student.theme.sections.map((section) =>
        section.type === "skills" ? { ...section, label: "Skills & interests" } : section,
      ),
    },
    achievements: (student.achievements ?? []).map((achievement) => {
      const legacy = achievement as unknown as {
        issuer?: string;
        year?: string;
        date?: string;
        organization?: string;
        description?: string;
      };
      return {
        ...achievement,
        description: legacy.description ?? "",
        date: normalizeDateInput(legacy.date ?? legacy.year ?? ""),
        organization: legacy.organization ?? legacy.issuer ?? "",
      };
    }),
  };
}

function hashValue(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function buildSeedLikes(): LikeEntry[] {
  const records: LikeEntry[] = [];
  const addLikes = (itemType: LikeTargetType, itemId: string, min: number, spread: number) => {
    const count = min + (hashValue(`${itemType}-${itemId}`) % spread);
    for (let index = 0; index < count; index += 1) {
      records.push({
        id: `like-seed-${itemType}-${itemId}-${index}`,
        itemType,
        itemId,
        userId: `seed-user-${(hashValue(itemId) + index * 7) % 48}`,
        createdAt: "2026-05-01T09:00:00.000Z",
      });
    }
  };
  seedStudents.forEach((student) => addLikes("portfolio", student.id, 6, 37));
  seedProjects.forEach((project) => addLikes("project", project.id, 2, 27));
  return records;
}

let studentStore: Student[] = readStore("students", seedStudents).map(withProfileDefaults);
let projectStore: Project[] = readStore("projects", seedProjects);
let invitationStore: Invitation[] = readStore("invitations", seedInvitations);
let reportStore: Report[] = readStore("reports", seedReports);
let accountStore: MockAccount[] = readStore("accounts", seedAccounts);
let likeStore: LikeEntry[] = readStore("likes", buildSeedLikes());
let featuredStudentStore: string[] = readStore("featured-students", [
  "stu-01",
  "stu-18",
  "stu-31",
  "stu-47",
]);

function persist(): void {
  writeStore("students", studentStore);
  writeStore("projects", projectStore);
  writeStore("invitations", invitationStore);
  writeStore("reports", reportStore);
  writeStore("accounts", accountStore);
  writeStore("likes", likeStore);
  writeStore("featured-students", featuredStudentStore);
  window.dispatchEvent(new CustomEvent("sija:data-changed"));
}

function delay(ms = 380): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = window.localStorage.getItem("sija:token");
  const response = await fetch(`${apiConfig.baseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = (await response.json()) as { message?: string };
      if (payload.message) message = payload.message;
    } catch {
      // Keep the default message when the response has no JSON body.
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

function ensureUsername(name: string): string {
  const base = slugify(name) || "student";
  let username = base;
  let counter = 2;
  while (studentStore.some((student) => student.username === username)) {
    username = `${base}-${counter}`;
    counter += 1;
  }
  return username;
}

function ensureSlug(title: string): string {
  const base = slugify(title) || "project";
  let slug = base;
  let counter = 2;
  while (projectStore.some((project) => project.slug === slug)) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
}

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

export const authApi = {
  async login(email: string, password: string): Promise<LoginResult> {
    if (!apiConfig.useMock) {
      return request<LoginResult>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
    }
    await delay(650);
    const account = accountStore.find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!account || account.password !== password) {
      throw new Error("Email or password is incorrect. Try the demo account below.");
    }
    return {
      token: `mock-token-${account.user.id}-${Date.now()}`,
      user: clone(account.user),
    };
  },

  async register(input: {
    name: string;
    email: string;
    password: string;
    inviteCode: string;
  }): Promise<{ message: string }> {
    if (!apiConfig.useMock) {
      return request<{ message: string }>("/auth/register", {
        method: "POST",
        body: JSON.stringify(input),
      });
    }
    await delay(750);
    const code = input.inviteCode.trim().toUpperCase();
    const invitation = invitationStore.find((item) => item.code.toUpperCase() === code);
    if (!invitation || invitation.status !== "active") {
      throw new Error("That invitation code is invalid, expired, or already used.");
    }
    if (
      accountStore.some(
        (item) => item.email.toLowerCase() === input.email.trim().toLowerCase(),
      )
    ) {
      throw new Error("An account with that email already exists. Try signing in instead.");
    }

    const username = ensureUsername(input.name);
    const newStudent = getDefaultStudentRecord(input.name.trim(), input.email.trim());
    newStudent.username = username;
    studentStore = [newStudent, ...studentStore];
    accountStore = [
      ...accountStore,
      {
        email: input.email.trim(),
        password: input.password,
        user: {
          id: newStudent.id,
          name: newStudent.name,
          email: newStudent.email,
          role: "student",
          username,
        },
      },
    ];
    invitationStore = invitationStore.map((item) =>
      item.id === invitation.id
        ? { ...item, status: "used", usedBy: input.name.trim() }
        : item,
    );
    persist();
    return { message: "Invitation accepted. Your account is ready — you can sign in now." };
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (!apiConfig.useMock) {
      return request<{ message: string }>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
    }
    await delay(700);
    return {
      message: `If an account exists for ${email}, a reset link has been sent. (Demo mode — no email was actually sent.)`,
    };
  },

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    if (!apiConfig.useMock) {
      return request<{ message: string }>("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
    }
    await delay(700);
    void password;
    return {
      message: `Your password has been reset. You can now sign in with the new password. (Demo token: ${token.slice(0, 8)}…)`,
    };
  },

  async changePassword(input: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    if (!apiConfig.useMock) {
      return request<{ message: string }>("/auth/change-password", {
        method: "POST",
        body: JSON.stringify(input),
      });
    }
    await delay(650);
    if (input.currentPassword !== "demo1234") {
      throw new Error(
        "The current password is incorrect. In demo mode the password is “demo1234”.",
      );
    }
    const session = window.localStorage.getItem("sija:session");
    if (session) {
      try {
        const parsed = JSON.parse(session) as SessionUser;
        accountStore = accountStore.map((account) =>
          account.user.id === parsed.id
            ? { ...account, password: input.newPassword }
            : account,
        );
        persist();
      } catch {
        // Keep the demo flow forgiving if the stored session is malformed.
      }
    }
    return { message: "Password updated for this session (demo persistence)." };
  },
};

export const studentsApi = {
  async list(filters: StudentFilters = {}): Promise<Student[]> {
    if (!apiConfig.useMock) {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, String(value));
      });
      return request<Student[]>(`/students?${params.toString()}`);
    }
    await delay(300);
    const query = filters.query?.trim().toLowerCase() ?? "";
    let result = studentStore.filter((student) => student.published);
    if (query) {
      result = result.filter((student) =>
        [
          student.name,
          student.tagline,
          ...student.areasOfInterest,
          ...student.skills,
          ...(student.interests ?? []),
        ]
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
    return clone(sortStudents(result, filters.sort));
  },

  async listFeatured(): Promise<Student[]> {
    if (!apiConfig.useMock) return request<Student[]>("/students/featured");
    await delay(180);
    return clone(
      featuredStudentStore
        .map((id) => studentStore.find((student) => student.id === id))
        .filter((student): student is Student => Boolean(student))
        .filter((student) => student.published),
    );
  },

  async listAll(): Promise<Student[]> {
    if (!apiConfig.useMock) return request<Student[]>("/admin/students");
    await delay(250);
    return clone(studentStore);
  },

  async getByUsername(username: string): Promise<Student> {
    if (!apiConfig.useMock) return request<Student>(`/students/${username}`);
    await delay(260);
    const student = studentStore.find((item) => item.username === username);
    if (!student) throw new Error("Portfolio not found.");
    return clone(student);
  },

  async update(username: string, patch: Partial<Student>): Promise<Student> {
    if (!apiConfig.useMock) {
      return request<Student>(`/students/${username}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
    }
    await delay(450);
    const index = studentStore.findIndex((item) => item.username === username);
    if (index === -1) throw new Error("Student profile not found.");
    const current = studentStore[index];
    const updated: Student = withProfileDefaults({
      ...current,
      ...patch,
      id: current.id,
      username: current.username,
      theme: patch.theme ?? current.theme,
    });
    studentStore = studentStore.map((item, itemIndex) =>
      itemIndex === index ? updated : item,
    );
    accountStore = accountStore.map((account) =>
      account.user.username === username
        ? {
            ...account,
            email: updated.email,
            user: { ...account.user, name: updated.name, email: updated.email },
          }
        : account,
    );
    persist();
    return clone(updated);
  },

  async setFeatured(id: string, featured: boolean): Promise<void> {
    if (!apiConfig.useMock) {
      await request(`/admin/students/${id}/featured`, {
        method: "PATCH",
        body: JSON.stringify({ featured }),
      });
      return;
    }
    await delay(250);
    featuredStudentStore = featured
      ? Array.from(new Set([...featuredStudentStore, id]))
      : featuredStudentStore.filter((item) => item !== id);
    persist();
  },

  async setSuspended(id: string): Promise<void> {
    if (!apiConfig.useMock) {
      await request(`/admin/students/${id}/suspend`, { method: "POST" });
      return;
    }
    await delay(250);
    studentStore = studentStore.map((student) =>
      student.id === id ? { ...student, published: false, verified: false } : student,
    );
    persist();
  },

  async isFeatured(id: string): Promise<boolean> {
    return featuredStudentStore.includes(id);
  },
};

export const projectsApi = {
  async list(filters: ProjectFilters = {}): Promise<Project[]> {
    if (!apiConfig.useMock) {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, String(value));
      });
      return request<Project[]>(`/projects?${params.toString()}`);
    }
    await delay(300);
    const query = filters.query?.trim().toLowerCase() ?? "";
    let result = projectStore.filter((project) => project.status === "published");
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
    return clone(ordered);
  },

  async listFeatured(): Promise<Project[]> {
    if (!apiConfig.useMock) return request<Project[]>("/projects/featured");
    await delay(180);
    return clone(projectStore.filter((project) => project.featured && project.status === "published"));
  },

  async listAll(): Promise<Project[]> {
    if (!apiConfig.useMock) return request<Project[]>("/admin/projects");
    await delay(280);
    return clone(projectStore);
  },

  async getBySlug(slug: string): Promise<Project> {
    if (!apiConfig.useMock) return request<Project>(`/projects/${slug}`);
    await delay(260);
    const project = projectStore.find((item) => item.slug === slug);
    if (!project) throw new Error("Project not found.");
    return clone(project);
  },

  async listForStudent(studentId: string): Promise<Project[]> {
    if (!apiConfig.useMock) return request<Project[]>(`/students/id/${studentId}/projects`);
    await delay(260);
    return clone(projectStore.filter((project) => project.creatorIds.includes(studentId)));
  },

  async create(studentId: string, draft: ProjectDraft): Promise<Project> {
    if (!apiConfig.useMock) {
      return request<Project>("/projects", {
        method: "POST",
        body: JSON.stringify({ ...draft, creatorIds: [studentId] }),
      });
    }
    await delay(450);
    const project: Project = {
      id: `prj-${Date.now()}`,
      slug: ensureSlug(draft.title),
      ...draft,
      creatorIds: [studentId],
      featured: false,
      images: draft.images ?? [],
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    projectStore = [project, ...projectStore];
    persist();
    return clone(project);
  },

  async update(id: string, patch: Partial<Project>): Promise<Project> {
    if (!apiConfig.useMock) {
      return request<Project>(`/projects/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
    }
    await delay(450);
    const current = projectStore.find((project) => project.id === id);
    if (!current) throw new Error("Project not found.");
    const updated: Project = {
      ...current,
      ...patch,
      id: current.id,
      slug: patch.slug ?? current.slug,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    projectStore = projectStore.map((project) => (project.id === id ? updated : project));
    persist();
    return clone(updated);
  },

  async remove(id: string): Promise<void> {
    if (!apiConfig.useMock) {
      await request(`/projects/${id}`, { method: "DELETE" });
      return;
    }
    await delay(350);
    projectStore = projectStore.filter((project) => project.id !== id);
    persist();
  },

  async setFeatured(id: string, featured: boolean): Promise<void> {
    if (!apiConfig.useMock) {
      await request(`/admin/projects/${id}/featured`, {
        method: "PATCH",
        body: JSON.stringify({ featured }),
      });
      return;
    }
    await delay(250);
    projectStore = projectStore.map((project) =>
      project.id === id ? { ...project, featured } : project,
    );
    persist();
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
  /** `images[0]` is the cover, the rest form the gallery. Max 8. */
  images?: string[];
  /** Optional fallback illustration when no cover image was uploaded. */
  visual?: string;
  status: "published" | "draft";
};

export const portfolioApi = {
  async get(username: string): Promise<Student> {
    return studentsApi.getByUsername(username);
  },
  async save(username: string, theme: PortfolioTheme): Promise<Student> {
    if (!apiConfig.useMock) {
      return request<Student>(`/portfolios/${username}`, {
        method: "PUT",
        body: JSON.stringify({ theme }),
      });
    }
    return studentsApi.update(username, { theme });
  },
};

function likeTotal(itemType: LikeTargetType, itemId: string): number {
  return likeStore.filter(
    (like) => like.itemType === itemType && like.itemId === itemId,
  ).length;
}

export const likesApi = {
  async summary(input: {
    portfolioId?: string;
    projectIds?: string[];
    userId?: string;
  }): Promise<LikeSummary> {
    if (!apiConfig.useMock) {
      const params = new URLSearchParams();
      if (input.portfolioId) params.set("portfolioId", input.portfolioId);
      if (input.projectIds?.length) params.set("projectIds", input.projectIds.join(","));
      return request<LikeSummary>(`/likes/summary?${params.toString()}`);
    }
    await delay(220);
    const projectIds = input.projectIds ?? [];
    const portfolio = input.portfolioId ? likeTotal("portfolio", input.portfolioId) : 0;
    const projects = Object.fromEntries(
      projectIds.map((id) => [id, likeTotal("project", id)]),
    );
    const userLikes = input.userId
      ? likeStore.filter((like) => like.userId === input.userId)
      : [];
    return {
      portfolio,
      projects,
      likedPortfolio: Boolean(
        input.portfolioId &&
          userLikes.some(
            (like) => like.itemType === "portfolio" && like.itemId === input.portfolioId,
          ),
      ),
      likedProjects: projectIds.filter((id) =>
        userLikes.some((like) => like.itemType === "project" && like.itemId === id),
      ),
    };
  },

  async toggle(
    itemType: LikeTargetType,
    itemId: string,
    userId: string,
  ): Promise<{ liked: boolean; total: number }> {
    if (!apiConfig.useMock) {
      return request<{ liked: boolean; total: number }>("/likes/toggle", {
        method: "POST",
        body: JSON.stringify({ itemType, itemId, userId }),
      });
    }
    await delay(260);
    const account = userId.trim();
    if (!account) throw new Error("Sign in to like this work.");
    if (itemType === "portfolio" && !studentStore.some((student) => student.id === itemId)) {
      throw new Error("Portfolio not found.");
    }
    if (itemType === "project" && !projectStore.some((project) => project.id === itemId)) {
      throw new Error("Project not found.");
    }

    const existing = likeStore.filter(
      (like) =>
        like.itemType === itemType && like.itemId === itemId && like.userId === account,
    );
    if (existing.length > 0) {
      likeStore = likeStore.filter(
        (like) =>
          !(
            like.itemType === itemType &&
            like.itemId === itemId &&
            like.userId === account
          ),
      );
    } else {
      likeStore = [
        {
          id: `like-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          itemType,
          itemId,
          userId: account,
          createdAt: new Date().toISOString(),
        },
        ...likeStore,
      ];
    }
    persist();
    return { liked: existing.length === 0, total: likeTotal(itemType, itemId) };
  },

  async leaderboard(): Promise<LeaderboardEntry[]> {
    if (!apiConfig.useMock) return request<LeaderboardEntry[]>("/likes/leaderboard");
    await delay(320);
    const publishedProjects = projectStore.filter((project) => project.status === "published");
    const rows = studentStore
      .filter((student) => student.published)
      .map((student) => {
        const portfolioLikes = likeTotal("portfolio", student.id);
        const projectLikes = publishedProjects.reduce(
          (sum, project) =>
            project.creatorIds.includes(student.id)
              ? sum + likeTotal("project", project.id)
              : sum,
          0,
        );
        return {
          studentId: student.id,
          username: student.username,
          name: student.name,
          avatar: student.avatar,
          areas: student.areasOfInterest,
          portfolioLikes,
          projectLikes,
          totalLikes: portfolioLikes + projectLikes,
        };
      })
      .sort(
        (a, b) =>
          b.totalLikes - a.totalLikes ||
          b.projectLikes - a.projectLikes ||
          a.name.localeCompare(b.name),
      );

    return rows.map((row, index) => ({ ...row, rank: index + 1 }));
  },
};

export const invitationsApi = {
  async list(): Promise<Invitation[]> {
    if (!apiConfig.useMock) return request<Invitation[]>("/invitations");
    await delay(260);
    return clone(invitationStore);
  },
  async create(email: string): Promise<Invitation> {
    if (!apiConfig.useMock) {
      return request<Invitation>("/invitations", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
    }
    await delay(400);
    let code = randomCode();
    while (invitationStore.some((invitation) => invitation.code === code)) {
      code = randomCode();
    }
    const invitation: Invitation = {
      id: `inv-${Date.now()}`,
      code,
      email,
      status: "active",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    invitationStore = [invitation, ...invitationStore];
    persist();
    return clone(invitation);
  },
  async revoke(id: string): Promise<void> {
    if (!apiConfig.useMock) {
      await request(`/invitations/${id}`, { method: "DELETE" });
      return;
    }
    await delay(300);
    invitationStore = invitationStore.map((invitation) =>
      invitation.id === id ? { ...invitation, status: "revoked" } : invitation,
    );
    persist();
  },
};

export const reportsApi = {
  async list(): Promise<Report[]> {
    if (!apiConfig.useMock) return request<Report[]>("/reports");
    await delay(260);
    return clone(reportStore);
  },
  async create(input: {
    targetType: Report["targetType"];
    targetName: string;
    targetUrl: string;
    reason: string;
    details: string;
    reporter?: string;
  }): Promise<Report> {
    if (!apiConfig.useMock) {
      return request<Report>("/reports", {
        method: "POST",
        body: JSON.stringify(input),
      });
    }
    await delay(500);
    const report: Report = {
      id: `rep-${Date.now()}`,
      targetType: input.targetType,
      targetName: input.targetName,
      targetUrl: input.targetUrl,
      reason: input.reason,
      details: input.details,
      reporter: input.reporter?.trim() || "Anonymous visitor",
      createdAt: new Date().toISOString(),
      status: "open",
    };
    reportStore = [report, ...reportStore];
    persist();
    return clone(report);
  },
  async setStatus(id: string, status: Report["status"]): Promise<void> {
    if (!apiConfig.useMock) {
      await request(`/reports/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      return;
    }
    await delay(320);
    reportStore = reportStore.map((report) =>
      report.id === id ? { ...report, status } : report,
    );
    persist();
  },
};

export const adminApi = {
  async stats(): Promise<AdminStats> {
    if (!apiConfig.useMock) return request<AdminStats>("/admin/stats");
    await delay(300);
    return {
      totalStudents: studentStore.length,
      publishedPortfolios: studentStore.filter((student) => student.published).length,
      totalProjects: projectStore.length,
      openReports: reportStore.filter((report) => report.status === "open").length,
      activeInvitations: invitationStore.filter((invitation) => invitation.status === "active")
        .length,
      featuredProjects: projectStore.filter((project) => project.featured).length,
      monthlyViews: 12480,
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
    if (!apiConfig.useMock) {
      return request<{
        totalStudents: number;
        areas: number;
        projects: number;
        generation: string;
      }>("/platform/overview");
    }
    await delay(120);
    return {
      totalStudents: studentStore.length,
      areas: new Set(
        studentStore.flatMap((student) =>
          student.areasOfInterest.map((area) => area.toLowerCase()),
        ),
      ).size,
      projects: projectStore.filter((project) => project.status === "published").length,
      generation: "8th Generation",
    };
  },
};
