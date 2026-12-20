export interface PolicySubSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  closing?: string[];
}

export interface PolicySection {
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  closing?: string[];
  subsections?: PolicySubSection[];
}

export const POLICY_META = {
  version: '1.0',
  effectiveDate: 'December 20, 2026',
  lastUpdated: 'December 20, 2026',
  platform: 'Matri-Jotno',
  contactEmail: 'support@matrijotno.org',
  privacyEmail: 'privacy@matrijotno.org',
  country: 'Bangladesh',
};

export const PRIVACY_POLICY_SECTIONS: PolicySection[] = [
  {
    id: 'pp-1',
    heading: '1. INTRODUCTION',
    paragraphs: [
      'Matri-Jotno is a maternal mental health support platform designed to promote awareness, emotional well-being, education and access to professional support for mothers experiencing postpartum depression (PPD) and other maternal mental health challenges.',
      'We understand that personal information, particularly mental health and medical information, is highly sensitive. We are committed to respecting the privacy, dignity, autonomy and confidentiality of every individual using our platform.',
      'This Privacy Policy explains how Matri-Jotno collects, uses, stores, processes, shares and protects personal information when individuals access or use our services.',
      'By creating an account or using Matri-Jotno, users acknowledge that they have been provided with this Privacy Policy. Where consent is legally required, we will obtain it separately and appropriately.',
    ],
  },
  {
    id: 'pp-2',
    heading: '2. SCOPE OF THIS POLICY',
    paragraphs: ['This Privacy Policy applies to:'],
    bullets: [
      'Mothers using Matri-Jotno.',
      'Fathers or partners using Father Mode.',
      'Doctors, psychiatrists and other authorized healthcare professionals.',
      'Individuals accessing educational resources and screening services.',
      'Individuals using consultation, appointment or payment features.',
      "Visitors accessing the platform's website or digital services, where applicable.",
    ],
    closing: [
      'This policy covers information collected through account registration, screening questionnaires, mood tracking, chatbot interactions, consultation services, medical records and other platform features.',
    ],
  },
  {
    id: 'pp-3',
    heading: '3. INFORMATION WE COLLECT',
    paragraphs: [
      'Matri-Jotno may collect the following categories of information, depending on the features a user chooses to access.',
    ],
    subsections: [
      {
        title: '3.1 Personal Identification Information',
        paragraphs: ['This may include:'],
        bullets: [
          'Full name.',
          'Age or date of birth.',
          'Email address.',
          'Phone number.',
          'Residential address.',
          'Blood group, where provided.',
          'Account identification details.',
        ],
      },
      {
        title: '3.2 Account and Authentication Information',
        paragraphs: ['This may include:'],
        bullets: [
          'Username or account identifier.',
          'Encrypted or securely hashed password credentials.',
          'Login activity and session information.',
          'Account preferences.',
          'Account type (Mother, Father or Healthcare Professional).',
        ],
        closing: ['Passwords will not be stored in plain text.'],
      },
      {
        title: '3.3 Medical and Health Information',
        paragraphs: ['Where voluntarily provided or required for a requested service, information may include:'],
        bullets: [
          'Medical history.',
          'Pregnancy and postpartum-related information.',
          'Relevant health conditions.',
          'Medical diagnoses provided by healthcare professionals.',
          'Prescriptions and treatment records.',
          'Uploaded medical documents.',
          'Relevant consultation history.',
        ],
      },
      {
        title: '3.4 Mental Health and Screening Information',
        paragraphs: ['This may include:'],
        bullets: [
          'Responses to mental health screening questionnaires.',
          'Screening scores and generated reports.',
          'Mood-tracking records.',
          'Emotional well-being information.',
          'Relevant self-reported mental health history.',
          'Information voluntarily shared through support features.',
        ],
        closing: ['This information will be treated as sensitive and confidential.'],
      },
      {
        title: '3.5 Wellness and Activity Information',
        paragraphs: ['Depending on the features used, Matri-Jotno may collect:'],
        bullets: [
          'Sleep-tracking information.',
          'Water intake records.',
          'Wellness activity preferences.',
          'Meditation or relaxation activity records.',
          'Progress within educational courses.',
          'Quiz responses and learning progress.',
        ],
      },
      {
        title: '3.6 Consultation and Appointment Information',
        paragraphs: ['This may include:'],
        bullets: [
          'Selected healthcare professional.',
          'Appointment requests.',
          'Appointment dates and status.',
          'Consultation history.',
          'Communication necessary to arrange consultations.',
          'Prescriptions and medical records generated during consultations.',
        ],
      },
      {
        title: '3.7 Payment Information',
        paragraphs: ['Where paid services are available, Matri-Jotno may process:'],
        bullets: [
          'Transaction references.',
          'Payment status.',
          'Payment date.',
          'Service and booking information.',
          'Relevant billing information.',
        ],
        closing: [
          'Actual payment credentials, such as card details, should be handled by the authorized payment gateway where that service is used. Matri-Jotno will not claim to store such details unless its payment system actually does so.',
        ],
      },
      {
        title: '3.8 Technical Information',
        paragraphs: ['Depending on implementation, technical information may include:'],
        bullets: [
          'Device and operating system information.',
          'Browser information.',
          'App usage information.',
          'Error and crash reports.',
          'Login timestamps.',
          'Security logs.',
        ],
      },
    ],
  },
  {
    id: 'pp-4',
    heading: '4. PURPOSE OF INFORMATION COLLECTION',
    paragraphs: [
      'Matri-Jotno collects and processes information only for legitimate and clearly communicated purposes.',
      'These purposes may include:',
    ],
    bullets: [
      'Creating and maintaining user accounts.',
      'Providing maternal mental health education and resources.',
      'Facilitating voluntary mental health screening.',
      'Generating screening reports.',
      'Supporting mood and wellness tracking.',
      'Facilitating access to authorized healthcare professionals.',
      'Managing appointments and consultations.',
      'Maintaining patient records and prescriptions.',
      'Providing relevant reminders and notifications.',
      'Managing payments for paid services.',
      'Improving platform performance and security.',
      'Responding to user complaints and support requests.',
      'Meeting applicable legal and regulatory obligations.',
    ],
    closing: [
      'Information will not be used for unrelated purposes without an appropriate lawful basis and, where required, additional consent.',
    ],
  },
  {
    id: 'pp-5',
    heading: '5. CONFIDENTIALITY OF MENTAL HEALTH INFORMATION',
    paragraphs: ['Matri-Jotno recognizes that mental health information requires particular protection.', 'Accordingly:'],
    bullets: [
      'Individual screening answers will be treated as confidential.',
      'Screening results will not be publicly displayed.',
      "A user's mental health information will not automatically be disclosed to family members or partners.",
      'Authorized healthcare professionals may access relevant information only when appropriately permitted and necessary for their assigned services.',
      'Internal personnel will only be granted access where necessary for legitimate operational, technical, security or support responsibilities.',
      'Access to sensitive information should be restricted through appropriate permissions.',
      'Mental health information will not be sold to advertisers or used for discriminatory commercial targeting.',
    ],
    closing: ['Screening results are preliminary indicators and must not be represented as a confirmed medical diagnosis.'],
  },
  {
    id: 'pp-6',
    heading: '6. FATHER MODE AND INFORMATION SHARING',
    paragraphs: [
      "Father Mode is designed to encourage partner involvement, awareness and emotional support without compromising the mother's privacy.",
      'Matri-Jotno follows the principle that the mother retains control over her personal and mental health information.',
    ],
    subsections: [
      {
        title: "6.1 Mother's Control",
        bullets: [
          'The mother controls whether her mood-tracking information is shared with her linked father or partner account.',
          'Sharing preferences must be clearly communicated.',
          'The mother may withdraw or modify optional sharing permissions.',
          "A father cannot independently change the mother's privacy preferences.",
          "A father cannot access the mother's private account without authorization.",
        ],
      },
      {
        title: '6.2 Information Not Automatically Shared',
        paragraphs: ['Fathers will not automatically receive access to:'],
        bullets: [
          'Individual screening answers.',
          'Complete screening reports.',
          'Private chatbot conversations.',
          'Medical diagnoses.',
          'Prescriptions.',
          'Private consultation records.',
          "The mother's complete mood history.",
          'Other confidential health information.',
        ],
      },
      {
        title: '6.3 Weekly Wellness Updates',
        paragraphs: [
          'Where the mother has explicitly enabled the relevant sharing feature, Father Mode may display limited wellness updates, such as weekly positive progress or selected mood-related information.',
          "The information displayed will depend on the mother's sharing preferences and the functionality implemented by Matri-Jotno.",
        ],
      },
      {
        title: '6.4 Concerning Mood Changes',
        paragraphs: [
          'Where the mother has enabled an appropriate sharing permission, Father Mode may provide limited notifications concerning changes in her emotional well-being.',
          'Such notifications must not disclose more information than the mother has authorized.',
          'Father Mode is intended to encourage support, not surveillance or control.',
        ],
      },
    ],
  },
  {
    id: 'pp-7',
    heading: '7. HEALTHCARE PROFESSIONAL ACCESS',
    paragraphs: [
      'Matri-Jotno may facilitate communication and consultations between users and participating healthcare professionals.',
      'Healthcare professionals may access relevant patient information when:',
    ],
    bullets: [
      'The patient has selected or accepted the relevant professional.',
      'Appropriate authorization and consent have been obtained.',
      'The information is necessary for the requested healthcare service.',
      'The access is permitted by applicable law.',
    ],
    subsections: [
      {
        title: 'Professional Obligations & Restrictions',
        paragraphs: [
          'Doctors may maintain relevant patient records, diagnoses and prescriptions through their authorized accounts.',
          'Healthcare professionals must not:',
        ],
        bullets: [
          'Access unrelated patient accounts.',
          'View records without appropriate authorization.',
          'Disclose patient information to unauthorized individuals.',
          'Use patient information for unrelated commercial purposes.',
          'Share medical documents without a lawful basis or appropriate permission.',
        ],
        closing: [
          'Healthcare professionals remain responsible for their own professional obligations, clinical decisions and applicable confidentiality requirements.',
        ],
      },
    ],
  },
  {
    id: 'pp-8',
    heading: '8. CHATBOT AND ARTIFICIAL INTELLIGENCE PRIVACY',
    paragraphs: [
      'Matri-Jotno may provide AI-powered chatbot features to support users with general educational information and emotional well-being resources.',
      'Users should understand that:',
    ],
    bullets: [
      'Chatbot interactions may be processed to generate responses.',
      'Conversation history may be stored if the feature requires it and the user has been informed.',
      'Third-party AI service providers may process information where integrated into the platform.',
      'Any third-party processing must be appropriately disclosed and governed by applicable agreements and legal requirements.',
      'Sensitive information should not be disclosed to an AI provider unless the processing is necessary, properly authorized and appropriately protected.',
      'AI-generated responses may contain inaccuracies.',
    ],
    closing: [
      "Matri-Jotno's chatbot does not provide a confirmed medical diagnosis, replace a psychiatrist or gynecologist, prescribe medication or replace emergency medical services.",
    ],
  },
  {
    id: 'pp-9',
    heading: '9. THIRD-PARTY SERVICES AND INFORMATION SHARING',
    paragraphs: [
      'Matri-Jotno may use third-party service providers to operate specific platform features.',
      'These may include:',
    ],
    bullets: [
      'Cloud hosting and database providers.',
      'Payment gateway providers.',
      'Notification and communication services.',
      'AI service providers.',
      'Security and technical maintenance providers.',
    ],
    closing: [
      'Information may be shared with such providers only to the extent necessary for the relevant service and subject to appropriate safeguards and applicable legal requirements.',
      "Matri-Jotno does not sell users' personal or medical information to advertisers or unrelated commercial organizations.",
      'Information may also be disclosed when required by applicable law, a valid legal process or a lawful request from an authorized authority.',
      'Where disclosure is permitted and appropriate, users will be informed when necessary.',
    ],
  },
  {
    id: 'pp-10',
    heading: '10. DATA SECURITY',
    paragraphs: [
      'Matri-Jotno is committed to implementing reasonable technical and organizational security measures to protect user information.',
      "Depending on the platform's implementation, these measures may include:",
    ],
    bullets: [
      'Secure password hashing.',
      'Encrypted communication through HTTPS/TLS.',
      'Appropriate database access restrictions.',
      'Role-based access control.',
      'Secure medical document storage.',
      'Administrative access limitations.',
      'Security monitoring and audit logs.',
      'Regular security assessments.',
      'Backup and recovery procedures.',
    ],
    closing: [
      'No digital system can guarantee absolute security. However, Matri-Jotno will take reasonable steps to prevent unauthorized access, misuse, alteration, loss or disclosure of information.',
      'Suspected security incidents will be investigated and handled in accordance with applicable legal requirements.',
    ],
  },
  {
    id: 'pp-11',
    heading: '11. DATA RETENTION',
    paragraphs: [
      'Matri-Jotno will retain personal information only for as long as reasonably necessary for the purposes for which it was collected, unless a longer retention period is required or permitted by law.',
      'Retention periods may differ for:',
    ],
    bullets: [
      'Account information.',
      'Screening records.',
      'Mood-tracking information.',
      'Medical records.',
      'Prescriptions.',
      'Consultation history.',
      'Payment and transaction records.',
      'Security logs.',
    ],
    closing: [
      'The retention period for medical records may be affected by applicable healthcare and recordkeeping requirements.',
      'Matri-Jotno will establish and communicate appropriate retention periods for its different categories of information.',
    ],
  },
  {
    id: 'pp-12',
    heading: '12. ACCOUNT DELETION AND DATA ERASURE',
    paragraphs: [
      'Users may request account deletion through the available account settings or by contacting Matri-Jotno.',
      'Upon receiving a valid deletion request:',
    ],
    bullets: [
      'Matri-Jotno will verify the request.',
      'The account will be scheduled for deletion in accordance with the applicable process.',
      'Personal information eligible for deletion will be deleted or anonymized.',
      'Information required to be retained under applicable law or for legitimate legal purposes may be retained for the required period.',
      'Retained information will remain protected and will not be used for unrelated purposes.',
      'Users will be informed of any material limitations affecting their deletion request.',
    ],
    closing: ['Deleting an account may result in the loss of access to certain platform features, records or services.'],
  },
  {
    id: 'pp-13',
    heading: '13. USER RIGHTS AND CONTROL',
    paragraphs: ['Subject to applicable law, users may have the right to:'],
    bullets: [
      'Know what personal information is collected.',
      'Access their personal information.',
      'Request correction of inaccurate information.',
      'Request deletion of eligible personal information.',
      'Withdraw consent where processing is based on consent.',
      'Object to or restrict certain processing where applicable.',
      'Control optional information-sharing permissions.',
      'Request clarification about how information is used.',
      'Raise privacy complaints.',
      'Exercise other rights provided under applicable data protection laws.',
    ],
    closing: [
      `Requests may be submitted through ${POLICY_META.privacyEmail}.`,
      'Matri-Jotno will respond within applicable legal timeframes.',
    ],
  },
  {
    id: 'pp-14',
    heading: '14. COOKIES AND TECHNICAL TRACKING',
    paragraphs: ['If Matri-Jotno uses cookies, analytics tools or similar technologies, these may be used to:'],
    bullets: [
      'Maintain secure login sessions.',
      'Improve website or app performance.',
      'Understand platform usage.',
      'Identify technical errors.',
      'Maintain security.',
    ],
    closing: [
      'Non-essential tracking technologies will be used only in accordance with applicable consent requirements.',
      'Users will be provided with relevant information and available controls where required.',
    ],
  },
  {
    id: 'pp-15',
    heading: "15. CHILDREN'S INFORMATION",
    paragraphs: [
      'Matri-Jotno is primarily designed for adult users seeking maternal mental health support.',
      'Information relating to a child or baby may be provided by a parent or authorized guardian where necessary for a legitimate platform feature.',
      "Matri-Jotno will apply appropriate safeguards to children's information and will follow applicable legal requirements concerning children's data and parental or guardian authorization.",
      "The platform's eligibility requirements will be communicated during registration.",
    ],
  },
  {
    id: 'pp-16',
    heading: '16. EMERGENCY AND SAFETY DISCLOSURES',
    paragraphs: [
      'Matri-Jotno is not an emergency medical response service.',
      'If a user indicates an immediate risk of serious harm to themselves or another person, Matri-Jotno may provide appropriate emergency guidance.',
      'Information may be disclosed to an appropriate authority or emergency service where permitted or required by applicable law and where necessary to address an immediate serious safety concern.',
      'Any such disclosure should be limited to information reasonably necessary for the relevant purpose.',
    ],
  },
  {
    id: 'pp-17',
    heading: '17. INTERNATIONAL DATA PROCESSING',
    paragraphs: [
      'Some third-party service providers may process information using infrastructure located outside Bangladesh.',
      'Where personal information is transferred or processed internationally, Matri-Jotno will follow applicable data protection requirements, including relevant consent, transparency and security obligations.',
      "The use of an international service provider does not remove Matri-Jotno's responsibility to protect user information.",
    ],
  },
  {
    id: 'pp-18',
    heading: '18. CHANGES TO THIS PRIVACY POLICY',
    paragraphs: [
      'Matri-Jotno may update this Privacy Policy to reflect changes in platform functionality, services, security practices or applicable legal requirements.',
      'For significant changes:',
    ],
    bullets: [
      'Users will be notified through appropriate communication channels.',
      'The revised policy will be made available within the platform.',
      'The effective date and last updated date will be revised.',
      'Additional consent will be obtained where legally required.',
    ],
  },
  {
    id: 'pp-19',
    heading: '19. CONTACT AND PRIVACY COMPLAINTS',
    paragraphs: ['Users may contact Matri-Jotno regarding:'],
    bullets: [
      'Personal information requests.',
      'Privacy concerns.',
      'Unauthorized access.',
      'Data correction or deletion.',
      'Information-sharing permissions.',
      'Suspected misuse of personal information.',
    ],
    closing: [
      `Official Platform: ${POLICY_META.platform}`,
      `Email: ${POLICY_META.contactEmail}`,
      `Privacy Contact: ${POLICY_META.privacyEmail}`,
      `Country: ${POLICY_META.country}`,
    ],
  },
];

export const USER_POLICY_SECTIONS: PolicySection[] = [
  {
    id: 'up-1',
    heading: '1. INTRODUCTION',
    paragraphs: [
      'Welcome to Matri-Jotno.',
      'Matri-Jotno is a maternal mental health support platform designed to increase awareness, provide educational resources, encourage emotional well-being and facilitate access to healthcare professionals.',
      'This User Policy establishes the rules, responsibilities, limitations and conditions applicable to individuals using the platform.',
      'By registering for or using Matri-Jotno, users agree to follow the applicable terms described in this document.',
      'Users who do not agree with these terms should not access or use the relevant platform services.',
    ],
  },
  {
    id: 'up-2',
    heading: '2. PLATFORM PURPOSE AND SCOPE',
    paragraphs: ['Matri-Jotno provides a digital environment that may include:'],
    bullets: [
      'Maternal mental health education.',
      'Postpartum depression awareness.',
      'Voluntary mental health screening.',
      'Mood and wellness tracking.',
      'Educational courses for fathers and partners.',
      'AI-powered educational and emotional support.',
      'Healthcare professional information.',
      'Consultation and appointment services.',
      'Patient records and prescription management.',
      'Wellness and self-care resources.',
    ],
    closing: [
      "The availability of individual features may depend on the user's account type and the services currently offered by Matri-Jotno.",
    ],
  },
  {
    id: 'up-3',
    heading: '3. ACCOUNT ELIGIBILITY AND REGISTRATION',
    subsections: [
      {
        title: '3.1 Account Creation',
        paragraphs: [
          'Users must provide accurate and current information during registration.',
          'Depending on account type, required information may include:',
        ],
        bullets: [
          'Name.',
          'Age.',
          'Phone number.',
          'Residential address.',
          'Email address.',
          'Blood group, where required.',
          'Password and account authentication details.',
        ],
      },
      {
        title: '3.2 Account Responsibility',
        paragraphs: ['Users are responsible for:'],
        bullets: [
          'Maintaining the confidentiality of their login credentials.',
          'Protecting their devices and accounts.',
          'Providing accurate registration information.',
          'Updating incorrect or outdated information.',
          'Reporting suspected unauthorized account access.',
        ],
      },
      {
        title: '3.3 Prohibited Account Activities',
        paragraphs: ['Users must not:'],
        bullets: [
          'Create accounts using false identities.',
          'Impersonate another person.',
          "Access another user's account without authorization.",
          'Share account credentials for unauthorized purposes.',
          'Attempt to bypass platform security.',
          'Use the platform for fraudulent activities.',
        ],
        closing: ['Matri-Jotno may take appropriate action against accounts involved in such activities.'],
      },
    ],
  },
  {
    id: 'up-4',
    heading: '4. MOTHER ACCOUNT POLICY',
    paragraphs: [
      'Mothers using Matri-Jotno are entitled to a respectful, confidential and supportive digital environment.',
      'Mothers are responsible for:',
    ],
    bullets: [
      'Providing accurate information to the extent reasonably possible.',
      'Using screening features voluntarily.',
      'Reviewing relevant educational information.',
      'Maintaining the confidentiality of their accounts.',
      'Using consultation services responsibly.',
      'Respecting other platform users.',
    ],
    subsections: [
      {
        title: '4.1 Voluntary Screening',
        paragraphs: ['Participation in mental health screening is voluntary.', 'Mothers may:'],
        bullets: [
          'Complete the screening questionnaire.',
          'Skip the screening if they feel emotionally exhausted or uncomfortable.',
          'Return to the dashboard and complete screening later, where the feature is available.',
          'Review their screening report where available.',
        ],
        closing: [
          'A user must not be forced to complete a screening questionnaire as a condition of accessing unrelated platform resources.',
        ],
      },
      {
        title: '4.2 Screening Limitations',
        paragraphs: [
          'Screening results are intended to identify possible concerns and indicate whether further assessment may be helpful.',
          'They do not:',
        ],
        bullets: [
          'Confirm a psychiatric diagnosis.',
          'Replace a clinical evaluation.',
          'Guarantee the presence or absence of postpartum depression.',
          'Determine treatment independently.',
        ],
        closing: ['Users should consult qualified healthcare professionals when experiencing concerning symptoms.'],
      },
      {
        title: '4.3 Mood and Wellness Tracking',
        paragraphs: [
          'Mothers may use available mood-tracking and wellness features.',
          'These features are intended for personal awareness and self-monitoring.',
          'Users should not treat mood-tracking data as a substitute for professional assessment.',
          'Mothers retain control over optional sharing of their information through Father Mode.',
        ],
      },
    ],
  },
  {
    id: 'up-5',
    heading: '5. FATHER MODE POLICY',
    paragraphs: [
      'Father Mode is designed to help fathers and partners understand postpartum mental health and provide appropriate support.',
      'Fathers using the platform must:',
    ],
    bullets: [
      "Respect the mother's privacy and personal boundaries.",
      'Avoid pressuring mothers to share private information.',
      'Use shared information only for its intended supportive purpose.',
      "Avoid accessing the mother's account without permission.",
      "Refrain from monitoring or controlling the mother's activities.",
      "Respect the mother's decisions regarding information sharing.",
    ],
    subsections: [
      {
        title: '5.1 Access Restrictions',
        paragraphs: ['Fathers are not automatically entitled to access:'],
        bullets: [
          'Individual screening responses.',
          'Complete screening reports.',
          'Private chatbot conversations.',
          'Medical diagnoses.',
          'Prescriptions.',
          'Private consultation records.',
          'Complete mood histories.',
        ],
        closing: ['Only information specifically authorized for sharing by the mother may be displayed through Father Mode.'],
      },
      {
        title: '5.2 Educational Responsibilities',
        paragraphs: [
          'Father Mode educational resources and courses are intended to improve awareness and encourage supportive partner behavior.',
          'Fathers should not use educational content to diagnose, blame, pressure or criticize mothers.',
          'The platform does not authorize a father to make medical decisions on behalf of a mother unless legally authorized to do so.',
        ],
      },
    ],
  },
  {
    id: 'up-6',
    heading: '6. DOCTOR AND HEALTHCARE PROFESSIONAL POLICY',
    paragraphs: [
      'Healthcare professionals using Matri-Jotno must comply with applicable professional standards, ethical obligations and legal requirements.',
    ],
    subsections: [
      {
        title: '6.1 Professional Registration',
        paragraphs: ['Healthcare professionals must:'],
        bullets: [
          'Provide accurate personal and professional information.',
          'Submit valid professional credentials where required.',
          'Maintain appropriate professional registration and qualifications.',
          'Update expired or changed credentials.',
          'Use their accounts only for legitimate professional purposes.',
        ],
        closing: ['Matri-Jotno may verify submitted credentials before enabling professional services.'],
      },
      {
        title: '6.2 Patient Confidentiality',
        paragraphs: ['Healthcare professionals must:'],
        bullets: [
          'Maintain patient confidentiality.',
          'Access only appropriately authorized patient records.',
          'Avoid unauthorized disclosure of medical information.',
          'Protect prescriptions and medical documents.',
          'Maintain professional communication.',
          'Follow applicable healthcare and data protection requirements.',
        ],
      },
      {
        title: '6.3 Medical Responsibility',
        paragraphs: [
          'Healthcare professionals remain responsible for their clinical decisions, diagnoses, prescriptions, treatment recommendations and professional conduct.',
          'Matri-Jotno does not replace the independent clinical judgment of healthcare professionals.',
        ],
      },
      {
        title: '6.4 Patient Record Management',
        paragraphs: ['Where patient record functionality is available, authorized professionals may maintain relevant:'],
        bullets: [
          'Consultation notes.',
          'Diagnoses.',
          'Prescriptions.',
          'Medical recommendations.',
          'Follow-up information.',
        ],
        closing: ['Records must be accurate, relevant and handled confidentially.'],
      },
      {
        title: '6.5 Professional Misconduct',
        paragraphs: [
          'Misrepresentation of qualifications, unauthorized access, harassment, inappropriate communication or misuse of patient records may result in investigation and appropriate restrictions or removal from the platform.',
        ],
      },
    ],
  },
  {
    id: 'up-7',
    heading: '7. SCREENING AND MEDICAL INFORMATION DISCLAIMER',
    paragraphs: [
      'Matri-Jotno may provide screening questionnaires and educational resources based on recognized mental health screening approaches.',
      'Users understand that:',
    ],
    bullets: [
      'Screening is not diagnosis.',
      'Screening scores are indicators, not definitive medical conclusions.',
      'Results may require professional interpretation.',
      'A low screening score does not guarantee the absence of a mental health concern.',
      'A high screening score does not independently establish a psychiatric diagnosis.',
      'Users should seek appropriate medical assistance when symptoms persist or become concerning.',
    ],
    closing: ['Matri-Jotno does not guarantee any particular clinical outcome or recovery.'],
  },
  {
    id: 'up-8',
    heading: '8. AI CHATBOT AND EDUCATIONAL CONTENT POLICY',
    paragraphs: [
      'The AI chatbot and educational resources are intended to provide general information, awareness and supportive guidance.',
      'Users must understand that:',
    ],
    bullets: [
      'AI responses may contain errors or incomplete information.',
      'AI-generated content is not a confirmed medical opinion.',
      'The chatbot does not prescribe medication.',
      'The chatbot does not replace professional psychiatric or medical consultation.',
      'Users should seek qualified medical advice before making healthcare decisions.',
    ],
    closing: ['Users must not intentionally misuse the chatbot to generate harmful, abusive, fraudulent or unlawful content.'],
  },
  {
    id: 'up-9',
    heading: '9. CONSULTATION AND APPOINTMENT POLICY',
    paragraphs: ['Matri-Jotno may facilitate consultations between users and participating healthcare professionals.'],
    subsections: [
      {
        title: '9.1 Appointment Requests',
        paragraphs: [
          'Users must provide accurate appointment information and follow the booking instructions.',
          'An appointment request is not automatically a confirmed appointment.',
          'A consultation will be considered confirmed only when the required acceptance and booking conditions have been fulfilled and the platform displays the appropriate confirmation.',
        ],
      },
      {
        title: '9.2 Appointment Notifications',
        paragraphs: [
          'Relevant appointment updates may be communicated through the platform.',
          'Users are responsible for checking their appointment details and providing valid contact information.',
        ],
      },
      {
        title: '9.3 Consultation Conduct',
        paragraphs: [
          'Patients and healthcare professionals must communicate respectfully and professionally.',
          'Harassment, threats, discrimination and abusive conduct are prohibited.',
        ],
      },
      {
        title: '9.4 Cancellations and Rescheduling',
        paragraphs: [
          'Cancellation and rescheduling conditions will be communicated before a booking is finalized.',
          'Users must follow the applicable booking instructions.',
          'Healthcare professionals should communicate relevant changes as early as reasonably possible.',
        ],
      },
    ],
  },
  {
    id: 'up-10',
    heading: '10. PAYMENT, FEES AND REFUND POLICY',
    paragraphs: [
      'Some Matri-Jotno services may be offered free of charge, while others may require payment.',
      'Before making a payment, users should be informed of:',
    ],
    bullets: [
      'The service being purchased.',
      'The applicable fee.',
      'Payment methods.',
      'Booking confirmation requirements.',
      'Cancellation conditions.',
      'Refund eligibility.',
      'Expected service availability.',
    ],
    subsections: [
      {
        title: '10.1 Payment Responsibility',
        paragraphs: [
          'Users must provide accurate payment information and complete transactions through authorized payment channels.',
        ],
      },
      {
        title: '10.2 Failed Transactions',
        paragraphs: [
          'If payment is deducted but the service is not confirmed, users may contact Matri-Jotno with the relevant transaction reference.',
          'The issue will be reviewed through the applicable payment verification process.',
        ],
      },
      {
        title: '10.3 Refunds',
        paragraphs: [
          'Refund eligibility and processing will follow the refund conditions displayed before payment and applicable consumer protection requirements.',
          'Matri-Jotno will not promise that every transaction is automatically refundable.',
          'A separate Refund and Cancellation Policy should explain specific deadlines, eligible circumstances and processing procedures.',
        ],
      },
    ],
  },
  {
    id: 'up-11',
    heading: '11. FREE COUNSELING AND SUPPORT SERVICES',
    paragraphs: ['Where Matri-Jotno provides complimentary counseling sessions or support opportunities:'],
    bullets: [
      'Eligibility conditions will be communicated clearly.',
      'The number of available sessions will be displayed where applicable.',
      'Replacement counselor conditions will be communicated before use.',
      'Users must respect appointment schedules.',
      'Free services will not be represented as unlimited services.',
      'Availability may depend on participating professionals and platform capacity.',
    ],
    closing: [
      'Any limitations on replacement requests or session availability must be disclosed before the user relies on the service.',
    ],
  },
  {
    id: 'up-12',
    heading: '12. EDUCATIONAL COURSES AND CONTENT',
    paragraphs: ['Matri-Jotno may provide educational courses for mothers, fathers and partners.', 'Users must:'],
    bullets: [
      'Use educational content for its intended purpose.',
      'Avoid reproducing or distributing protected content without permission.',
      'Avoid misrepresenting course completion or assessment results.',
      'Respect intellectual property rights.',
      'Avoid using educational materials to harass or discriminate against others.',
    ],
    closing: ['Completion of a course does not establish professional medical qualifications.'],
  },
  {
    id: 'up-13',
    heading: '13. ACCEPTABLE USE AND PROHIBITED CONDUCT',
    paragraphs: ['All users must use Matri-Jotno responsibly.', 'The following activities are prohibited:'],
    bullets: [
      'Harassment, threats or abusive communication.',
      'Impersonation of users or healthcare professionals.',
      'Unauthorized access to accounts or medical records.',
      'Sharing confidential information without appropriate authorization.',
      'Fraudulent payments or booking activities.',
      'Uploading malicious software or harmful files.',
      'Attempting to compromise platform security.',
      'Misusing AI or chatbot features.',
      'Distributing false professional credentials.',
      'Exploiting or manipulating platform functionality.',
      'Using the platform for unlawful purposes.',
      'Discriminating against or humiliating mothers experiencing mental health difficulties.',
    ],
  },
  {
    id: 'up-14',
    heading: '14. EMERGENCY MEDICAL LIMITATIONS',
    paragraphs: [
      'Matri-Jotno is not an emergency medical service, hospital, psychiatric emergency unit or crisis response organization.',
      'Users experiencing immediate danger, suicidal thoughts with intent, severe psychological distress or other urgent medical concerns should seek immediate assistance from qualified healthcare professionals or appropriate emergency services.',
      'Users must not delay urgent medical care while waiting for a chatbot response, screening result or consultation booking.',
      'Matri-Jotno does not guarantee immediate access to healthcare professionals.',
    ],
  },
  {
    id: 'up-15',
    heading: '15. USER-GENERATED CONTENT AND INTELLECTUAL PROPERTY',
    paragraphs: ['Users remain responsible for information and content they submit to the platform.', 'Users must not upload content that:'],
    bullets: [
      "Violates another person's privacy.",
      'Contains unlawful or abusive material.',
      'Infringes intellectual property rights.',
      'Contains malicious software.',
      'Misrepresents medical credentials or qualifications.',
    ],
    closing: [
      "Matri-Jotno's name, branding, original educational materials, design elements, software and other proprietary platform content may not be copied, commercially exploited or redistributed without appropriate authorization.",
    ],
  },
  {
    id: 'up-16',
    heading: '16. PLATFORM AVAILABILITY AND TECHNICAL LIMITATIONS',
    paragraphs: ['Matri-Jotno aims to maintain a reliable and accessible platform.', 'However:'],
    bullets: [
      'Temporary maintenance may affect availability.',
      'Technical errors may occur.',
      'Some services may be temporarily unavailable.',
      'Third-party service interruptions may affect functionality.',
      'Features may be updated or discontinued.',
    ],
    closing: ['Matri-Jotno will take reasonable steps to communicate significant service disruptions where appropriate.'],
  },
  {
    id: 'up-17',
    heading: '17. REPORTING MISCONDUCT AND COMPLAINTS',
    paragraphs: ['Users may report:'],
    bullets: [
      'Inappropriate behavior.',
      'Unauthorized access.',
      'Misuse of medical information.',
      'Professional misconduct.',
      'Payment disputes.',
      'Technical problems.',
      'Privacy concerns.',
      'Violations of this User Policy.',
    ],
    closing: [
      `Reports may be submitted through ${POLICY_META.contactEmail} or via in-app reporting tools.`,
      'Matri-Jotno will review reports appropriately and take reasonable action based on the nature and seriousness of the complaint.',
    ],
  },
  {
    id: 'up-18',
    heading: '18. ACCOUNT SUSPENSION AND TERMINATION',
    paragraphs: [
      'Matri-Jotno may temporarily restrict, suspend or terminate an account when there is a reasonable basis to believe that:',
    ],
    bullets: [
      'The user has violated this policy.',
      'The account is involved in fraudulent activities.',
      'Unauthorized access has occurred.',
      'The account poses a security risk.',
      'A healthcare professional has misrepresented qualifications.',
      'The user has engaged in serious harassment or misconduct.',
      'Suspension or termination is required by law.',
    ],
    closing: [
      'Where reasonably possible and legally permitted, the affected user will be informed of the reason and provided with an opportunity to respond or appeal.',
      'Account restrictions will not remove any rights users have under applicable law.',
    ],
  },
  {
    id: 'up-19',
    heading: '19. LIMITATION OF PLATFORM RESPONSIBILITY',
    paragraphs: [
      'Matri-Jotno provides digital tools, educational resources and access to participating healthcare professionals.',
      'The platform does not guarantee:',
    ],
    bullets: [
      'A specific screening outcome.',
      'A confirmed medical diagnosis through digital screening.',
      'Recovery from postpartum depression.',
      'Immediate availability of doctors or psychiatrists.',
      'Continuous technical availability.',
      'The accuracy of every AI-generated response.',
      'A particular medical or treatment outcome.',
    ],
    closing: [
      'Nothing in this policy is intended to exclude responsibilities or liabilities that cannot legally be excluded under applicable law.',
    ],
  },
  {
    id: 'up-20',
    heading: '20. PRIVACY AND USER POLICY RELATIONSHIP',
    paragraphs: [
      'This User Policy must be read together with the Matri-Jotno Privacy Policy.',
      'The Privacy Policy explains how information is collected, processed, stored, shared and protected.',
      'The User Policy explains the rules and responsibilities applicable to platform users.',
      'Where a matter concerns personal information, the Privacy Policy and applicable data protection law will govern the relevant privacy obligations.',
    ],
  },
  {
    id: 'up-21',
    heading: '21. CHANGES TO THE USER POLICY',
    paragraphs: [
      'Matri-Jotno may update this User Policy to reflect changes in services, platform functionality or applicable legal requirements.',
      'Significant updates will be communicated through appropriate platform notifications or other communication channels.',
      'Users will be provided access to the revised policy.',
      'Where additional agreement is legally required, Matri-Jotno will obtain it appropriately.',
    ],
  },
  {
    id: 'up-22',
    heading: '22. GOVERNING LAW AND LEGAL COMPLIANCE',
    paragraphs: [
      'These terms are intended to operate in accordance with the applicable laws of Bangladesh.',
      'Any dispute arising from the use of Matri-Jotno will be addressed through the applicable legal procedures and competent authorities.',
      'Nothing in this document limits any statutory rights or protections available to users.',
    ],
  },
  {
    id: 'up-23',
    heading: '23. CONTACT INFORMATION',
    paragraphs: ['For questions, complaints or clarification regarding this User Policy:'],
    closing: [
      `Platform: ${POLICY_META.platform}`,
      `Official Email: ${POLICY_META.contactEmail}`,
      `Support Contact: ${POLICY_META.contactEmail}`,
      `Country: ${POLICY_META.country}`,
    ],
  },
];

export const USER_ACKNOWLEDGEMENT_PARAGRAPHS = [
  'By creating an account on Matri-Jotno, users acknowledge that they have been given access to the Privacy Policy and User Policy.',
  'Users agree to comply with the applicable User Policy and understand the information-handling practices explained in the Privacy Policy.',
  'Where consent is required for particular data-processing activities, optional information sharing or additional services, Matri-Jotno will obtain separate and appropriately recorded consent.',
];

export const MATRI_JOTNO_COMMITMENT =
  'We believe that every mother deserves privacy, respect, understanding and access to appropriate support. Our platform is committed to creating a responsible and supportive environment where maternal mental health is treated with dignity and confidentiality.';
