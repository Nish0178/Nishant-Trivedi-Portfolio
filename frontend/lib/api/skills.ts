/**
 * Skills CMS API Client
 * Manages skills repertoire and mutations against the Spring Boot backend.
 */

import { getApiUrl } from "./url";

const TOKEN_KEY = "nt_portfolio_admin_jwt";

export interface SkillRecord {
  id?: number;
  category: string;
  name: string;
  roleDesc?: string;
  sortOrder: number;
  visible: boolean;
}

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? sessionStorage.getItem(TOKEN_KEY) : null;
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchAdminSkills(): Promise<SkillRecord[]> {
  try {
    const res = await fetch(getApiUrl("/api/admin/skills"), {
      headers: getAuthHeaders(),
    });
    if (res.ok) return await res.json();
    return [];
  } catch {
    return [];
  }
}

export async function saveAdminSkill(skill: Partial<SkillRecord>): Promise<SkillRecord | null> {
  try {
    const isUpdate = Boolean(skill.id);
    const url = isUpdate
      ? getApiUrl(`/api/admin/skills/${skill.id}`)
      : getApiUrl("/api/admin/skills");
    const method = isUpdate ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: getAuthHeaders(),
      body: JSON.stringify(skill),
    });

    if (res.ok) return await res.json();
    return null;
  } catch {
    return null;
  }
}

export async function deleteAdminSkill(id: number): Promise<boolean> {
  try {
    const res = await fetch(getApiUrl(`/api/admin/skills/${id}`), {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return res.ok;
  } catch {
    return false;
  }
}
