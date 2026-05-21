export type Role = 'user' | 'admin';
export type Language = 'EN' | 'HI';

export type ServiceStatus = 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';

export interface ServiceType {
  id: string;
  nameEN: string;
  nameHI: string;
  categoryEN: string;
  categoryHI: string;
  price: number;
  processingTimeEN: string;
  processingTimeHI: string;
  icon: string;
  requirementsEN: string[];
  requirementsHI: string[];
  imageUrl?: string;
  isActive?: boolean;
  descriptionEN?: string;
  descriptionHI?: string;
}

export interface Offer {
  id: string;
  titleEN: string;
  titleHI: string;
  descriptionEN: string;
  descriptionHI: string;
  bannerUrl?: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface ApplicationDocument {
  name: string;        // Original file name
  customName: string;  // Generated: {BookingID}{CustomerName}{DocumentNumber}.{extension}
  contentType: string; // JPG, PNG, PDF type
  size: number;        // File size in bytes (max 5MB)
  content: string;     // Base64 Data URL string
  fieldLabel: string;  // e.g. Document 1: Aadhaar Card, etc.
}

export interface Application {
  id: string;
  serviceId: string;
  serviceNameEN: string;
  serviceNameHI: string;
  applicantName: string;
  applicantPhone: string;
  submissionDate: string;
  status: ServiceStatus;
  remarksEN: string;
  remarksHI: string;
  referenceNumber?: string;
  formData: Record<string, string>;
  documents?: ApplicationDocument[];
}

export interface Notification {
  id: string;
  titleEN: string;
  titleHI: string;
  messageEN: string;
  messageHI: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning';
}

export type AdminRole = 'Super Admin' | 'Manager' | 'Operator' | 'Support';

export interface AdminUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: AdminRole;
  isSuspended: boolean;
  createdAt: string;
}

export interface AdminActivityLog {
  id: string;
  adminPhone: string;
  adminName: string;
  action: string; // e.g. "Add Admin", "Suspend Admin", "Update Booking Status", etc.
  timestamp: string;
  details: string;
}

