/**
 * Admin API Client
 * Manages authentication, token storage, and CRUD operations against the Spring Boot backend.
 */

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
const TOKEN_KEY = "nt_portfolio_admin_jwt";

export interface AdminUser {
  id: number;
  email: string;
  role: string;
}

export interface AdminAuthResponse {
  success: boolean;
  token?: string;
  message?: string;
  user?: AdminUser;
  error?: string;
  remainingAttempts?: number;
  locked?: boolean;
}

export interface DashboardStats {
  totalProjects: number;
  visibleProjects: number;
  unreadMessages: number;
  experiencesCount: number;
  skillsCount: number;
  achievementsCount: number;
  certificatesCount?: number;
  hasResumePdf?: boolean;
  lastContentUpdate: string;
  backendStatus: string;
}

export interface CertificateRecord {
  id?: number;
  title: string;
  issuer: string;
  domain?: string;
  issueDate?: string;
  status?: string;
  credentialUrl?: string;
  imageUrl?: string;
  mediaKey?: string;
  description?: string;
  sortOrder: number;
  visible: boolean;
}

export interface ResumeStatusRecord {
  title?: string;
  fileUrl?: string;
  pdfUrl?: string;
  viewUrl?: string;
  lastUpdated?: string;
  downloadCount?: number;
  visible?: boolean;
  hasFile?: boolean;
  filename?: string;
  contentType?: string;
  fileSize?: number;
  fileUpdatedAt?: string;
}

export interface ProjectRecord {
  id: string;
  title: string;
  name: string;
  description: string;
  category: string;
  tagline?: string;
  githubUrl?: string;
  liveUrl?: string;
  imageUrl?: string;
  language?: string;
  technologies?: string;
  features?: string;
  stargazersCount: number;
  forksCount: number;
  featured: boolean;
  visible: boolean;
  sortOrder: number;
  curated: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Re-export modular types
export type { ProfileRecord } from "./profile";
export type { ExperienceRecord } from "./experience";
export type { SkillRecord } from "./skills";
export type { AchievementRecord } from "./achievements";


export interface EducationRecord {
  id?: number;
  degree: string;
  institution: string;
  location?: string;
  period: string;
  details?: string;
  sortOrder: number;
  visible: boolean;
}

export interface SocialRecord {
  id?: number;
  platform: string;
  url: string;
  icon?: string;
  sortOrder: number;
  visible: boolean;
}

export interface ContactMessageRecord {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  ipAddress?: string;
  read: boolean;
  emailStatus: string;
  emailError?: string;
}

// Token helper methods
export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function removeStoredToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_KEY);
  }
}

function getAuthHeaders(): HeadersInit {
  const token = getStoredToken();
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ============================================================================
// AUTHENTICATION API
// ============================================================================

export async function loginAdmin(email: string, password: string): Promise<AdminAuthResponse> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok && data.token) {
      setStoredToken(data.token);
      return { success: true, token: data.token, user: data.user, message: data.message };
    }

    return {
      success: false,
      error: data.message || "Invalid credentials or unauthorized access.",
      remainingAttempts: data.remainingAttempts,
      locked: data.locked,
    };
  } catch (err: unknown) {
    const error = err as Error;
    return {
      success: false,
      error: `Connection failure to authentication server: ${error.message}`,
    };
  }
}

export async function verifyAdminSession(): Promise<AdminUser | null> {
  const token = getStoredToken();
  if (!token) return null;

  try {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 4000) : null;

    const res = await fetch(`${BACKEND_URL}/api/admin/auth/me`, {
      headers: getAuthHeaders(),
      signal: controller?.signal,
    });

    if (timeoutId) clearTimeout(timeoutId);

    if (res.ok) {
      return await res.json();
    }
    removeStoredToken();
    return null;
  } catch {
    removeStoredToken();
    return null;
  }
}

export function logoutAdmin(): void {
  removeStoredToken();
}

// ============================================================================
// DASHBOARD & STATS
// ============================================================================

export async function fetchDashboardStats(): Promise<DashboardStats | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/dashboard/stats`, {
      headers: getAuthHeaders(),
    });
    if (res.ok) return await res.json();
    return null;
  } catch {
    return null;
  }
}

// ============================================================================
// CMS SECTIONS (HERO, ABOUT, RESUME, SITE SETTINGS)
// ============================================================================

export async function fetchAdminSection(sectionKey: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/content/${sectionKey.toLowerCase()}`, {
      headers: getAuthHeaders(),
    });
    if (res.ok) return await res.json();
    return null;
  } catch {
    return null;
  }
}

export async function updateAdminSection(
  sectionKey: string,
  payload: Record<string, unknown>
): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/content/${sectionKey.toLowerCase()}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ============================================================================
// PROJECTS CRUD
// ============================================================================

export async function fetchAdminProjects(): Promise<ProjectRecord[]> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/projects`, {
      headers: getAuthHeaders(),
    });
    if (res.ok) return await res.json();
    return [];
  } catch {
    return [];
  }
}

export interface ProjectMutationResponse {
  success: boolean;
  project?: ProjectRecord;
  error?: string;
}

export async function saveAdminProjectDetailed(
  project: Partial<ProjectRecord>,
  isCreateMode: boolean = false
): Promise<ProjectMutationResponse> {
  try {
    const isUpdate = !isCreateMode && Boolean(project.id);
    const url = isUpdate
      ? `${BACKEND_URL}/api/admin/projects/${project.id}`
      : `${BACKEND_URL}/api/admin/projects`;
    const method = isUpdate ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: getAuthHeaders(),
      body: JSON.stringify(project),
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      return { success: true, project: data };
    }

    const errorMsg =
      data.message ||
      data.error ||
      (data.errors && typeof data.errors === "object"
        ? Object.values(data.errors).join(", ")
        : `Request failed with HTTP status ${res.status}`);

    return { success: false, error: errorMsg };
  } catch (err: unknown) {
    const error = err as Error;
    return {
      success: false,
      error: `Network error communicating with backend: ${error.message}`,
    };
  }
}

export async function saveAdminProject(project: Partial<ProjectRecord>): Promise<ProjectRecord | null> {
  const res = await saveAdminProjectDetailed(project);
  return res.success && res.project ? res.project : null;
}

export async function deleteAdminProject(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/projects/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export const createAdminProject = saveAdminProject;

export async function updateAdminProject(
  id: string,
  project: Partial<ProjectRecord>
): Promise<boolean> {
  const res = await saveAdminProjectDetailed({ ...project, id }, false);
  return res.success;
}

export async function syncGitHubProjects(): Promise<{
  success: boolean;
  message: string;
  addedCount?: number;
  updatedCount?: number;
}> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/projects/sync-github`, {
      method: "POST",
      headers: getAuthHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      return {
        success: true,
        message: data.message || "GitHub synchronization completed successfully.",
        addedCount: data.addedCount,
        updatedCount: data.updatedCount,
      };
    }
    return {
      success: false,
      message: data.message || `GitHub sync failed with status ${res.status}`,
    };
  } catch (err: unknown) {
    const error = err as Error;
    return {
      success: false,
      message: error.message || "Failed to connect to backend during GitHub sync.",
    };
  }
}

// ============================================================================
// EXPERIENCES, SKILLS, ACHIEVEMENTS RE-EXPORTS (Modular API)
// ============================================================================
export * from "./experience";
export * from "./skills";
export * from "./achievements";


// ============================================================================
// EDUCATION CRUD
// ============================================================================

export async function fetchAdminEducation(): Promise<EducationRecord[]> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/education`, {
      headers: getAuthHeaders(),
    });
    if (res.ok) return await res.json();
    return [];
  } catch {
    return [];
  }
}

export async function saveAdminEducation(edu: Partial<EducationRecord>): Promise<EducationRecord | null> {
  try {
    const isUpdate = Boolean(edu.id);
    const url = isUpdate
      ? `${BACKEND_URL}/api/admin/education/${edu.id}`
      : `${BACKEND_URL}/api/admin/education`;
    const method = isUpdate ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: getAuthHeaders(),
      body: JSON.stringify(edu),
    });

    if (res.ok) return await res.json();
    return null;
  } catch {
    return null;
  }
}

export async function deleteAdminEducation(id: number): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/education/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ============================================================================
// SOCIAL LINKS CRUD
// ============================================================================

export async function fetchAdminSocials(): Promise<SocialRecord[]> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/socials`, {
      headers: getAuthHeaders(),
    });
    if (res.ok) return await res.json();
    return [];
  } catch {
    return [];
  }
}

export async function saveAdminSocial(soc: Partial<SocialRecord>): Promise<SocialRecord | null> {
  try {
    const isUpdate = Boolean(soc.id);
    const url = isUpdate
      ? `${BACKEND_URL}/api/admin/socials/${soc.id}`
      : `${BACKEND_URL}/api/admin/socials`;
    const method = isUpdate ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: getAuthHeaders(),
      body: JSON.stringify(soc),
    });

    if (res.ok) return await res.json();
    return null;
  } catch {
    return null;
  }
}

export async function deleteAdminSocial(id: number): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/socials/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ============================================================================
// CONTACT MESSAGES INBOX
// ============================================================================

export async function fetchAdminMessages(): Promise<ContactMessageRecord[]> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/messages`, {
      headers: getAuthHeaders(),
    });
    if (res.ok) return await res.json();
    return [];
  } catch {
    return [];
  }
}

export async function toggleMessageReadStatus(id: number, isRead: boolean): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/messages/${id}/read`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ isRead }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export const fetchAdminEducations = fetchAdminEducation;

export const markAdminMessageRead = toggleMessageReadStatus;

export async function deleteAdminMessage(id: number): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/messages/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ============================================================================
// CERTIFICATES CRUD & MEDIA UPLOAD
// ============================================================================

export async function fetchAdminCertificates(): Promise<CertificateRecord[]> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/certificates`, {
      headers: getAuthHeaders(),
    });
    if (res.ok) return await res.json();
    return [];
  } catch {
    return [];
  }
}

export async function saveAdminCertificate(cert: Partial<CertificateRecord>): Promise<CertificateRecord | null> {
  try {
    const isUpdate = Boolean(cert.id);
    const url = isUpdate
      ? `${BACKEND_URL}/api/admin/certificates/${cert.id}`
      : `${BACKEND_URL}/api/admin/certificates`;
    const method = isUpdate ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: getAuthHeaders(),
      body: JSON.stringify(cert),
    });

    if (res.ok) return await res.json();
    return null;
  } catch {
    return null;
  }
}

export async function deleteAdminCertificate(id: number): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/certificates/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function uploadCertificateImage(
  file: File,
  certificateId?: number
): Promise<{ success: boolean; mediaKey?: string; imageUrl?: string; error?: string }> {
  try {
    const token = getStoredToken();
    const formData = new FormData();
    formData.append("file", file);
    if (certificateId) {
      formData.append("certificateId", String(certificateId));
    }

    const res = await fetch(`${BACKEND_URL}/api/admin/media/certificate`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.imageUrl) {
      return { success: true, mediaKey: data.mediaKey, imageUrl: data.imageUrl };
    }
    return { success: false, error: data.error || "Failed to upload certificate image." };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Upload failed" };
  }
}

// ============================================================================
// RESUME PDF MANAGEMENT
// ============================================================================

export async function fetchAdminResumeStatus(): Promise<ResumeStatusRecord | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/resume`, {
      headers: getAuthHeaders(),
    });
    if (res.ok) return await res.json();
    return null;
  } catch {
    return null;
  }
}

export async function uploadAdminResumePdf(
  file: File
): Promise<{ success: boolean; data?: ResumeStatusRecord; error?: string }> {
  try {
    const token = getStoredToken();
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${BACKEND_URL}/api/admin/resume/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      return { success: true, data };
    }
    return { success: false, error: data.error || "Failed to upload resume PDF." };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Resume upload failed" };
  }
}

export async function deleteAdminResumeFile(): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/resume/file`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ============================================================================
// PROFILE CMS API RE-EXPORTS (Modular API)
// ============================================================================
export * from "./profile";

