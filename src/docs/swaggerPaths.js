/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: SessionToken
 *       description: "Standard JWT session token for authenticated alumni and admins."
 *     apiClientToken:
 *       type: apiKey
 *       in: header
 *       name: x-api-token
 *       description: "External client token for AR applications and other university platforms."
 *   schemas:
 *     MessageResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *         data:
 *           nullable: true
 *
 * tags:
 *   - name: Auth
 *     description: User authentication, email verification, and password management.
 *   - name: Profile
 *     description: Alumni profile management including degrees, skills, and employment.
 *   - name: Bidding
 *     description: Blind bidding system for the "Alumni of the Day" featured slot.
 *   - name: Analytics
 *     description: University dashboard data for curriculum gaps, industry trends, and student success.
 *   - name: Featured
 *     description: Public and private endpoints for retrieving the featured alumnus.
 *   - name: Admin
 *     description: Administrative tools for system management, API client control, and manual jobs.
 *
 * # ==========================================
 * # GENERAL
 * # ==========================================
 *
 * /api/health:
 *   get:
 *     summary: API health check
 *     responses:
 *       200:
 *         description: Healthy
 *
 * # ==========================================
 * # AUTH SECTION
 * # ==========================================
 *
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new alumnus
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 10 }
 *     responses:
 *       201: { description: Registered }
 *
 * /api/auth/verify-email:
 *   get:
 *     tags: [Auth]
 *     summary: Verify email address
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Verified }
 *
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: User login
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       200: { description: Login successful }
 *
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: User logout
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Logged out }
 *
 * /api/auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Start password reset
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties: { email: { type: string } }
 *     responses:
 *       200: { description: Reset email sent }
 *
 * /api/auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Complete password reset
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, newPassword]
 *             properties:
 *               token: { type: string }
 *               newPassword: { type: string, minLength: 10 }
 *     responses:
 *       200: { description: Password updated }
 *
 * # ==========================================
 * # PROFILE SECTION
 * # ==========================================
 *
 * /api/profile/me:
 *   get:
 *     tags: [Profile]
 *     summary: Get my profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Profile data }
 *   put:
 *     tags: [Profile]
 *     summary: Update profile
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName: { type: string }
 *               lastName: { type: string }
 *               biography: { type: string }
 *               location: { type: string }
 *               linkedinUrl: { type: string }
 *     responses:
 *       200: { description: Profile updated }
 *
 * /api/profile/me/image:
 *   post:
 *     tags: [Profile]
 *     summary: Upload profile photo
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties: { image: { type: string, format: binary } }
 *     responses:
 *       200: { description: Photo uploaded }
 *   delete:
 *     tags: [Profile]
 *     summary: Delete profile photo
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Photo deleted }
 *
 * /api/profile/me/degrees:
 *   post:
 *     tags: [Profile]
 *     summary: Add degree
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, source_url, completion_date]
 *             properties:
 *               title: { type: string }
 *               source_url: { type: string }
 *               completion_date: { type: string, format: date }
 *     responses:
 *       201: { description: Degree added }
 *
 * /api/profile/me/certifications:
 *   post:
 *     tags: [Profile]
 *     summary: Add certification
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, source_url, completion_date]
 *             properties:
 *               title: { type: string }
 *               skills: { type: string }
 *               source_url: { type: string }
 *               completion_date: { type: string, format: date }
 *     responses:
 *       201: { description: Certification added }
 *
 * /api/profile/me/licences:
 *   post:
 *     tags: [Profile]
 *     summary: Add licence
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, source_url, completion_date]
 *             properties:
 *               title: { type: string }
 *               skills: { type: string }
 *               source_url: { type: string }
 *               completion_date: { type: string, format: date }
 *     responses:
 *       201: { description: Licence added }
 *
 * /api/profile/me/short-courses:
 *   post:
 *     tags: [Profile]
 *     summary: Add short course
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, source_url, completion_date]
 *             properties:
 *               title: { type: string }
 *               skills: { type: string }
 *               source_url: { type: string }
 *               completion_date: { type: string, format: date }
 *     responses:
 *       201: { description: Course added }
 *
 * /api/profile/me/employment:
 *   post:
 *     tags: [Profile]
 *     summary: Add employment
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [company_name, role_title, industry, start_date]
 *             properties:
 *               company_name: { type: string }
 *               role_title: { type: string }
 *               industry: { type: string }
 *               start_date: { type: string, format: date }
 *               end_date: { type: string, format: date }
 *     responses:
 *       201: { description: Employment added }
 *
 * /api/profile/me/{section}/{itemId}:
 *   put:
 *     tags: [Profile]
 *     summary: Edit profile item
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: section
 *         required: true
 *         schema: { type: string, enum: [degrees, certifications, licences, short-courses, employment] }
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object }
 *     responses:
 *       200: { description: Updated }
 *   delete:
 *     tags: [Profile]
 *     summary: Delete profile item
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: section
 *         required: true
 *         schema: { type: string, enum: [degrees, certifications, licences, short-courses, employment] }
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Deleted }
 *
 * # ==========================================
 * # BIDDING SECTION
 * # ==========================================
 *
 * /api/bids:
 *   post:
 *     tags: [Bidding]
 *     summary: Place a bid
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties: { amount: { type: number } }
 *     responses:
 *       201: { description: Placed }
 *
 * /api/bids/monthly-info:
 *   get:
 *     tags: [Bidding]
 *     summary: Get monthly limits
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Monthly info }
 *
 * /api/bids/active-bid:
 *   get:
 *     tags: [Bidding]
 *     summary: Get my active bid
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Active bid status }
 *
 * /api/bids/history:
 *   get:
 *     tags: [Bidding]
 *     summary: Get my bid history
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: History list }
 *
 * /api/bids/{id}:
 *   delete:
 *     tags: [Bidding]
 *     summary: Cancel a bid
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Cancelled }
 *
 * /api/bids/{id}/increase:
 *   put:
 *     tags: [Bidding]
 *     summary: Increase bid amount
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, required: [amount], properties: { amount: { type: number } } }
 *     responses:
 *       200: { description: Increased }
 *
 * /api/bids/{id}/status:
 *   get:
 *     tags: [Bidding]
 *     summary: Get blind bid status
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Status info }
 *
 * # ==========================================
 * # ANALYTICS SECTION
 * # ==========================================
 *
 * /api/analytics/dashboard:
 *   get:
 *     tags: [Analytics]
 *     summary: University Dashboard stats
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: programme
 *         schema: { type: string }
 *       - in: query
 *         name: year
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Dashboard data }
 *
 * /api/analytics/alumni:
 *   get:
 *     tags: [Analytics]
 *     summary: Filterable Alumni Directory
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: programme
 *         schema: { type: string }
 *       - in: query
 *         name: year
 *         schema: { type: integer }
 *       - in: query
 *         name: industry
 *         schema: { type: string }
 *     responses:
 *       200: { description: Alumni list }
 *
 * /api/analytics/featured-alumni:
 *   get:
 *     tags: [Analytics]
 *     summary: Get featured alumnus (Admin view)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Featured data }
 *
 * /api/analytics/run-scheduler:
 *   post:
 *     tags: [Analytics]
 *     summary: Manually run winner selection
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Scheduler triggered }
 *
 * # ==========================================
 * # FEATURED / PUBLIC
 * # ==========================================
 *
 * /api/featured/today:
 *   get:
 *     tags: [Featured]
 *     summary: Get featured alumnus of the day
 *     responses:
 *       200: { description: Profile data }
 *
 * /api/client/featured/today:
 *   get:
 *     tags: [Featured]
 *     summary: AR Client featured alumnus
 *     security: [{ apiClientToken: [] }]
 *     responses:
 *       200: { description: Profile data }
 *
 * # ==========================================
 * # ADMIN / SYSTEM
 * # ==========================================
 *
 * /api/clients:
 *   get:
 *     tags: [Admin]
 *     summary: List API clients
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Clients list }
 *   post:
 *     tags: [Admin]
 *     summary: Create API client
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, required: [name], properties: { name: { type: string } } }
 *     responses:
 *       201: { description: Client created }
 *
 * /api/clients/{id}/tokens:
 *   post:
 *     tags: [Admin]
 *     summary: Issue token for client
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       201: { description: Token issued }
 *
 * /api/clients/tokens/{tokenId}:
 *   delete:
 *     tags: [Admin]
 *     summary: Revoke client token
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Revoked }
 *
 * /api/admin/admins:
 *   post:
 *     tags: [Admin]
 *     summary: Create admin account
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, required: [email, password], properties: { email: { type: string }, password: { type: string } } }
 *     responses:
 *       201: { description: Admin created }
 *
 * /api/admin/stats/usage:
 *   get:
 *     tags: [Admin]
 *     summary: API usage analytics
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Usage stats }
 *
 * /api/admin/stats/logins:
 *   get:
 *     tags: [Admin]
 *     summary: Login trends
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Login stats }
 *
 * /api/admin/notifications:
 *   get:
 *     tags: [Admin]
 *     summary: List notifications
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: List }
 *
 * /api/admin/notifications/{id}/status:
 *   patch:
 *     tags: [Admin]
 *     summary: Update notification status
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Updated }
 */
