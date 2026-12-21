const bearerAuth = [{ bearerAuth: [] }];

function jsonBody(schema: Record<string, unknown>, required = true) {
  return {
    required,
    content: {
      'application/json': { schema },
    },
  };
}

function refBody(refName: string, required = true) {
  return jsonBody({ $ref: `#/components/schemas/${refName}` }, required);
}

function pathParam(name: string, description: string, example?: string) {
  return {
    name,
    in: 'path',
    required: true,
    description,
    schema: { type: 'string', ...(example ? { example } : {}) },
  };
}

function queryParam(name: string, description: string, example?: string) {
  return {
    name,
    in: 'query',
    required: false,
    description,
    schema: { type: 'string', ...(example ? { example } : {}) },
  };
}

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Matri-Jotno (মাতৃ যত্ন) API',
    version: '1.5.0',
    description:
      'Complete REST API documentation for **Jotno / Matri-Jotno (মাতৃ যত্ন)** — an open-source maternal mental health & postpartum depression (PPD) support companion built for the Aethermind Hackathon.\n\n' +
      '### How to Test Protected Endpoints\n' +
      '1. Call `POST /api/auth/register` or `POST /api/auth/login` to obtain a JWT `token`.\n' +
      '2. Click the **Authorize** button (top right) and paste your token.\n' +
      '3. Execute any Mother, Father, Doctor, Admin, Community, AI Chat, or Couple Game endpoint live.\n\n' +
      '### Privacy & Role Isolation\n' +
      '- Mother chats, journals, and screening answers are strictly private unless explicitly authorized.\n' +
      '- Admin endpoints verify doctor credentials and moderate public community reports with zero access to private mother health records.',
    contact: {
      name: 'Matri-Jotno Team',
      url: 'https://github.com/mahir-dev007/Jotno',
      email: 'support@matrijotno.org',
    },
    license: {
      name: 'GNU AGPLv3',
      url: 'https://github.com/mahir-dev007/Jotno/blob/main/LICENSE',
    },
  },
  servers: [
    {
      url: 'https://jotno-sigma.vercel.app',
      description: 'Production (Vercel Serverless + Supabase PostgreSQL)',
    },
    {
      url: 'http://localhost:4000',
      description: 'Local Development Server',
    },
  ],
  tags: [
    { name: 'System', description: 'API health, database mode, live AI status, and mobile app version manifest' },
    { name: 'Auth & Consents', description: 'Registration, login, JWT sessions, 4 clinician-recommended consents, profile, data export & erasure' },
    { name: 'Mother Mode & PHQ-9 Screening', description: 'PHQ-9 + Sections B–G (Q1–Q30) screening, mood, hydration, sleep, hobbies, appointments, safety plan & consent controls' },
    { name: 'Father Mode & Academy', description: 'Consent-gated partner dashboard, partner linking, daily checklist, Father Academy, kindness notes & rest-shift planner' },
    { name: 'Doctor Portal', description: 'BMDC verification status, authorized patient folders (full Q1–Q30 PHQ-9 view), clinical records & availability settings' },
    { name: 'Admin Governance', description: 'Doctor credential verification, public community moderation, announcements & CSV compliance audit logs' },
    { name: 'Community Circles', description: 'Role-isolated Motherhood Circle & Dad Community posts, likes, comments & safety reporting' },
    { name: 'Jotno AI Companion', description: 'Bilingual (EN/বাংলা) Gemini AI emotional companion with hard-coded crisis escalation guardrails' },
    { name: 'Couple Multiplayer Games', description: 'Live husband-wife multiplayer sync for Tic-Tac-Toe, Couple Trivia Sync & Co-op Love Story Builder' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Paste the JWT returned from /api/auth/login or /api/auth/register',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Validation error message' },
        },
      },
      RegisterRequest: {
        type: 'object',
        required: ['role', 'fullName', 'email', 'phone', 'address', 'bloodType', 'password', 'acceptedUserAgreement'],
        properties: {
          role: { type: 'string', enum: ['mother', 'father'], example: 'mother' },
          fullName: { type: 'string', example: 'Amina Rahman' },
          dob: { type: 'string', format: 'date', example: '1996-05-12' },
          phone: { type: 'string', example: '+8801711000011' },
          address: { type: 'string', example: 'Dhanmondi, Dhaka' },
          email: { type: 'string', format: 'email', example: 'amina@example.com' },
          bloodType: { type: 'string', example: 'O+' },
          password: { type: 'string', minLength: 8, example: 'StrongPass123' },
          confirmPassword: { type: 'string', example: 'StrongPass123' },
          acceptedUserAgreement: { type: 'boolean', example: true },
          policyVersion: { type: 'string', example: '1.0-MJ-2026' },
        },
      },
      RegisterDoctorRequest: {
        type: 'object',
        required: ['fullName', 'email', 'phone', 'specialization', 'password', 'acceptedUserAgreement'],
        properties: {
          fullName: { type: 'string', example: 'Dr. Farhana Rahman' },
          email: { type: 'string', format: 'email', example: 'doctor@example.com' },
          phone: { type: 'string', example: '+8801715000888' },
          specialization: { type: 'string', example: 'Psychiatrist' },
          isBmdcRegistered: { type: 'boolean', example: true },
          registrationNumber: { type: 'string', example: 'BMDC-A-54321' },
          yearsExperience: { type: 'integer', example: 7 },
          workplace: { type: 'string', example: 'Dhaka Medical College Hospital' },
          qualifications: { type: 'string', example: 'MBBS, FCPS (Psychiatry)' },
          password: { type: 'string', minLength: 8, example: 'DoctorPass123' },
          confirmPassword: { type: 'string', example: 'DoctorPass123' },
          acceptedUserAgreement: { type: 'boolean', example: true },
          policyVersion: { type: 'string', example: '1.0-MJ-2026' },
          documents: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                fileName: { type: 'string' },
              },
            },
          },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['identifier', 'password'],
        properties: {
          identifier: { type: 'string', description: 'Email or phone number', example: 'amina@example.com' },
          password: { type: 'string', example: 'StrongPass123' },
          expectedRole: { type: 'string', enum: ['mother', 'father', 'doctor', 'admin'] },
        },
      },
      ConsentsRequest: {
        type: 'object',
        required: ['consent1', 'consent2', 'consent3', 'consent4'],
        properties: {
          consent1: { type: 'boolean', description: 'Voluntary Information Submission', example: true },
          consent2: { type: 'boolean', description: 'Information Accuracy', example: true },
          consent3: { type: 'boolean', description: 'Privacy Awareness', example: true },
          consent4: { type: 'boolean', description: 'Data Usage Agreement', example: true },
          policyVersion: { type: 'string', example: '1.0-MJ-4C' },
        },
      },
      Phq9ScreeningRequest: {
        type: 'object',
        required: ['phq9Answers'],
        properties: {
          phq9Answers: {
            type: 'array',
            minItems: 9,
            maxItems: 9,
            description: 'Section A (PHQ-9 Q1–Q9) scores from 0 (Not at all) to 3 (Nearly every day). Q10–Q30 are excluded from PHQ-9 total.',
            items: { type: 'integer', minimum: 0, maximum: 3 },
            example: [1, 2, 1, 2, 0, 1, 1, 0, 0],
          },
          functionalDifficulty: {
            type: 'string',
            description: 'Section B (Q10) Functional Difficulty',
            enum: ['Not difficult at all', 'Somewhat difficult', 'Very difficult', 'Extremely difficult'],
            example: 'Somewhat difficult',
          },
          sections: {
            type: 'object',
            description: 'Sections B–G responses (Q10–Q30) including optional conditional fields q21Details, q24Specify, q27Details',
            example: {
              q10: 'Somewhat difficult',
              q11: 'No, never.',
              q15: 'No.',
              q28: '2–6 weeks.',
              q29: 'No.',
              q30: 'Yes.',
            },
          },
        },
      },
      MoodRequest: {
        type: 'object',
        required: ['mood'],
        properties: {
          mood: {
            type: 'string',
            enum: ['happy', 'calm', 'neutral', 'tired', 'sad', 'anxious', 'stressed', 'overwhelmed'],
            example: 'calm',
          },
          intensity: { type: 'integer', minimum: 1, maximum: 5, example: 3 },
          note: { type: 'string', example: 'Had a peaceful nap after lunch.' },
        },
      },
      ChatMessageRequest: {
        type: 'object',
        required: ['message'],
        properties: {
          message: { type: 'string', example: 'I feel exhausted today and cannot sleep even when the baby sleeps.' },
          lang: { type: 'string', enum: ['en', 'bn'], example: 'en' },
        },
      },
    },
  },
  paths: {
    // ==================== SYSTEM ====================
    '/api/health': {
      get: {
        tags: ['System'],
        summary: 'API health check, active database engine & live AI provider status',
        responses: {
          '200': {
            description: 'Healthy status payload (dbMode: postgres | sqlite, ai provider & model)',
          },
        },
      },
    },
    '/api/app/version': {
      get: {
        tags: ['System'],
        summary: 'Latest Android APK version manifest for in-app update checker',
        responses: {
          '200': { description: 'Latest version, versionCode, APK download URL & bilingual release notes' },
        },
      },
    },
    '/api/openapi.json': {
      get: {
        tags: ['System'],
        summary: 'Raw OpenAPI 3.0.3 JSON specification',
        responses: { '200': { description: 'OpenAPI JSON document' } },
      },
    },

    // ==================== AUTH & CONSENTS ====================
    '/api/auth/register': {
      post: {
        tags: ['Auth & Consents'],
        summary: 'Register a new Mother or Father account',
        requestBody: refBody('RegisterRequest'),
        responses: {
          '201': { description: 'Account created and JWT returned' },
          '400': { description: 'Validation error or policy agreement not accepted' },
          '409': { description: 'Email already registered' },
        },
      },
    },
    '/api/auth/register-doctor': {
      post: {
        tags: ['Auth & Consents'],
        summary: 'Register a Doctor / Mental Health Professional (pending BMDC verification)',
        requestBody: refBody('RegisterDoctorRequest'),
        responses: {
          '201': { description: 'Doctor registration submitted for admin verification' },
          '400': { description: 'Missing required fields or agreement not accepted' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth & Consents'],
        summary: 'Log in as Mother, Father, Doctor, or Admin',
        requestBody: refBody('LoginRequest'),
        responses: {
          '200': { description: 'Authenticated session with JWT, user profile & hasCompletedConsents flag' },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/api/auth/forgot-password': {
      post: {
        tags: ['Auth & Consents'],
        summary: 'Request a password reset code',
        requestBody: jsonBody({ type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } }),
        responses: { '200': { description: 'Reset code generated if account exists' } },
      },
    },
    '/api/auth/reset-password': {
      post: {
        tags: ['Auth & Consents'],
        summary: 'Reset password using a valid reset code',
        requestBody: jsonBody({
          type: 'object',
          required: ['resetCode', 'newPassword'],
          properties: { resetCode: { type: 'string' }, newPassword: { type: 'string', minLength: 8 } },
        }),
        responses: { '200': { description: 'Password updated' }, '400': { description: 'Invalid or expired reset code' } },
      },
    },
    '/api/auth/consents': {
      post: {
        tags: ['Auth & Consents'],
        security: bearerAuth,
        summary: 'Record the 4 clinician-recommended post-signup consents (Voluntary, Accuracy, Privacy, Data Usage)',
        requestBody: refBody('ConsentsRequest'),
        responses: {
          '201': { description: 'All 4 required consents saved and audited' },
          '400': { description: 'One or more required consents not acknowledged' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth & Consents'],
        security: bearerAuth,
        summary: 'Get authenticated user profile, doctor profile & screening status',
        responses: { '200': { description: 'Current user profile' }, '401': { description: 'Unauthorized' } },
      },
    },
    '/api/auth/profile': {
      patch: {
        tags: ['Auth & Consents'],
        security: bearerAuth,
        summary: 'Update user profile details, language, theme (light/dark), or compressed avatar photo',
        requestBody: jsonBody({
          type: 'object',
          properties: {
            fullName: { type: 'string' },
            phone: { type: 'string' },
            address: { type: 'string' },
            bloodType: { type: 'string' },
            preferredLang: { type: 'string', enum: ['en', 'bn'] },
            themeAccent: { type: 'string', enum: ['light', 'dark'] },
            avatarUrl: { type: 'string', description: 'Compressed JPEG data URL' },
          },
        }),
        responses: { '200': { description: 'Profile updated' } },
      },
    },
    '/api/auth/consent-record': {
      get: {
        tags: ['Auth & Consents'],
        security: bearerAuth,
        summary: 'Retrieve signed user consent records',
        responses: { '200': { description: 'Consent history list' } },
      },
    },
    '/api/auth/export-data': {
      get: {
        tags: ['Auth & Consents'],
        security: bearerAuth,
        summary: 'Export all personal & wellness data for the authenticated user (JSON data portability)',
        responses: { '200': { description: 'Complete user data export JSON' } },
      },
    },
    '/api/auth/account': {
      delete: {
        tags: ['Auth & Consents'],
        security: bearerAuth,
        summary: 'Permanently delete user account and cascade personal records (password required)',
        requestBody: jsonBody({ type: 'object', required: ['password'], properties: { password: { type: 'string' } } }),
        responses: { '200': { description: 'Account permanently deleted' }, '401': { description: 'Incorrect password' } },
      },
    },

    // ==================== MOTHER MODE & PHQ-9 SCREENING ====================
    '/api/mother/dashboard': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Get Mother Dashboard summary (counselling entitlement, latest mood, latest PHQ-9 screening, unread notifications)',
        responses: { '200': { description: 'Mother dashboard payload' } },
      },
    },
    '/api/mother/screening': {
      post: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Submit complete PHQ-9 (Q1–Q9) + Maternal Mental Health Screening (Sections B–G, Q10–Q30)',
        requestBody: refBody('Phq9ScreeningRequest'),
        responses: {
          '201': { description: 'Scored PHQ-9 (0–27), severity band, Q9 safety flag, Q15 further-assessment flag & Q25 safety flag' },
          '400': { description: 'All 9 PHQ-9 Section A questions must be answered' },
        },
      },
    },
    '/api/mother/screening/latest': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Get latest completed PHQ-9 + Sections B–G screening report',
        responses: { '200': { description: 'Latest formatted screening record or null' } },
      },
    },
    '/api/mother/screenings': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'List recent completed PHQ-9 screenings (up to 10)',
        responses: { '200': { description: 'Screening history list' } },
      },
    },
    '/api/mother/moods': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Get last 30 private mood check-ins',
        responses: { '200': { description: 'Mood entries list' } },
      },
      post: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Log a daily mood check-in (respects partner consent notification toggles)',
        requestBody: refBody('MoodRequest'),
        responses: { '201': { description: 'Mood entry saved' } },
      },
    },
    '/api/mother/hydration': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Get hydration sessions & total ml for a date (default today)',
        parameters: [queryParam('date', 'ISO date YYYY-MM-DD', '2026-12-21')],
        responses: { '200': { description: 'Hydration summary (2,000 ml goal)' } },
      },
      put: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Save completed hydration sessions for a date',
        requestBody: jsonBody({
          type: 'object',
          properties: {
            date: { type: 'string', example: '2026-12-21' },
            completedIds: { type: 'array', items: { type: 'string' }, example: ['morning', 'afternoon'] },
          },
        }),
        responses: { '200': { description: 'Updated hydration totals' } },
      },
    },
    '/api/mother/sleep': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Get last 14 sleep tracker logs',
        responses: { '200': { description: 'Sleep logs & 8-hour reference goal' } },
      },
      post: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Save a postpartum sleep entry',
        requestBody: jsonBody({
          type: 'object',
          required: ['bedtime', 'wakeTime', 'quality'],
          properties: {
            bedtime: { type: 'string', example: '23:00' },
            wakeTime: { type: 'string', example: '06:30' },
            wokeUpNight: { type: 'boolean', example: true },
            durationMinutes: { type: 'integer', example: 420 },
            quality: { type: 'string', example: 'Fair' },
            wakeFeeling: { type: 'string', example: 'Rested' },
          },
        }),
        responses: { '201': { description: 'Sleep log created' } },
      },
    },
    '/api/mother/hobbies': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'List private journaling, drawing, reading & knitting entries',
        parameters: [queryParam('type', 'Optional filter: journaling | drawing | reading | knitting')],
        responses: { '200': { description: 'Hobby entries list' } },
      },
      post: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Create a private journal, sketch pad drawing, reading, or knitting entry',
        requestBody: jsonBody({
          type: 'object',
          required: ['hobbyType'],
          properties: {
            hobbyType: { type: 'string', enum: ['journaling', 'drawing', 'reading', 'knitting'] },
            title: { type: 'string', example: 'Quiet Evening Reflection' },
            content: { type: 'string' },
            drawingDataUrl: { type: 'string' },
          },
        }),
        responses: { '201': { description: 'Hobby entry saved' } },
      },
    },
    '/api/mother/hobbies/{id}': {
      delete: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Delete an owned journal or hobby entry',
        parameters: [pathParam('id', 'Hobby entry ID')],
        responses: { '200': { description: 'Entry deleted' } },
      },
    },
    '/api/mother/counselling': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Get counselling entitlements, verified psychiatrists directory & mother appointments',
        responses: { '200': { description: 'Counselling dashboard data' } },
      },
    },
    '/api/mother/counselling/waitlist': {
      post: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Join priority waitlist for complimentary counselling sessions',
        responses: { '200': { description: 'Added to waitlist' } },
      },
    },
    '/api/mother/appointments': {
      post: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Create a consultation booking request with an approved doctor',
        requestBody: jsonBody({
          type: 'object',
          required: ['doctorId', 'scheduledDate', 'scheduledTime'],
          properties: {
            doctorId: { type: 'string' },
            scheduledDate: { type: 'string', example: '2026-12-22' },
            scheduledTime: { type: 'string', example: '11:00 AM' },
            mode: { type: 'string', enum: ['Online', 'In-person'] },
            notes: { type: 'string' },
            authorizeRecords: { type: 'boolean', default: true },
          },
        }),
        responses: { '201': { description: 'Booking request created (pending payment confirmation)' } },
      },
    },
    '/api/mother/appointments/{id}/confirm-payment': {
      post: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Accept terms & confirm payment to notify the doctor',
        parameters: [pathParam('id', 'Appointment ID')],
        requestBody: jsonBody({
          type: 'object',
          required: ['termsAccepted'],
          properties: {
            termsAccepted: { type: 'boolean', example: true },
            paymentMethod: { type: 'string', enum: ['bKash', 'Nagad', 'Card'], example: 'bKash' },
          },
        }),
        responses: { '200': { description: 'Appointment confirmed and doctor notified' } },
      },
    },
    '/api/mother/consent': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'View Mother privacy controls (Father link code, partner sharing toggles & doctor authorizations)',
        responses: { '200': { description: 'Partner link & doctor authorizations' } },
      },
    },
    '/api/mother/consent/partner': {
      patch: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Update granular Father Mode sharing toggles or revoke partner link instantly',
        requestBody: jsonBody({
          type: 'object',
          properties: {
            shareCurrentMood: { type: 'boolean' },
            shareWeeklyProgress: { type: 'boolean' },
            shareConcernAlerts: { type: 'boolean' },
            shareScreeningReport: { type: 'boolean' },
            shareAppointments: { type: 'boolean' },
            revokePartner: { type: 'boolean' },
          },
        }),
        responses: { '200': { description: 'Updated partner consent settings' } },
      },
    },
    '/api/mother/consent/doctor/{doctorId}': {
      patch: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Update or revoke a specific doctor’s access to screening & mood records',
        parameters: [pathParam('doctorId', 'Doctor user ID')],
        requestBody: jsonBody({
          type: 'object',
          properties: {
            allowScreening: { type: 'boolean' },
            allowMoodHistory: { type: 'boolean' },
            revoke: { type: 'boolean' },
          },
        }),
        responses: { '200': { description: 'Doctor authorization updated' } },
      },
    },
    '/api/mother/medical-records': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'View private clinical records, prescriptions & consultation notes written by authorized doctors',
        responses: { '200': { description: 'Clinical records list' } },
      },
    },
    '/api/mother/notifications': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'List Mother notifications',
        responses: { '200': { description: 'Notifications list' } },
      },
    },
    '/api/mother/notifications/read-all': {
      post: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Mark all Mother notifications as read',
        responses: { '200': { description: 'Marked as read' } },
      },
    },
    '/api/mother/safety-plan': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Get personal postpartum safety plan (trusted contacts, calming steps & warning signs)',
        responses: { '200': { description: 'Safety plan object' } },
      },
      put: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Save personal postpartum safety plan',
        requestBody: jsonBody({
          type: 'object',
          properties: {
            trustedContacts: { type: 'array', items: { type: 'object' } },
            calmingSteps: { type: 'array', items: { type: 'string' } },
            warningSigns: { type: 'string' },
          },
        }),
        responses: { '200': { description: 'Safety plan saved' } },
      },
    },
    '/api/mother/baby-logs': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'List gentle newborn care convenience logs (feeds, diapers, naps)',
        responses: { '200': { description: 'Baby care logs list' } },
      },
      post: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Log a newborn care entry',
        requestBody: jsonBody({
          type: 'object',
          required: ['logType'],
          properties: {
            logType: { type: 'string', enum: ['feed', 'diaper', 'nap', 'note'] },
            details: { type: 'string' },
            durationMinutes: { type: 'integer' },
          },
        }),
        responses: { '201': { description: 'Baby care log saved' } },
      },
    },
    '/api/mother/baby-logs/{id}': {
      delete: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Delete a newborn care log entry',
        parameters: [pathParam('id', 'Baby log ID')],
        responses: { '200': { description: 'Deleted' } },
      },
    },
    '/api/mother/breathing': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Get guided breathing exercise history',
        responses: { '200': { description: 'Breathing sessions list' } },
      },
      post: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Record a completed guided breathing session (4-4-6 or Box Breathing)',
        requestBody: jsonBody({
          type: 'object',
          properties: {
            technique: { type: 'string', example: '4-4-6 Calm Breathing' },
            durationSeconds: { type: 'integer', example: 120 },
            cyclesCompleted: { type: 'integer', example: 5 },
          },
        }),
        responses: { '201': { description: 'Breathing session recorded' } },
      },
    },
    '/api/mother/encouragements': {
      get: {
        tags: ['Mother Mode & PHQ-9 Screening'],
        security: bearerAuth,
        summary: 'Read one-way kindness & encouragement notes sent by linked partner',
        responses: { '200': { description: 'Partner kindness notes list' } },
      },
    },

    // ==================== FATHER MODE & ACADEMY ====================
    '/api/father/dashboard': {
      get: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'Get Father Dashboard (consent-gated partner summary, daily checklist & Father Academy progress)',
        responses: { '200': { description: 'Father dashboard data' } },
      },
    },
    '/api/father/link-partner': {
      post: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'Link Father account to Mother using her private partner link code',
        requestBody: jsonBody({ type: 'object', required: ['linkCode'], properties: { linkCode: { type: 'string', example: 'MJ-AB12CD' } } }),
        responses: { '200': { description: 'Partner linked' }, '404': { description: 'Invalid link code' } },
      },
    },
    '/api/father/checklist': {
      put: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'Save today’s "How to Help Today" checklist items',
        requestBody: jsonBody({ type: 'object', required: ['items'], properties: { items: { type: 'array', items: { type: 'object' } } } }),
        responses: { '200': { description: 'Checklist saved' } },
      },
    },
    '/api/father/academy/progress': {
      post: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'Save Father Academy micro-course lesson completion or quiz result',
        requestBody: jsonBody({
          type: 'object',
          properties: {
            lessonId: { type: 'string', example: 'lesson-1' },
            quizScore: { type: 'integer' },
            quizPassed: { type: 'boolean' },
          },
        }),
        responses: { '200': { description: 'Academy progress saved' } },
      },
    },
    '/api/father/counselling': {
      get: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'List verified psychiatrists directory for family guidance',
        responses: { '200': { description: 'Psychiatrists list' } },
      },
    },
    '/api/father/notifications': {
      get: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'List Father notifications',
        responses: { '200': { description: 'Notifications list' } },
      },
    },
    '/api/father/notifications/read-all': {
      post: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'Mark all Father notifications as read',
        responses: { '200': { description: 'Marked as read' } },
      },
    },
    '/api/father/encouragements': {
      get: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'List sent one-way kindness notes',
        responses: { '200': { description: 'Encouragement notes list' } },
      },
      post: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'Send a warm one-way kindness note to linked mother',
        requestBody: jsonBody({ type: 'object', required: ['message'], properties: { message: { type: 'string' } } }),
        responses: { '201': { description: 'Kindness note delivered' } },
      },
    },
    '/api/father/rest-shifts': {
      get: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'List Night-Shift & Protected Rest Planner blocks',
        responses: { '200': { description: 'Rest shifts list' } },
      },
      post: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'Create a protected rest shift for the mother',
        requestBody: jsonBody({
          type: 'object',
          required: ['shiftLabel', 'startTime', 'endTime'],
          properties: {
            shiftLabel: { type: 'string', example: 'Night Feed Coverage' },
            startTime: { type: 'string', example: '11:00 PM' },
            endTime: { type: 'string', example: '03:00 AM' },
            notes: { type: 'string' },
          },
        }),
        responses: { '201': { description: 'Rest shift created' } },
      },
    },
    '/api/father/rest-shifts/{id}': {
      patch: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'Toggle or update a rest shift',
        parameters: [pathParam('id', 'Rest shift ID')],
        responses: { '200': { description: 'Rest shift updated' } },
      },
      delete: {
        tags: ['Father Mode & Academy'],
        security: bearerAuth,
        summary: 'Delete a rest shift',
        parameters: [pathParam('id', 'Rest shift ID')],
        responses: { '200': { description: 'Rest shift deleted' } },
      },
    },

    // ==================== DOCTOR PORTAL ====================
    '/api/doctor/status': {
      get: {
        tags: ['Doctor Portal'],
        security: bearerAuth,
        summary: 'Check doctor BMDC verification status (pending / approved / rejected)',
        responses: { '200': { description: 'Doctor verification profile' } },
      },
    },
    '/api/doctor/dashboard': {
      get: {
        tags: ['Doctor Portal'],
        security: bearerAuth,
        summary: 'Approved Doctor Portal dashboard KPIs, confirmed appointments & notifications',
        responses: { '200': { description: 'Doctor dashboard data' }, '403': { description: 'Doctor not yet verified' } },
      },
    },
    '/api/doctor/patients': {
      get: {
        tags: ['Doctor Portal'],
        security: bearerAuth,
        summary: 'List mothers who have actively authorized this doctor',
        responses: { '200': { description: 'Authorized patients list' } },
      },
    },
    '/api/doctor/patients/{motherId}/folder': {
      get: {
        tags: ['Doctor Portal'],
        security: bearerAuth,
        summary: 'Open an authorized patient folder (PHQ-9 Q1–Q9, Q10 functional difficulty, Sections C–G Q11–Q30, Q9/Q15 flags, mood & records)',
        parameters: [pathParam('motherId', 'Authorized Mother user ID')],
        responses: { '200': { description: 'Authorized clinical folder' }, '403': { description: 'Not authorized for this patient' } },
      },
    },
    '/api/doctor/patients/{motherId}/records': {
      post: {
        tags: ['Doctor Portal'],
        security: bearerAuth,
        summary: 'Add a clinical record (diagnosis, prescription, consultation_note, feedback, or follow_up)',
        parameters: [pathParam('motherId', 'Authorized Mother user ID')],
        requestBody: jsonBody({
          type: 'object',
          required: ['recordType', 'title'],
          properties: {
            recordType: { type: 'string', enum: ['diagnosis', 'prescription', 'consultation_note', 'feedback', 'follow_up'] },
            title: { type: 'string' },
            details: { type: 'object' },
          },
        }),
        responses: { '201': { description: 'Clinical record saved & patient notified' } },
      },
    },
    '/api/doctor/appointments/{id}': {
      patch: {
        tags: ['Doctor Portal'],
        security: bearerAuth,
        summary: 'Update confirmed appointment status (confirmed / completed / cancelled)',
        parameters: [pathParam('id', 'Appointment ID')],
        requestBody: jsonBody({ type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['confirmed', 'completed', 'cancelled'] } } }),
        responses: { '200': { description: 'Appointment status updated' } },
      },
    },
    '/api/doctor/records/{recordId}': {
      patch: {
        tags: ['Doctor Portal'],
        security: bearerAuth,
        summary: 'Update an existing clinical record authored by this doctor',
        parameters: [pathParam('recordId', 'Clinical record ID')],
        responses: { '200': { description: 'Clinical record updated' } },
      },
    },
    '/api/doctor/patients/{motherId}/follow-up-reminder': {
      post: {
        tags: ['Doctor Portal'],
        security: bearerAuth,
        summary: 'Send a gentle follow-up check-in reminder notification to an authorized patient',
        parameters: [pathParam('motherId', 'Authorized Mother user ID')],
        requestBody: jsonBody({ type: 'object', properties: { suggestedDate: { type: 'string', example: '2026-12-28' } } }, false),
        responses: { '200': { description: 'Reminder sent' } },
      },
    },
    '/api/doctor/follow-ups': {
      get: {
        tags: ['Doctor Portal'],
        security: bearerAuth,
        summary: 'List recent doctor follow-up plans & feedback items',
        responses: { '200': { description: 'Follow-ups list' } },
      },
    },
    '/api/doctor/settings': {
      get: {
        tags: ['Doctor Portal'],
        security: bearerAuth,
        summary: 'Get doctor fee, consultation mode, bio & availability slots',
        responses: { '200': { description: 'Doctor settings' } },
      },
      patch: {
        tags: ['Doctor Portal'],
        security: bearerAuth,
        summary: 'Update doctor fee, workplace, bio, available days, slots & accepting status',
        responses: { '200': { description: 'Doctor settings saved' } },
      },
    },

    // ==================== ADMIN GOVERNANCE ====================
    '/api/admin/overview': {
      get: {
        tags: ['Admin Governance'],
        security: bearerAuth,
        summary: 'Aggregate platform governance counts & recent audit logs (zero access to private mother health records)',
        responses: { '200': { description: 'Admin governance overview' } },
      },
    },
    '/api/admin/doctors': {
      get: {
        tags: ['Admin Governance'],
        security: bearerAuth,
        summary: 'List pending, approved & rejected doctor verification applications',
        responses: { '200': { description: 'Doctor applications list' } },
      },
    },
    '/api/admin/doctors/{userId}/verify': {
      patch: {
        tags: ['Admin Governance'],
        security: bearerAuth,
        summary: 'Approve or reject a doctor credential application',
        parameters: [pathParam('userId', 'Doctor user ID')],
        requestBody: jsonBody({
          type: 'object',
          required: ['status'],
          properties: { status: { type: 'string', enum: ['approved', 'rejected'] }, reviewNotes: { type: 'string' } },
        }),
        responses: { '200': { description: 'Verification status updated' } },
      },
    },
    '/api/admin/reports': {
      get: {
        tags: ['Admin Governance'],
        security: bearerAuth,
        summary: 'List reported public community posts for safety moderation',
        responses: { '200': { description: 'Community safety reports list' } },
      },
    },
    '/api/admin/reports/{reportId}': {
      patch: {
        tags: ['Admin Governance'],
        security: bearerAuth,
        summary: 'Resolve or dismiss a community report (optionally hide post)',
        parameters: [pathParam('reportId', 'Report ID')],
        requestBody: jsonBody({
          type: 'object',
          required: ['action'],
          properties: { action: { type: 'string', enum: ['dismiss', 'hide_post'] } },
        }),
        responses: { '200': { description: 'Report moderated' } },
      },
    },
    '/api/admin/broadcast': {
      post: {
        tags: ['Admin Governance'],
        security: bearerAuth,
        summary: 'Broadcast an educational or safety announcement notification by role',
        requestBody: jsonBody({
          type: 'object',
          required: ['title', 'body'],
          properties: {
            title: { type: 'string' },
            body: { type: 'string' },
            targetRole: { type: 'string', enum: ['all', 'mother', 'father', 'doctor'] },
          },
        }),
        responses: { '201': { description: 'Announcement broadcast sent' } },
      },
    },
    '/api/admin/audit-logs/csv': {
      get: {
        tags: ['Admin Governance'],
        security: bearerAuth,
        summary: 'Download compliance & security access audit logs as CSV',
        responses: { '200': { description: 'text/csv audit log export' } },
      },
    },

    // ==================== COMMUNITY CIRCLES ====================
    '/api/community/{circle}': {
      get: {
        tags: ['Community Circles'],
        security: bearerAuth,
        summary: 'List posts & comments for Motherhood Circle (mother) or Dad Community (father) — strictly role-isolated',
        parameters: [pathParam('circle', 'Circle name: mother or father', 'mother')],
        responses: { '200': { description: 'Posts with comments and likes' }, '403': { description: 'Cross-circle access forbidden' } },
      },
      post: {
        tags: ['Community Circles'],
        security: bearerAuth,
        summary: 'Create a post in the user’s circle (supports anonymous posting)',
        parameters: [pathParam('circle', 'Circle name: mother or father', 'mother')],
        requestBody: jsonBody({
          type: 'object',
          required: ['content'],
          properties: {
            category: { type: 'string', example: 'Support' },
            content: { type: 'string', example: 'Sending encouragement to all new moms tonight!' },
            isAnonymous: { type: 'boolean', example: true },
          },
        }),
        responses: { '201': { description: 'Post published' } },
      },
    },
    '/api/community/posts/{postId}': {
      delete: {
        tags: ['Community Circles'],
        security: bearerAuth,
        summary: 'Delete a community post owned by the current user',
        parameters: [pathParam('postId', 'Post ID')],
        responses: { '200': { description: 'Post deleted' } },
      },
    },
    '/api/community/posts/{postId}/like': {
      post: {
        tags: ['Community Circles'],
        security: bearerAuth,
        summary: 'Toggle supportive like on a community post',
        parameters: [pathParam('postId', 'Post ID')],
        responses: { '200': { description: 'Like toggled' } },
      },
    },
    '/api/community/posts/{postId}/comments': {
      post: {
        tags: ['Community Circles'],
        security: bearerAuth,
        summary: 'Add a supportive comment to a community post',
        parameters: [pathParam('postId', 'Post ID')],
        requestBody: jsonBody({ type: 'object', required: ['content'], properties: { content: { type: 'string' }, isAnonymous: { type: 'boolean' } } }),
        responses: { '201': { description: 'Comment added' } },
      },
    },
    '/api/community/comments/{commentId}': {
      delete: {
        tags: ['Community Circles'],
        security: bearerAuth,
        summary: 'Delete an owned community comment',
        parameters: [pathParam('commentId', 'Comment ID')],
        responses: { '200': { description: 'Comment deleted' } },
      },
    },
    '/api/community/posts/{postId}/report': {
      post: {
        tags: ['Community Circles'],
        security: bearerAuth,
        summary: 'Report an unsafe community post for admin moderation',
        parameters: [pathParam('postId', 'Post ID')],
        requestBody: jsonBody({ type: 'object', properties: { reason: { type: 'string' } } }),
        responses: { '201': { description: 'Report submitted' } },
      },
    },

    // ==================== JOTNO AI COMPANION ====================
    '/api/chat/status': {
      get: {
        tags: ['Jotno AI Companion'],
        security: bearerAuth,
        summary: 'Check active AI provider (Google Gemini / Ollama / Fallback) and model name',
        responses: { '200': { description: 'AI provider status' } },
      },
    },
    '/api/chat/history': {
      get: {
        tags: ['Jotno AI Companion'],
        security: bearerAuth,
        summary: 'Retrieve strictly private AI conversation history for the authenticated user',
        responses: { '200': { description: 'Private chat messages list' } },
      },
      delete: {
        tags: ['Jotno AI Companion'],
        security: bearerAuth,
        summary: 'Clear private AI chat history',
        responses: { '200': { description: 'Chat history cleared' } },
      },
    },
    '/api/chat/message': {
      post: {
        tags: ['Jotno AI Companion'],
        security: bearerAuth,
        summary: 'Send a message to Matri-Jotno AI Companion (non-diagnostic + hard-coded crisis escalation)',
        requestBody: refBody('ChatMessageRequest'),
        responses: {
          '201': { description: 'Empathetic AI reply, provider metadata, crisisFlagged boolean & quick app actions' },
        },
      },
    },

    // ==================== COUPLE MULTIPLAYER GAMES ====================
    '/api/games/couple': {
      get: {
        tags: ['Couple Multiplayer Games'],
        security: bearerAuth,
        summary: 'Fetch live synchronized Couple Multiplayer game state (Tic-Tac-Toe, Couple Trivia Sync, Co-op Love Story)',
        responses: { '200': { description: 'Couple link status & live game states' } },
      },
    },
    '/api/games/couple/tictactoe/move': {
      post: {
        tags: ['Couple Multiplayer Games'],
        security: bearerAuth,
        summary: 'Play a Tic-Tac-Toe cell (0–8) synced live between Mother & Father phones',
        requestBody: jsonBody({ type: 'object', required: ['cell'], properties: { cell: { type: 'integer', minimum: 0, maximum: 8 } } }),
        responses: { '200': { description: 'Updated Tic-Tac-Toe board state' } },
      },
    },
    '/api/games/couple/tictactoe/reset': {
      post: {
        tags: ['Couple Multiplayer Games'],
        security: bearerAuth,
        summary: 'Start a fresh Couple Tic-Tac-Toe round',
        responses: { '200': { description: 'Reset board state' } },
      },
    },
    '/api/games/couple/trivia/answer': {
      post: {
        tags: ['Couple Multiplayer Games'],
        security: bearerAuth,
        summary: 'Submit secret Couple Trivia Sync answer (masked until both partners answer)',
        requestBody: jsonBody({ type: 'object', required: ['answerIndex'], properties: { answerIndex: { type: 'integer', minimum: 0, maximum: 3 } } }),
        responses: { '200': { description: 'Updated trivia round (revealed once both answer)' } },
      },
    },
    '/api/games/couple/trivia/next': {
      post: {
        tags: ['Couple Multiplayer Games'],
        security: bearerAuth,
        summary: 'Advance to the next Couple Trivia Sync prompt',
        responses: { '200': { description: 'Next trivia round state' } },
      },
    },
    '/api/games/couple/story/add': {
      post: {
        tags: ['Couple Multiplayer Games'],
        security: bearerAuth,
        summary: 'Append the next line in Co-op Love Story Builder',
        requestBody: jsonBody({ type: 'object', required: ['line'], properties: { line: { type: 'string', example: 'Then the baby smiled right as the rain started!' } } }),
        responses: { '200': { description: 'Updated co-op story lines' } },
      },
    },
    '/api/games/couple/story/reset': {
      post: {
        tags: ['Couple Multiplayer Games'],
        security: bearerAuth,
        summary: 'Start a new Co-op Love Story prompt',
        responses: { '200': { description: 'Fresh story state' } },
      },
    },
  },
};

export function renderSwaggerHtml(specUrl = '/api/openapi.json'): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Matri-Jotno (মাতৃ যত্ন) · Swagger API Docs</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.18.2/swagger-ui.css" />
  <style>
    body { margin: 0; background: #faf6ff; font-family: system-ui, -apple-system, sans-serif; }
    .mj-swagger-banner {
      background: linear-gradient(135deg, #240E47 0%, #5E2B97 60%, #7A4C9E 100%);
      color: #ffffff;
      padding: 16px 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      box-shadow: 0 4px 20px rgba(36, 14, 71, 0.22);
    }
    .mj-swagger-banner h1 { margin: 0; font-size: 18px; font-weight: 800; letter-spacing: 0.01em; }
    .mj-swagger-banner p { margin: 3px 0 0; font-size: 12px; color: #e9d5ff; }
    .mj-swagger-links { display: flex; gap: 10px; flex-wrap: wrap; }
    .mj-swagger-links a {
      color: #240E47;
      background: #f4eaff;
      text-decoration: none;
      padding: 7px 14px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
    }
    .mj-swagger-links a:hover { background: #ffffff; }
    .swagger-ui .topbar { display: none; }
    .swagger-ui .info .title { color: #240E47; }
    .swagger-ui .btn.authorize { border-color: #5E2B97; color: #5E2B97; }
    .swagger-ui .btn.authorize svg { fill: #5E2B97; }
  </style>
</head>
<body>
  <div class="mj-swagger-banner">
    <div>
      <h1>Matri-Jotno (মাতৃ যত্ন) — Interactive Swagger API Explorer</h1>
      <p>OpenAPI 3.0.3 · Express + Supabase PostgreSQL + Google Gemini AI · Aethermind Hackathon</p>
    </div>
    <div class="mj-swagger-links">
      <a href="/">Open Matri-Jotno App</a>
      <a href="${specUrl}" target="_blank" rel="noreferrer">Download OpenAPI JSON</a>
    </div>
  </div>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.18.2/swagger-ui-bundle.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.18.2/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = function () {
      window.ui = SwaggerUIBundle({
        url: ${JSON.stringify(specUrl)},
        dom_id: '#swagger-ui',
        deepLinking: true,
        persistAuthorization: true,
        docExpansion: 'list',
        filter: true,
        tryItOutEnabled: true,
        presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
        layout: 'BaseLayout'
      });
    };
  </script>
</body>
</html>`;
}
