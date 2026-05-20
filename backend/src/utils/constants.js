export const ROLES = {
  RESIDENT: 'resident',
  KEYHOLDER: 'keyholder',
  ADMIN: 'admin',
};

export const BOOKING_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
};

export const MAINTENANCE_STATUS = {
  ACTIVE: 'active',
  FUNDED: 'funded',
  ARCHIVED: 'archived',
};

export const OTP_EXPIRY_MINUTES = 10;
export const OTP_LENGTH = 6;

export const PLEDGE_MILESTONES = [25, 50, 100]; // percent triggers for notifications
