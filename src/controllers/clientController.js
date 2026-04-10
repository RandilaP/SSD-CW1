const { created, ok } = require('../lib/response');
const { randomToken } = require('../lib/tokens');
const clientModel = require('../models/clientModel');

async function createClient(req, res, next) {
  try {
    const { name } = req.body;
    if (!name) {
      throw Object.assign(new Error('name is required'), { status: 400 });
    }

    const clientId = await clientModel.createClient(name);
    return created(res, { clientId }, 'API client created');
  } catch (error) {
    return next(error);
  }
}

async function issueToken(req, res, next) {
  try {
    const clientId = Number(req.params.id);
    const token = randomToken();
    const scope = req.body.scope || 'featured:read';
    const tokenId = await clientModel.createToken(clientId, token, req.body.label || null, scope);
    return created(res, { tokenId, token, scope }, 'Client token issued');
  } catch (error) {
    return next(error);
  }
}

async function revokeToken(req, res, next) {
  try {
    await clientModel.revokeToken(Number(req.params.tokenId));
    return ok(res, null, 'Token revoked');
  } catch (error) {
    return next(error);
  }
}

async function listClients(req, res, next) {
  try {
    const clients = await clientModel.listClients();
    return ok(res, clients);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createClient,
  issueToken,
  revokeToken,
  listClients
};
