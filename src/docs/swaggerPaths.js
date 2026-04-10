/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: SessionToken
 *     apiClientToken:
 *       type: apiKey
 *       in: header
 *       name: x-api-token
 *   schemas:
 *     MessageResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *         data:
 *           nullable: true
 *
 * /api/health:
 *   get:
 *     summary: API health check
 *     responses:
 *       200:
 *         description: Healthy
 *
 * /api/auth/register:
 *   post:
 *     summary: Register alumnus with university email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 10
 *     responses:
 *       201:
 *         description: Registered
 *       400:
 *         description: Validation error
 *
 * /api/auth/verify-email:
 *   get:
 *     summary: Verify email by token
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Email verified
 *
 * /api/auth/login:
 *   post:
 *     summary: Login and get session bearer token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 *
 * /api/auth/logout:
 *   post:
 *     summary: Logout and revoke current session
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 *
 * /api/auth/forgot-password:
 *   post:
 *     summary: Start password reset flow
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Reset flow started
 *
 * /api/auth/reset-password:
 *   post:
 *     summary: Reset password using reset token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, newPassword]
 *             properties:
 *               token:
 *                 type: string
 *               newPassword:
 *                 type: string
 *                 minLength: 10
 *     responses:
 *       200:
 *         description: Password reset complete
 *
 * /api/profile/me:
 *   get:
 *     summary: Get current alumnus profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile returned
 *   put:
 *     summary: Create or update current alumnus profile
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               biography:
 *                 type: string
 *               linkedinUrl:
 *                 type: string
 *                 format: uri
 *     responses:
 *       200:
 *         description: Profile saved
 *
 * /api/profile/me/image:
 *   post:
 *     summary: Upload profile image
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [image]
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Image uploaded
 *   delete:
 *     summary: Delete profile image
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Image removed
 *
 * /api/profile/me/degrees:
 *   post:
 *     summary: Add degree record
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, source_url, completion_date]
 *             properties:
 *               title:
 *                 type: string
 *               source_url:
 *                 type: string
 *                 format: uri
 *               completion_date:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Degree created
 *
 * /api/profile/me/certifications:
 *   post:
 *     summary: Add certification record
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, source_url, completion_date]
 *             properties:
 *               title:
 *                 type: string
 *               source_url:
 *                 type: string
 *                 format: uri
 *               completion_date:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Certification created
 *
 * /api/profile/me/licences:
 *   post:
 *     summary: Add licence record
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, source_url, completion_date]
 *             properties:
 *               title:
 *                 type: string
 *               source_url:
 *                 type: string
 *                 format: uri
 *               completion_date:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Licence created
 *
 * /api/profile/me/short-courses:
 *   post:
 *     summary: Add short course record
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, source_url, completion_date]
 *             properties:
 *               title:
 *                 type: string
 *               source_url:
 *                 type: string
 *                 format: uri
 *               completion_date:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Short course created
 *
 * /api/profile/me/employment:
 *   post:
 *     summary: Add employment history record
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [company_name, role_title, start_date]
 *             properties:
 *               company_name:
 *                 type: string
 *               role_title:
 *                 type: string
 *               start_date:
 *                 type: string
 *                 format: date
 *               end_date:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Employment created
 *
 * /api/profile/me/{section}/{itemId}:
 *   put:
 *     summary: Edit profile item by section and ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: section
 *         required: true
 *         schema:
 *           type: string
 *           enum: [degrees, certifications, licences, short-courses, employment]
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Profile item updated
 *   delete:
 *     summary: Delete profile item by section and ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: section
 *         required: true
 *         schema:
 *           type: string
 *           enum: [degrees, certifications, licences, short-courses, employment]
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Profile item deleted
 *
 * /api/bids:
 *   post:
 *     summary: Place blind bid for current day
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount:
 *                 type: number
 *                 format: float
 *     responses:
 *       201:
 *         description: Bid created
 *
 * /api/bids/{id}/increase:
 *   put:
 *     summary: Increase existing bid amount only
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount:
 *                 type: number
 *                 format: float
 *     responses:
 *       200:
 *         description: Bid increased
 *
 * /api/bids/{id}/status:
 *   get:
 *     summary: Get blind bid feedback (WINNING/LOSING)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Feedback returned
 *
 * /api/featured/today:
 *   get:
 *     summary: Get today's featured alumnus
 *     responses:
 *       200:
 *         description: Featured alumnus data
 *
 * /api/clients:
 *   get:
 *     summary: List registered API clients (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Clients listed
 *   post:
 *     summary: Create API client (admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Client created
 *
 * /api/admin/admins:
 *   post:
 *     summary: Create admin account (admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 10
 *     responses:
 *       201:
 *         description: Admin account created
 *
 * /api/clients/{id}/tokens:
 *   post:
 *     summary: Issue client access token (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               label:
 *                 type: string
 *               scope:
 *                 type: string
 *                 example: featured:read
 *     responses:
 *       201:
 *         description: Token issued
 *
 * /api/clients/tokens/{tokenId}:
 *   delete:
 *     summary: Revoke client token (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Token revoked
 *
 * /api/client/featured/today:
 *   get:
 *     summary: AR client endpoint for featured alumnus
 *     security:
 *       - apiClientToken: []
 *     responses:
 *       200:
 *         description: Featured alumnus data
 *
 * /api/admin/stats/usage:
 *   get:
 *     summary: Usage analytics by endpoint and client (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Usage analytics
 *
 * /api/admin/stats/logins:
 *   get:
 *     summary: Login statistics timeline (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Login statistics
 *
 * /api/admin/notifications:
 *   get:
 *     summary: List notification outbox records (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, SENT, FAILED]
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Notification list
 *
 * /api/admin/notifications/{id}/status:
 *   patch:
 *     summary: Update notification status (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, SENT, FAILED]
 *     responses:
 *       200:
 *         description: Notification status updated
 *
 * /api/admin/jobs/select-winner:
 *   post:
 *     summary: Manually run winner selection (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Winner job executed
 *
 * /api/admin/jobs/activate-featured:
 *   post:
 *     summary: Manually activate today's featured profile (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Activation job executed
 */
