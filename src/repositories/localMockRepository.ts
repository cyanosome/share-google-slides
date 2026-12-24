import { SEED_TEMPLATES } from "@/data/seedTemplates";
import { buildTemplateFromInput } from "@/lib/templateBuilder";
import { TemplateRepository } from "@/repositories/templateRepository";
import { CreateTemplateInput, Template } from "@/types/template";

const STORAGE_KEY = "slidecraft_antigravity_state_v1";

interface PersistedState {
  customTemplates: Template[];
  likedIds: string[];
  likeDeltas: Record<string, number>;
  copyDeltas: Record<string, number>;
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  customTemplates: [],
  likedIds: [],
  likeDeltas: {},
  copyDeltas: {},
};

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function readPersistedState(): PersistedState {
  if (!isBrowser()) {
    return { ...DEFAULT_PERSISTED_STATE };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_PERSISTED_STATE };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      customTemplates: Array.isArray(parsed.customTemplates)
        ? parsed.customTemplates
        : [],
      likedIds: Array.isArray(parsed.likedIds) ? parsed.likedIds : [],
      likeDeltas:
        parsed.likeDeltas && typeof parsed.likeDeltas === "object"
          ? parsed.likeDeltas
          : {},
      copyDeltas:
        parsed.copyDeltas && typeof parsed.copyDeltas === "object"
          ? parsed.copyDeltas
          : {},
    };
  } catch {
    return { ...DEFAULT_PERSISTED_STATE };
  }
}

function writePersistedState(state: PersistedState): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota/restriction errors gracefully in mock mode
  }
}

function hydrateTemplate(template: Template, state: PersistedState): Template {
  const likeDelta = state.likeDeltas[template.id] ?? 0;
  const copyDelta = state.copyDeltas[template.id] ?? 0;
  const isLiked = state.likedIds.includes(template.id);

  return {
    ...template,
    likeCount: Math.max(0, template.likeCount + likeDelta),
    copyCount: Math.max(0, template.copyCount + copyDelta),
    isLiked,
  };
}

export class LocalMockRepository implements TemplateRepository {
  private readAllHydrated(state: PersistedState): Template[] {
    const combined = [...state.customTemplates, ...SEED_TEMPLATES];
    return combined.map((tpl) => hydrateTemplate(tpl, state));
  }

  async listTemplates(): Promise<Template[]> {
    const state = readPersistedState();
    return this.readAllHydrated(state);
  }

  async getTemplateById(id: string): Promise<Template | null> {
    const all = await this.listTemplates();
    return all.find((tpl) => tpl.id === id) ?? null;
  }

  async createTemplate(input: CreateTemplateInput): Promise<Template> {
    const state = readPersistedState();
    const maxExistingTime = [...state.customTemplates, ...SEED_TEMPLATES].reduce(
      (maxTs, tpl) => Math.max(maxTs, new Date(tpl.createdAt).getTime() || 0),
      0
    );
    const now = new Date(Math.max(Date.now(), maxExistingTime + 1000)).toISOString();
    const newTemplate = buildTemplateFromInput(input, now);

    const nextState: PersistedState = {
      ...state,
      customTemplates: [newTemplate, ...state.customTemplates],
    };
    writePersistedState(nextState);
    return hydrateTemplate(newTemplate, nextState);
  }

  async toggleLike(templateId: string): Promise<Template[]> {
    const state = readPersistedState();
    const alreadyLiked = state.likedIds.includes(templateId);

    const nextLikedIds = alreadyLiked
      ? state.likedIds.filter((id) => id !== templateId)
      : [...state.likedIds, templateId];

    const currentDelta = state.likeDeltas[templateId] ?? 0;
    const nextDelta = alreadyLiked ? currentDelta - 1 : currentDelta + 1;

    const nextState: PersistedState = {
      ...state,
      likedIds: nextLikedIds,
      likeDeltas: {
        ...state.likeDeltas,
        [templateId]: nextDelta,
      },
    };

    writePersistedState(nextState);
    return this.readAllHydrated(nextState);
  }

  async incrementCopyCount(templateId: string): Promise<Template[]> {
    const state = readPersistedState();
    const currentDelta = state.copyDeltas[templateId] ?? 0;

    const nextState: PersistedState = {
      ...state,
      copyDeltas: {
        ...state.copyDeltas,
        [templateId]: currentDelta + 1,
      },
    };

    writePersistedState(nextState);
    return this.readAllHydrated(nextState);
  }

  reset(): void {
    if (!isBrowser()) return;
    window.localStorage.removeItem(STORAGE_KEY);
  }
}
