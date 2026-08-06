/**
 * exportUtils.js — CSV and Excel export helpers.
 */
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { format } from 'date-fns';

/**
 * Export data to CSV.
 * @param {Array<object>} data - Array of row objects
 * @param {string} filename
 */
export function exportToCSV(data, filename = 'export') {
  if (!data || data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row =>
      headers.map(h => {
        const val = row[h] ?? '';
        // Escape commas and quotes
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(',')
    ),
  ];

  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, `${filename}_${format(new Date(), 'yyyy-MM-dd')}.csv`);
}

/**
 * Export data to Excel (.xlsx).
 * @param {Array<object>} data - Array of row objects
 * @param {string} filename
 * @param {string} sheetName
 */
export function exportToExcel(data, filename = 'export', sheetName = 'Sheet1') {
  if (!data || data.length === 0) return;

  const ws = XLSX.utils.json_to_sheet(data);

  // Auto-width columns
  const colWidths = Object.keys(data[0]).map(key => ({
    wch: Math.max(key.length, ...data.map(row => String(row[key] ?? '').length)) + 2,
  }));
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  saveAs(blob, `${filename}_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
}

/**
 * Export both expenses and income as a multi-sheet Excel file.
 */
export function exportFullReport(expenses, income, month = '') {
  const wb = XLSX.utils.book_new();

  // Expenses sheet
  if (expenses && expenses.length > 0) {
    const ws = XLSX.utils.json_to_sheet(expenses.map(e => ({
      Date: e.date,
      Amount: e.amount,
      Category: e.category,
      Payment: e.payment,
      Remarks: e.remarks,
      Notes: e.notes,
    })));
    XLSX.utils.book_append_sheet(wb, ws, 'Expenses');
  }

  // Income sheet
  if (income && income.length > 0) {
    const ws = XLSX.utils.json_to_sheet(income.map(i => ({
      Date: i.date,
      Amount: i.amount,
      Source: i.source,
      Remarks: i.remarks,
      Notes: i.notes,
    })));
    XLSX.utils.book_append_sheet(wb, ws, 'Income');
  }

  const label = month || format(new Date(), 'yyyy-MM');
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  saveAs(blob, `expense-tracker-${label}.xlsx`);
}
