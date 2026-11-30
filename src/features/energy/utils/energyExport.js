/**
 * Prevent spreadsheet formula injection (=, +, -, @, tab, CR) and escape CSV quotes.
 */
export function sanitizeCsvCell(value) {
  if (value === null || value === undefined) return '';
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Build UTF-8 BOM CSV string for Vietnamese Excel compatibility.
 * Never exports unavailable values as 0.
 */
export function buildEnergyCsvContent({
  deviceItems = [],
  farm,
  barnId = 'Tất cả chuồng',
  timeRange = '24h',
  tariff,
  exportedAt = new Date().toISOString(),
  isSimulatedMode = true,
}) {
  const headers = [
    'Mã trang trại',
    'Tên trang trại',
    'Mã chuồng',
    'Khoảng thời gian',
    'Mã thiết bị',
    'Tên thiết bị',
    'Công suất hiện tại (kW)',
    'Điện năng tiêu thụ (kWh)',
    'Chi phí ước tính (VND)',
    'Đơn giá áp dụng (VND/kWh)',
    'Chất lượng dữ liệu',
    'Phân loại dữ liệu',
    'Thời điểm xuất',
    'Chế độ dữ liệu',
  ];

  const lines = [headers.map(sanitizeCsvCell).join(',')];

  for (const item of deviceItems) {
    const row = [
      farm?.id || 'FARM-001',
      farm?.name || 'AgriVent Demo',
      item.barn?.code || item.fan.barnId || barnId,
      timeRange,
      item.fan.code,
      item.fan.name,
      item.currentPowerKw !== null ? item.currentPowerKw : 'N/A',
      item.energyKwh !== null ? item.energyKwh : 'N/A',
      item.estimatedCostVnd !== null ? item.estimatedCostVnd : 'N/A',
      tariff?.flatRateVnd ?? '',
      item.quality,
      item.classification === 'measured' ? 'Đo trực tiếp' : 'Không khả dụng',
      exportedAt,
      isSimulatedMode ? 'Dữ liệu mô phỏng' : 'Dữ liệu thực tế',
    ];
    lines.push(row.map(sanitizeCsvCell).join(','));
  }

  return `\uFEFF${lines.join('\r\n')}`;
}
