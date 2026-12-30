export const ok = (res, data = null, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, data, message });

export const created = (res, data = null, message = 'Created') =>
  ok(res, data, message, 201);

export const fail = (res, message = 'Something went wrong', status = 400, data = null) =>
  res.status(status).json({ success: false, data, message });
