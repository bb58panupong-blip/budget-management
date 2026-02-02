// Department list
export const DEPARTMENTS = [
  'อำนวยการ',
  'วิชาการ',
  'งบประมาณ',
  'บุคคล',
  'บริหารทั่วไป',
  'กิจการนักเรียน',
  'ห้องเรียนพิเศษ',
  'งานแผนงานและงบประมาณ',
  'โครงการห้องเรียนพิเศษ'
] as const;

// User roles with display names
export const USER_ROLES = {
  'admin': 'ผู้ดูแลระบบ (Admin)',
  'planner-1': 'เจ้าหน้าที่แผน - อำนวยการ',
  'planner-2': 'เจ้าหน้าที่แผน - วิชาการ',
  'planner-3': 'เจ้าหน้าที่แผน - งบประมาณ',
  'planner-4': 'เจ้าหน้าที่แผน - บุคคล',
  'planner-5': 'เจ้าหน้าที่แผน - บริหารทั่วไป',
  'planner-6': 'เจ้าหน้าที่แผน - กิจการนักเรียน',
  'planner-7': 'เจ้าหน้าที่แผน - ห้องเรียนพิเศษ',
  'planner-8': 'เจ้าหน้าที่แผน - อื่นๆ',
  'budget-general': 'เจ้าหน้าที่งบประมาณ - งานแผนงานและงบประมาณ',
  'budget-special': 'เจ้าหน้าที่งบประมาณ - โครงการห้องเรียนพิเศษ',
  'finance': 'เจ้าหน้าที่การเงิน',
  'deputy': 'รองผู้อำนวยการ',
  'director': 'ผู้อำนวยการ',
  'viewer': 'ผู้ดูข้อมูล'
} as const;

// Budget types
export const BUDGET_TYPES = [
  { id: 'regular', name: 'เงินอุดหนุน', color: 'purple' },
  { id: 'activity', name: 'เงินกิจกรรมพัฒนาผู้เรียน', color: 'teal' },
  { id: 'maintenance', name: 'เงินบำรุงการศึกษา', color: 'amber' },
  { id: 'revenue', name: 'เงินรายได้สถานศึกษา', color: 'indigo' }
] as const;

// Request types
export const REQUEST_TYPES = [
  { id: 'purchase', name: 'ขอซื้อ/จ้าง', icon: '🛒' },
  { id: 'borrow', name: 'ขอยืมเงิน', icon: '💰' },
  { id: 'withdraw', name: 'ขอเบิกเงิน', icon: '💵' },
  { id: 'clear', name: 'ขอล้างหนี้', icon: '✅' }
] as const;

// Request status
export const REQUEST_STATUS = {
  'pending': { label: 'รอตัดงบประมาณ', color: 'yellow' },
  'budget_cut': { label: 'ตัดงบแล้ว - รออนุมัติรอง ผอ.', color: 'blue' },
  'deputy_approved': { label: 'รอง ผอ. อนุมัติแล้ว - รออนุมัติ ผอ.', color: 'green' },
  'director_approved': { label: 'ผอ. อนุมัติแล้ว', color: 'emerald' },
  'completed': { label: 'เสร็จสมบูรณ์', color: 'emerald' },
  'rejected': { label: 'ไม่อนุมัติ', color: 'red' }
} as const;

// Helper functions
export function formatCurrency(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
}

export function getBudgetTypeName(id: string): string {
  return BUDGET_TYPES.find(t => t.id === id)?.name || id;
}

export function getRequestTypeName(id: string): string {
  return REQUEST_TYPES.find(t => t.id === id)?.name || id;
}

export function getStatusLabel(status: string): string {
  return REQUEST_STATUS[status as keyof typeof REQUEST_STATUS]?.label || status;
}
