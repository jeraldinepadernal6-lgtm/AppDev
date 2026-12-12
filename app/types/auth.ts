export type UserRole = 'student' | 'officer'

export interface CampusEntity {
  code: string
  name: string
}

export interface AuthUser {
  id: string
  fullName: string
  email: string
  role: UserRole
  entity?: string
  college?: string
  programYear?: string
  contactNumber?: string
}

export interface RegisterPayload {
  fullName: string
  studentId: string
  email: string
  password: string
  college: string
  programYear: string
  contactNumber: string
}