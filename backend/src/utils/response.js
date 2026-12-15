function success(res, data = null, message = 'Berhasil.', meta = null) {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(200).json(body);
}

function created(res, data = null, message = 'Data berhasil dibuat.') {
  return res.status(201).json({ success: true, message, data });
}

function noContent(res, message = 'Data berhasil dihapus.') {
  return res.status(200).json({ success: true, message, data: null });
}

module.exports = { success, created, noContent };
