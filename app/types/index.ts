/** The authenticated role that controls which navigation and pages are available. */
export type Role = 'guest' | 'student' | 'officer'

/** Tabs nested within the officer dashboard route. */
export type OfficerTab = 'orders' | 'inventory' | 'products'