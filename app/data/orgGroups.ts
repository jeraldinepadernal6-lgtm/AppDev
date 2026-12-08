
/**
 * Organization groups used by the header's Shop menu
 * and the catalog filter.
 *
 * USG  - University Student Government
 * LSG  - College student governments (excluding USG and LCO)
 * LCO  - League of Campus Organizations
 *
 * A college code such as CCIS can also be used on its own.
 */

export const orgGroups = [
  {
    key: 'USG',
    label: 'University Student Government',
  },
  {
    key: 'LSG',
    label: 'College Student Governments',
  },
  {
    key: 'LCO',
    label: 'League of Campus Organizations',
  },
] as const

export const orgLogos: Record<string, string> = {
  USG: '/assets/orgs/usg.png',
  LCO: '/assets/orgs/lco.png',
  CCIS: '/assets/orgs/ccis.png',
  CED: '/assets/orgs/ced.png',
  CAA: '/assets/orgs/caa.png',
  CMNS: '/assets/orgs/cmns.png',
  COFES: '/assets/orgs/cofes.jpg',
  CEGS: '/assets/orgs/cegs.png',
  CHASS: '/assets/orgs/chass.png',
}

export type OrgGroupKey =
  (typeof orgGroups)[number]['key']

export const isOrgGroup = (
  value: unknown,
): value is OrgGroupKey =>
  orgGroups.some((group) => group.key === value)

/**
 * Does a product from entityCode belong to the
 * selected organization filter?
 */
export const inEntityFilter = (
  entityCode: string,
  filter: string,
): boolean => {
  if (!filter || filter === 'All') return true

  if (filter === 'LSG') {
    return entityCode !== 'USG' && entityCode !== 'LCO'
  }

  return entityCode === filter
}
