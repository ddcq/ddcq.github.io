import type { Quality } from './zones/types'
import { createAwakeningZone } from './zones/awakening'
import { createLaboratoryZone } from './zones/laboratory'
import { createBeyondZone } from './zones/beyond'
import { createCreatorZone } from './zones/creator'
import { createSystemsZone } from './zones/systems'
import { createProjectsZone } from './zones/projects'

export type ZoneFactory = (quality: Quality) => import('./zones/types').Zone

export function getZoneFactories(): ZoneFactory[] {
  return [
    (q) => createAwakeningZone(q),
    (q) => createCreatorZone(q),
    (q) => createSystemsZone(q),
    (q) => createProjectsZone(q),
    (q) => createLaboratoryZone(q),
    (q) => createBeyondZone(q),
  ]
}
