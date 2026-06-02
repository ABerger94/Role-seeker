"use client";

import React, { createContext, useContext } from "react";
import { useRoleStore } from "./store";
import type { DiscoveredRole, UserProfile } from "./types";

interface StoreContextValue {
  roles: DiscoveredRole[];
  profile: UserProfile;
  loaded: boolean;
  addRoles: (roles: DiscoveredRole[]) => void;
  updateRole: (role: DiscoveredRole) => void;
  deleteRole: (id: string) => void;
  getRole: (id: string) => DiscoveredRole | undefined;
  saveProfile: (profile: UserProfile) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const store = useRoleStore();
  return (
    <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
