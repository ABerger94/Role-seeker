"use client";

import { useState, useEffect, useCallback } from "react";
import type { DiscoveredRole, UserProfile } from "./types";

const ROLES_KEY = "role_seeker_roles";
const PROFILE_KEY = "role_seeker_profile";

const DEFAULT_PROFILE: UserProfile = {
  name: "",
  email: "",
  resume_summary: "",
  linkedin: "",
  current_role: "",
  criteria: {
    target_roles: [],
    skills: [],
    location: "",
    remote_ok: true,
    exclude_companies: [],
  },
};

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function useRoleStore() {
  const [roles, setRoles] = useState<DiscoveredRole[]>([]);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setRoles(load<DiscoveredRole[]>(ROLES_KEY, []));
    setProfile(load<UserProfile>(PROFILE_KEY, DEFAULT_PROFILE));
    setLoaded(true);
  }, []);

  const addRoles = useCallback((newRoles: DiscoveredRole[]) => {
    setRoles((prev) => {
      const existingUrls = new Set(prev.map((r) => r.url));
      const deduped = newRoles.filter((r) => !existingUrls.has(r.url));
      const next = [...deduped, ...prev];
      save(ROLES_KEY, next);
      return next;
    });
  }, []);

  const updateRole = useCallback((updated: DiscoveredRole) => {
    setRoles((prev) => {
      const next = prev.map((r) => (r.id === updated.id ? updated : r));
      save(ROLES_KEY, next);
      return next;
    });
  }, []);

  const deleteRole = useCallback((id: string) => {
    setRoles((prev) => {
      const next = prev.filter((r) => r.id !== id);
      save(ROLES_KEY, next);
      return next;
    });
  }, []);

  const getRole = useCallback(
    (id: string) => roles.find((r) => r.id === id),
    [roles]
  );

  const saveProfile = useCallback((p: UserProfile) => {
    setProfile(p);
    save(PROFILE_KEY, p);
  }, []);

  return {
    roles,
    profile,
    loaded,
    addRoles,
    updateRole,
    deleteRole,
    getRole,
    saveProfile,
  };
}
