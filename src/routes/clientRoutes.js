const express = require('express');
const clientController = require('../controllers/clientController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { requireBody, requireParamInt } = require('../middleware/validateRequest');

const router = express.Router();

router.use(requireAuth, requireRole('admin'));
router.get('/', clientController.listClients);
router.post('/', requireBody(['name']), clientController.createClient);
router.post('/:id/tokens', requireParamInt('id'), clientController.issueToken);
router.delete('/tokens/:tokenId', requireParamInt('tokenId'), clientController.revokeToken);

module.exports = router;
