const MESSAGES = {
  invalid_inr_amount: 'Enter a positive rupee amount with at most two decimal places.',
  invalid_rejection_reason: 'Enter a reason between 3 and 500 characters.',
  invalid_staff_reason: 'Enter a reference between 3 and 240 characters.',
  invalid_reference: 'Enter a reference between 3 and 200 characters.',
  insufficient_balance: 'This account does not have enough balance.',
  insufficient_account_balance: 'This account does not have enough balance.',
  expense_overpayment: 'This payment is more than the amount still owed on the expense.',
  expense_not_approved: 'This expense is not approved for payment.',
  expense_not_decidable: 'This expense has already been decided.',
  wrong_expense_approver: 'Someone else must decide this expense. You cannot approve your own.',
  donation_already_decided: 'This donation has already been decided.',
  verified_matching_account_required:
    'Choose an active account of the right type with a verified opening balance.',
  invalid_direct_cash: 'Check the donor, date, amount and slip, and use a Cash account.',
  invalid_report_period: 'Choose a valid report period.',
  site_not_configured:
    'Location check-in is not set up yet. Ask the organizer to mark you present.',
  invalid_location: 'Could not read a valid location. Try again.',
  mock_location: 'This phone is using a simulated location. Turn it off and try again.',
  stale_location: 'That location reading is too old. Try again.',
  low_accuracy_location: 'Your location is not accurate enough. Move outdoors and try again.',
  outside_masjid_area: 'You are more than 100 m from the masjid.',
  wrong_meeting_day: 'This can only be done on the day of the meeting.',
  check_in_not_allowed: 'You cannot check in to this meeting.',
  manual_attendance_not_allowed: 'Only the organizer can mark someone who has not declined.',
  meeting_day_not_over: 'A meeting can be finalized only after its day has ended.',
  meeting_already_finalized: 'This meeting is already finalized.',
  finalization_not_allowed: 'This account cannot finalize this meeting.',
  fallback_reason_required: 'Enter why the organizer could not finalize.',
  invalid_site: 'Check the coordinates and how they were verified.',
  salary_already_paid: 'This staff member is already paid for that month.',
  salary_staff_unchanged: 'Nothing changed. Enter a different amount.',
  salary_staff_not_found: 'This staff member is not on the active salary list.',
  invalid_salary_staff: 'Enter a name, role and positive monthly amount.',
  invalid_salary_payment: 'Check the month, account, amount, date and proof reference.',
  invalid_advance: 'Enter who receives it, what it is for and a positive amount.',
  invalid_advance_decision: 'A rejection needs a reason of at least 3 characters.',
  wrong_advance_approver: 'Someone else must approve this. You cannot approve your own advance.',
  advance_not_decidable: 'This advance has already been decided.',
  advance_not_approved: 'This advance is not approved for payment.',
  advance_not_outstanding: 'This advance has nothing left to settle.',
  advance_oversettled: 'That is more than the amount still outstanding.',
  advance_account_reserved: 'The advances account cannot be used for this.',
  member_not_found: 'That member is not active.',
  invalid_activity_period: 'Choose a month or a year.',
  role_not_manageable: 'You cannot manage that role.',
  not_authorized: 'This account cannot do that, or it has been deactivated. Ask the President.',
  ACCOUNT_INACTIVE: 'This account has been deactivated. Ask the President.',
  account_not_active: 'That account is not active.',
  account_not_found: 'That account was not found. Refresh the page.',
  stale_credential_gate: 'Your sign-in changed. Sign in again.',
  self_admin_removal_denied: 'You cannot remove your own System Admin access.',
  last_admin_required: 'There must always be at least one active System Admin.',
  invalid_identity:
    'Check the username: 3–32 letters, numbers, dot, dash or underscore, starting with a letter.',
  meeting_start_in_past: 'That start time has already passed. Choose a later time.',
  meeting_not_cancellable: 'This meeting can no longer be cancelled.',
  invalid_meeting: 'Check the title, date, time and place.',
  invalid_cancellation: 'Enter a cancellation reason between 3 and 500 characters.',
  rsvp_not_allowed: 'You cannot answer this invitation now.',
  invitation_not_allowed: 'This person cannot be invited to this meeting or task.',
  invalid_invitation: 'Choose a member to invite.',
  invalid_check_in: 'Could not check you in. Try again.',
  invalid_manual_attendance: 'Choose the member and enter why their phone could not check in.',
  invalid_finalization: 'This meeting cannot be finalized yet.',
  roster_not_allowed: 'Only the organizer can see this roster.',
  task_not_joinable: 'This task is not open for joining.',
  task_not_active: 'This task is no longer active.',
  task_not_found: 'That task was not found. Refresh the page.',
  task_not_cancellable: 'This task can no longer be cancelled.',
  already_participating: 'You have already joined this task.',
  member_not_confirmed: 'Only confirmed participants can submit completion.',
  completion_not_submitted: 'This person has not submitted completion yet.',
  task_review_not_authorized: 'Only the task organizer can review completion.',
  invalid_task: 'Check the title and the number of places.',
  invalid_task_review: 'A return needs a reason of at least 3 characters.',
  invalid_completion: 'The completion note is too long.',
  invalid_donation: 'Check the donor name, date, method, amount and evidence.',
  invalid_donation_decision: 'Check the received amount and the account.',
  donation_not_found: 'That donation was not found. Refresh the page.',
  invalid_expense:
    'Enter a title, category, amount and a bill reference or the reason there is no bill.',
  invalid_expense_decision: 'A rejection needs a reason of at least 3 characters.',
  invalid_expense_payment: 'Check the account, amount, date and proof reference.',
  expense_not_found: 'That expense was not found. Refresh the page.',
  invalid_opening: 'Enter the counted amount and an evidence reference.',
  opening_already_verified_or_self:
    'This opening is already verified, or you submitted it yourself.',
  verified_opening_required: 'This account needs a verified opening balance first.',
  invalid_transfer: 'Choose two different accounts, a positive amount and a reference.',
  invalid_observed_balance: 'Enter the balance you counted and a reference.',
  variance_explanation_required:
    'The counted balance differs from the books. Explain the difference.',
  correction_overdraws_account: 'This correction would make the account balance negative.',
  posting_already_corrected: 'This posting has already been corrected.',
  invalid_account: 'Enter an account name and choose its kind.',
  cash_slip_already_claimed: 'That cash slip number is already used. Use the next slip.',
  independent_cash_counter_required: 'A different person must verify this cash count.',
  invalid_cash_count: 'Check the amount and the slip number.',
  invalid_donor_enrollment: 'Check the contributor details and try again.',
  consent_required: 'Record how the contributor agreed before saving.',
  donor_phone_duplicate_review: 'This WhatsApp number may already be enrolled. Check the roster.',
  invalid_prayer_attestation: 'Tick that the prayer has taken place before marking it.',
  salary_view_not_approved: 'Salary details appear after the Board approves showing them.',
  invalid_salary_month: 'Choose a valid month.',
  invalid_advance_payment: 'Check the account, date and proof reference.',
  invalid_advance_settlement: 'Enter the amount and a bill, receipt or return slip reference.',
  advance_not_found: 'That advance was not found. Refresh the page.',
  invalid_content: 'Check the title and the text.',
  donor_not_active: 'This contributor is not active or has asked not to be contacted.',
  monthly_period_not_open:
    'This month is not open for this contributor yet. Ask the Treasurer to open it.',
  invalid_monthly_opening: 'Choose this month or one of the last 12, and enter a reason.',
  verified_qr_required: 'Ask the President to add the masjid payment QR first.',
  already_paid_for_period:
    'This contributor has already paid for this month. No reminder is needed.',
  invalid_whatsapp_send: 'Could not prepare the WhatsApp message. Refresh and try again.',
  OPERATION_CONFLICT:
    'That username is taken or this request is out of date. Try another username.',
  VALIDATION_FAILED:
    'Check the username: 3–32 letters, numbers, dot, dash or underscore, starting with a letter.',
  unchanged_prayer_mark: 'This prayer already has that mark.',
  operation_id_conflict: 'This request changed while retrying. Check the list and try again.',
  AUTH_REQUIRED: 'Your sign-in has expired. Sign in again.',
  FORBIDDEN: 'This account cannot perform that action.',
  RATE_LIMITED: 'Too many attempts. Try again in a few minutes.',
  SERVICE_UNAVAILABLE: 'The service is unavailable. Try again later.',
  ENROLLMENT_DISABLED: 'Contributor enrollment is off until the Board approves the consent notice.',
  ENROLLMENT_REJECTED: 'Check the contributor details and try again.',
  DUPLICATE_REVIEW: 'This contributor may already be enrolled. Check the roster.',
  QR_NOT_FOUND: 'No active QR for this account.',
  QR_IMAGE_TOO_LARGE: 'Choose an image no larger than 5 MB.',
  INVALID_QR_IMAGE: 'That file is not a readable PNG or JPEG image.',
  QR_ACCOUNT_NOT_ACTIVE: 'This account cannot use a payment QR.',
  QR_CHANGED_RETRY: 'The QR just changed. Try again.',
};

/** Turn a thrown client, API or database error into text a volunteer can act on. */
export function userMessage(cause, fallback = 'That action could not be completed. Try again.') {
  const text = typeof cause === 'string' ? cause : (cause?.message ?? '');
  if (/network request failed|failed to fetch|timed? ?out/i.test(text))
    return 'No connection. Check the internet and try again.';
  if (cause?.code === '42501' || /permission denied|not authorized/i.test(text))
    return MESSAGES.FORBIDDEN;
  if (MESSAGES[text]) return MESSAGES[text];
  if (/^invalid_[a-z_]+$/.test(text)) return 'Check the details and try again.';
  // Raw database text must never reach a screen.
  if (cause?.code === '23505' || /duplicate key value/i.test(text))
    return 'This is already recorded. Check the list before trying again.';
  if (/^(22|23|42|XX|PGRST)/.test(cause?.code ?? '') || /violates .*constraint/i.test(text))
    return fallback;
  // Bare machine codes and parser errors are not useful to the person reading them.
  if (!text || /^[A-Za-z0-9_]+$/.test(text) || /JSON/.test(text)) return fallback;
  return text;
}
