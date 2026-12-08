import "server-only"

/**
 * Server-only world registry. Client components must not import this module —
 * use `/api/world` + `useWorkWorld` instead so paid curated datasets stay off
 * the public JS bundle.
 */
export { getWork, works } from "@/lib/works"
export {
  emptyUnlockedWorld,
  getClassicEducation,
  getUnlockedWorld,
  getWorld,
  type UnlockedWorldView,
} from "@/lib/worlds/registry"
