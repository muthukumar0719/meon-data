const ACRONYMS = {
  pan: 'PAN', dob: 'DOB', ifsc: 'IFSC', dp: 'DP', bo: 'BO', boid: 'BOID', id: 'ID', rm: 'RM', cin: 'CIN', gstin: 'GSTIN',
  nre: 'NRE', nro: 'NRO', pis: 'PIS', kyc: 'KYC', kra: 'KRA', otp: 'OTP', nse: 'NSE', bse: 'BSE', mcx: 'MCX', ncdex: 'NCDEX',
  fo: 'F&O', mf: 'MF', slbm: 'SLBM', mpps: 'MPPS', ocr: 'OCR', url: 'URL', upi: 'UPI', ipv: 'IPV', fatca: 'FATCA', pep: 'PEP',
  clientcode: 'Client Code', no: 'No.',
};

/** Human label for a raw column header (snake_case or camelCase). */
export const columnLabel = (key) =>
  String(key)
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .split(/_+/)
    .filter(Boolean)
    .map((w) => ACRONYMS[w.toLowerCase()] || w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

export const num = (n) => new Intl.NumberFormat('en-IN').format(n || 0);

const STATUS = {
  verified: 'success', completed: 'success', complete: 'success', success: 'success', approved: 'success', active: 'success', yes: 'success',
  pending: 'warning', in_progress: 'info', 'in progress': 'info', 'in review': 'info',
  rejected: 'danger', failed: 'danger', inactive: 'danger',
  no: 'muted',
};
export const statusTone = (value) => STATUS[String(value).toLowerCase()];

/** Columns rendered as status badges / monospace values, inferred from the header name. */
export const isBadgeColumn = (col) => /(^|_)(status|stage)$/i.test(col);
export const isMonoColumn = (col) =>
  /^id$|(^|_)(pan|pan_number|mobile|mobile_number|ifsc|boid|dp_id|client_?code|client_id|aadha+r(_no)?|pin_?code|otp|account_?(no|number))$/i.test(col);
