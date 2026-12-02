const validateChatInput = require('../../../middlewares/validateChatInput');
const { validChatPayload, invalidChatPayload } = require('../../fixtures/products');

describe('Unit Test - Middleware validateChatInput', () => {
  it('harus memanggil next() jika menuName, platform, dan tone lengkap', () => {
    const req = { body: validChatPayload };
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    const next = vi.fn();

    validateChatInput(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('harus mengembalikan status 400 jika input kosong / tidak lengkap', () => {
    const req = { body: invalidChatPayload };
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    const next = vi.fn();

    validateChatInput(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'Data promosi (Menu, Platform, Tone) tidak lengkap.',
    });
  });
});