const toJakartaDateStr = (dateObj = new Date()) => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dateObj);
};

const isValidCalendarDate = (dateStr) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

const validateDateMiddleware = (req, res, next) => {
  const now = new Date();
  const maxDate = toJakartaDateStr(now); // Batas maksimal: HARI INI

  // Batas minimal: 30 hari terakhir (jika ingin hanya hari ini saja, ganti baris ini menjadi: const minDate = maxDate;)
  const pastLimit = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const minDate = toJakartaDateStr(pastLimit);

  const requestedDate = req.query.tanggal ? String(req.query.tanggal).trim() : '';
  let selectedDate = maxDate;
  let dateWarning = '';

  if (requestedDate) {
    if (!isValidCalendarDate(requestedDate)) {
      dateWarning = 'Format tanggal tidak valid. Sistem mengembalikan ke tanggal hari ini.';
    } else if (requestedDate > maxDate) {
      dateWarning = 'Tanggal tidak boleh melebihi hari ini.';
    } else if (requestedDate < minDate) {
      dateWarning = `Tanggal terlalu lama (batas paling awal: ${minDate}).`;
    } else {
      selectedDate = requestedDate;
    }
  }

  res.locals.selectedDate = selectedDate;
  res.locals.minDate = minDate;
  res.locals.maxDate = maxDate;
  res.locals.dateWarning = dateWarning;

  next();
};

module.exports = validateDateMiddleware;