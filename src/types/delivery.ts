export interface RiderDocumentItem {
  id: string;
  document_type: 'IDENTITY' | 'DRIVING_LICENSE' | 'VEHICLE_REGISTRATION' | 'PROFILE_PHOTO' | string;
  document_number: string;
  original_filename: string;
  mime_type: string;
  verification_status: 'PENDING' | 'VERIFIED' | 'REJECTED' | string;
  rejection_note: string;
  verified_at: string | null;
  created_at: string;
  protected_url: string;
}

export interface RiderApplicationItem {
  id: string;
  application_number: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  district: string;
  vehicle_type: string;
  vehicle_number: string;
  license_number: string;
  national_id_number?: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'INVITATION_SENT' | 'ACTIVE' | 'REJECTED' | string;
  rejection_reason?: string;
  admin_notes?: string;
  reviewed_by_email?: string;
  documents_count?: number;
  documents?: RiderDocumentItem[];
  created_at: string;
  reviewed_at: string | null;
}

export interface FleetRider {
  id: string;
  rider_code: string;
  full_name: string;
  phone: string;
  email: string;
  address: string;
  district: string;
  vehicle_type: string;
  vehicle_number: string;
  license_number: string;
  national_id_number?: string;
  verification_status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED' | string;
  account_status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | string;
  availability_status: 'OFFLINE' | 'AVAILABLE' | 'BUSY' | string;
  is_online: boolean;
  location_sharing_enabled: boolean;
  current_lat: string | number | null;
  current_lng: string | number | null;
  last_location_at: string | null;
  is_gps_stale: boolean;
  max_active_assignments: number;
  active_assignments_count: number;
  active_count?: number;
  has_capacity?: boolean;
  distance_km?: number | null;
  total_deliveries: number;
  failed_deliveries: number;
  rating: string | number;
  service_zone_names?: string[];
  suspended_reason?: string;
  documents?: RiderDocumentItem[];
  total_earnings?: number;
  paid_earnings?: number;
  pending_cod_amount?: number;
  profile_photo_url?: string;
  created_at: string;
  approved_at: string | null;
}

export interface FleetAssignment {
  id: string;
  assignment_number: string;
  parent_order_id: string;
  sub_order_id: string;
  order_number: string;
  sub_order_number: string;
  sub_order_status: string;
  order_value: string | number;
  status: string;
  agent_id: string | null;
  rider_name: string;
  rider_code: string;
  rider_phone: string;
  rider_vehicle: string;
  pickup_store_name: string;
  pickup_address: string;
  pickup_lat: string | number | null;
  pickup_lng: string | number | null;
  recipient_name: string;
  recipient_phone: string;
  dropoff_address: string;
  dropoff_lat: string | number | null;
  dropoff_lng: string | number | null;
  delivery_instructions: string;
  payment_method: string;
  cod_amount: string | number;
  cod_collected: boolean;
  is_cod_settled: boolean;
  delivery_fee: string | number;
  rider_earning_amount: string | number;
  otp_required: boolean;
  current_lat: string | number | null;
  current_lng: string | number | null;
  current_speed_kmh: string | number;
  eta_minutes: number | null;
  assigned_at: string | null;
  accepted_at: string | null;
  arrived_pickup_at: string | null;
  picked_up_at: string | null;
  out_for_delivery_at: string | null;
  arrived_customer_at: string | null;
  completed_at: string | null;
  failed_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string;
  rejection_reason: string;
  failure_reason: string;
  retry_count: number;
  created_at: string;
  updated_at: string;
  status_history?: Array<{
    id: string;
    previous_status: string;
    new_status: string;
    actor_email: string;
    remarks: string;
    latitude: string | null;
    longitude: string | null;
    created_at: string;
  }>;
  attempts?: Array<{
    id: string;
    attempt_number: number;
    agent_name: string;
    failure_reason: string;
    explanation: string;
    return_to_vendor: boolean;
    attempted_at: string;
  }>;
  proof?: {
    id: string;
    verified_by_otp: boolean;
    recipient_name: string;
    notes: string;
    created_at: string;
    photo_url: string;
  } | null;
  items?: Array<{
    id: string;
    product_name: string;
    variant_sku: string;
    quantity: number;
    unit_price: number;
    total_price: number;
  }>;
}

export interface FleetDashboardData {
  kpis: {
    total_registered_riders: number;
    online_riders: number;
    offline_riders: number;
    available_riders: number;
    busy_riders: number;
    pending_rider_applications: number;
    pending_delivery_assignments: number;
    active_deliveries: number;
    completed_deliveries_today: number;
    failed_deliveries: number;
    cancelled_deliveries: number;
  };
  performance: {
    total_deliveries_today: number;
    successful_deliveries: number;
    failed_delivery_rate: number;
    avg_completion_minutes: number;
    avg_assignment_wait_minutes: number;
    rider_availability_pct: number;
  };
  alert_counts: {
    awaiting_assignment: number;
    offline_during_active: number;
    delayed_deliveries: number;
    failed_deliveries: number;
    unassigned_ready_pickup: number;
  };
  alerts: Array<{
    type: string;
    severity: string;
    title: string;
    detail: string;
    assignment_id: string;
    section: string;
  }>;
  recent_activity: Array<{
    id: string;
    assignment_number: string;
    order_number: string;
    sub_order_number: string;
    customer: string;
    vendor_store: string;
    rider_name: string;
    rider_code: string;
    status: string;
    assigned_at: string | null;
    updated_at: string | null;
  }>;
}

export interface FleetLiveLocationItem {
  id: string;
  rider_code: string;
  full_name: string;
  phone: string;
  vehicle_type: string;
  vehicle_number: string;
  is_online: boolean;
  availability_status: string;
  location_sharing_enabled: boolean;
  current_lat: number | null;
  current_lng: number | null;
  last_location_at: string | null;
  is_gps_stale: boolean;
  active_assignment: FleetAssignment | null;
  route_trail: Array<{ lat: number; lng: number; speed_kmh: number; recorded_at: string }>;
}

export interface RiderEarningRecord {
  id: string;
  assignment_id: string;
  assignment_number: string;
  order_number: string;
  agent_id: string;
  rider_code: string;
  rider_name: string;
  gross_delivery_fee: string | number;
  base_payout: string | number;
  commission_rate_applied: string | number;
  commission_amount: string | number;
  net_earning: string | number;
  status: 'PENDING' | 'APPROVED' | 'PAID' | string;
  payout_reference: string;
  paid_at: string | null;
  remarks: string;
  created_at: string;
}

export interface CODSettlementRecord {
  id: string;
  settlement_reference: string;
  agent_id: string;
  rider_code: string;
  rider_name: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED' | string;
  total_cod_amount: string | number;
  submitted_at: string;
  verified_at: string | null;
  verified_by_email: string;
  remarks: string;
  items: Array<{
    id: string;
    assignment_id: string;
    assignment_number: string;
    order_number: string;
    amount: string | number;
  }>;
}

export interface DeliverySettingsData {
  id: string;
  default_rider_base_fee: string | number;
  rider_commission_percentage: string | number;
  per_km_bonus: string | number;
  max_active_assignments_per_rider: number;
  require_otp_for_delivery: boolean;
  require_photo_proof: boolean;
  otp_expiry_minutes: number;
  gps_update_interval_seconds: number;
  gps_stale_threshold_seconds: number;
  delivery_delay_threshold_minutes: number;
  cod_settlement_limit: string | number;
  auto_assign_enabled: boolean;
  updated_at: string;
}
