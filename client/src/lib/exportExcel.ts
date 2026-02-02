import * as XLSX from 'xlsx';
import { formatCurrency, getRequestTypeName, getStatusLabel, BUDGET_TYPES } from '@shared/constants';

export interface RequestData {
  id: number;
  requestType: string;
  status: string;
  amount: string;
  description: string;
  requestorName: string | null;
  createdAt: Date;
  budgetType?: string | null;
  projectName?: string;
  activityName?: string;
  deputyApproved?: number | null;
  directorApproved?: number | null;
}

export function exportRequestsToExcel(requests: RequestData[], fileName: string = 'requests.xlsx') {
  // Prepare data for Excel
  const excelData = requests.map((request) => {
    const budgetAllocations = request.budgetType && typeof request.budgetType === 'string'
      ? JSON.parse(request.budgetType) as Array<{ type: string; amount: number }>
      : [];

    const budgetDetails = BUDGET_TYPES.map((type) => {
      const alloc = budgetAllocations.find(a => a.type === type.id);
      return alloc ? formatCurrency(alloc.amount) : '-';
    }).join(' | ');

    const deputyStatus = (request.deputyApproved ?? 0) === 1 ? 'อนุมัติ' : '-';
    const directorStatus = (request.directorApproved ?? 0) === 1 ? 'อนุมัติ' : '-';

    return {
      'ลำดับที่': request.id,
      'ประเภทคำขอ': getRequestTypeName(request.requestType),
      'สถานะ': getStatusLabel(request.status),
      'จำนวนเงิน': formatCurrency(parseFloat(request.amount)),
      'รายละเอียด': request.description,
      'ผู้ขอ': request.requestorName || '-',
      'โครงการ': request.projectName || '-',
      'กิจกรรม': request.activityName || '-',
      'งบประมาณที่ตัด': budgetDetails,
      'รอง ผอ.': deputyStatus,
      'ผอ.': directorStatus,
      'วันที่สร้าง': new Date(request.createdAt).toLocaleDateString('th-TH'),
    };
  });

  // Create workbook and worksheet
  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'คำขอ');

  // Set column widths
  const columnWidths = [
    { wch: 8 },   // ลำดับที่
    { wch: 15 },  // ประเภทคำขอ
    { wch: 15 },  // สถานะ
    { wch: 15 },  // จำนวนเงิน
    { wch: 25 },  // รายละเอียด
    { wch: 15 },  // ผู้ขอ
    { wch: 15 },  // โครงการ
    { wch: 15 },  // กิจกรรม
    { wch: 40 },  // งบประมาณที่ตัด
    { wch: 10 },  // รอง ผอ.
    { wch: 10 },  // ผอ.
    { wch: 15 },  // วันที่สร้าง
  ];
  worksheet['!cols'] = columnWidths;

  // Generate Excel file
  XLSX.writeFile(workbook, fileName);
}

export function exportSummaryToExcel(
  summary: {
    totalBudget: number;
    totalUsed: number;
    totalBorrowed: number;
    totalRemaining: number;
    byBudgetType: Array<{
      type: string;
      total: number;
      used: number;
      borrowed: number;
      remaining: number;
    }>;
    byDepartment: Array<{
      department: string;
      total: number;
      used: number;
      borrowed: number;
      remaining: number;
    }>;
  },
  fileName: string = 'summary.xlsx'
) {
  const workbook = XLSX.utils.book_new();

  // Sheet 1: Overall Summary
  const summaryData = [
    {
      'รายการ': 'งบประมาณทั้งหมด',
      'จำนวน': formatCurrency(summary.totalBudget),
    },
    {
      'รายการ': 'ใช้ไปแล้ว',
      'จำนวน': formatCurrency(summary.totalUsed),
    },
    {
      'รายการ': 'ยืมไป',
      'จำนวน': formatCurrency(summary.totalBorrowed),
    },
    {
      'รายการ': 'คงเหลือ',
      'จำนวน': formatCurrency(summary.totalRemaining),
    },
  ];

  const summarySheet = XLSX.utils.json_to_sheet(summaryData);
  summarySheet['!cols'] = [{ wch: 20 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'สรุปรวม');

  // Sheet 2: By Budget Type
  const byTypeData = summary.byBudgetType.map((item) => ({
    'ประเภทงบประมาณ': item.type,
    'งบประมาณ': formatCurrency(item.total),
    'ใช้ไปแล้ว': formatCurrency(item.used),
    'ยืมไป': formatCurrency(item.borrowed),
    'คงเหลือ': formatCurrency(item.remaining),
  }));

  const typeSheet = XLSX.utils.json_to_sheet(byTypeData);
  typeSheet['!cols'] = [
    { wch: 20 },
    { wch: 15 },
    { wch: 15 },
    { wch: 15 },
    { wch: 15 },
  ];
  XLSX.utils.book_append_sheet(workbook, typeSheet, 'แยกตามประเภท');

  // Sheet 3: By Department
  const byDeptData = summary.byDepartment.map((item) => ({
    'กลุ่มงาน': item.department,
    'งบประมาณ': formatCurrency(item.total),
    'ใช้ไปแล้ว': formatCurrency(item.used),
    'ยืมไป': formatCurrency(item.borrowed),
    'คงเหลือ': formatCurrency(item.remaining),
  }));

  const deptSheet = XLSX.utils.json_to_sheet(byDeptData);
  deptSheet['!cols'] = [
    { wch: 20 },
    { wch: 15 },
    { wch: 15 },
    { wch: 15 },
    { wch: 15 },
  ];
  XLSX.utils.book_append_sheet(workbook, deptSheet, 'แยกตามกลุ่มงาน');

  // Generate Excel file
  XLSX.writeFile(workbook, fileName);
}
