let coachRun = null;
let coachAccess = null;
let coachOptIn = false;
let coachReturn = 'help';
let coachAuthAction = 'login';
let coachInvite = null;
let coachAuthMessage = null;
let coachAuthBusy = false;

const coachLabels = ['meetings', 'service', 'presentations', 'culture'];
const coachApi = './api/coach';
const coachHosted = () => ['https:', 'http:'].includes(window.location.protocol);
const identityClient = () => import('./identity-client.js');
const coachPrivacy = () => `<details><summary>${t('Datenschutz beim KI-Training','AI training privacy')}</summary><p>${t('Nur wenn du KI für dieses Training auswählst, werden Dialogfragen, Antworten, Lernsprache, Oberflächensprache, Niveau, Tätigkeitsbereich und Lernziel zur Auswertung über Netlify an den KI-Anbieter OpenAI übermittelt. Gib keine Namen, Kundendaten oder vertraulichen Informationen ein. Vorname und lokaler Lernfortschritt werden nicht an das Modell gesendet. LingVista speichert serverseitig keine Dialogtexte, sondern nur pseudonyme Nutzungszähler für die Limits. Der KI-Anbieter verarbeitet die übermittelten Texte. Das regelbasierte Training funktioniert ohne diese Übermittlung und ohne Anmeldung.','Only if you select AI for this session, dialogue prompts, replies, learning language, interface language, level, professional field and learning goal are sent via Netlify to the AI provider OpenAI for assessment. Do not enter names, customer data or confidential information. Your first name and local learning progress are not sent to the model. LingVista does not store dialogue text on its server; it stores only pseudonymous usage counters for its limits. The AI provider processes the submitted text. Rule-based training works without this transfer or sign-in.')}</p></details>`;

function coachControls() {
  if (!coachHosted() || coachAccess?.unavailable) {
    return `<p class="muted">${t('KI ist hier nicht verfügbar. Du kannst wie gewohnt regelbasiert trainieren.','AI is unavailable here. You can still use rule-based training as usual.')}</p>`;
  }
  if (!coachAccess) return `<p class="muted" role="status">${t('KI-Zugang wird geprüft …','Checking AI access …')}</p>`;
  return `<div class="notice"><b>${t('Optional: KI-Coach','Optional: AI coach')}</b><p>${t('Im KI-Modus werden deine Antworten zur Auswertung übermittelt. Bitte gib keine vertraulichen Daten ein.','In AI mode your replies are sent for assessment. Please do not enter confidential information.')}</p>${coachPrivacy()}${coachAccess.authorized
    ? `<div class="row"><input id="coachOptIn" type="checkbox" style="width:auto;margin:0" ${coachOptIn?'checked':''} onchange="coachOptIn=this.checked"><label for="coachOptIn" style="margin:0">${t('KI für dieses Training verwenden','Use AI for this session')}</label></div>`
    : `<p>${t('Nur mit freigeschaltetem Zugang. Ohne Anmeldung bleibt das Training regelbasiert.','For approved testers only. Without sign-in, training remains rule-based.')}</p>${btn(t('KI-Zugang öffnen','Open AI access'),"openCoachAccess('setup')",'alt')}`}</div>`;
}

async function refreshCoachAccess() {
  if (!coachHosted()) return;
  try {
    const response = await fetch(coachApi, { signal: AbortSignal.timeout(6000), cache: 'no-store' });
    if (!response.ok) throw new Error();
    const access = await response.json();
    if (typeof access.authorized !== 'boolean') throw new Error();
    coachAccess = access;
  } catch {
    coachAccess = { unavailable: true };
  }
  if ($('coachControls')) $('coachControls').innerHTML = coachControls();
  if (page === 'ai' && !coachAuthBusy) render();
}

function openCoachAccess(from) {
  coachReturn = from;
  coachAuthMessage = null;
  coachAuthAction = 'login';
  go('ai');
  void refreshCoachAccess();
}

function coachAccount() {
  const changing = ['invite', 'reset'].includes(coachAuthAction);
  const recovering = coachAuthAction === 'recovery';
  const label = changing ? t('Passwort speichern','Save password') : recovering ? t('Link anfordern','Request link') : t('Anmelden','Sign in');
  const allowed = coachAccess?.authorized && !changing;
  const back = btn(t('Zurück zum Training','Back to training'),`go('${coachReturn}')`,'alt');
  return heading('LingVista',t('Zugang zum KI-Coach','AI coach access'),t('Das regelbasierte Training bleibt ohne Konto nutzbar.','Rule-based training still works without an account.'))+
    `<section class="card">${coachPrivacy()}<p class="muted">${t('Für die Anmeldung verarbeitet Netlify deine E-Mail-Adresse und verwaltet deine Anmeldesitzung. Das Lernprofil bleibt davon getrennt.','Netlify processes your email address for sign-in and manages your session. Your learning profile is separate.')}</p>${coachAuthMessage?`<p class="notice" role="status">${coachAuthMessage()}</p>`:''}${allowed
      ? `<p>${t('Dein Zugang ist freigeschaltet. Aktiviere KI bei der Trainingsvorbereitung.','Your access is approved. Enable AI during training setup.')}</p>${coachAccess.team?'':btn(t('Abmelden','Sign out'),'signOutCoach()','alt')}`
      : coachAccess?.unavailable && !changing
        ? `<p>${t('Der KI-Zugang ist im Moment nicht erreichbar.','AI access is currently unavailable.')}</p>${btn(t('Erneut prüfen','Check again'),'refreshCoachAccess()','alt')}`
        : `<p>${changing?t('Wähle dein Passwort.','Choose your password.'):recovering?t('Gib die E-Mail-Adresse deines Testkontos ein.','Enter the email address for your tester account.'):t('Melde dich mit deinem freigeschalteten Testkonto an. Eine Einladung erhältst du vom Projektteam.','Sign in with your approved tester account. Invitations are provided by the project team.')}</p><form onsubmit="submitCoachAuth(event)">${changing?'':`<label for="coachEmail">E-Mail</label><input id="coachEmail" type="email" autocomplete="email" required>`}${recovering?'':`<label for="coachPassword">${t('Passwort','Password')}</label><input id="coachPassword" type="password" autocomplete="${changing?'new-password':'current-password'}" ${changing?'minlength="8"':''} required>`}<button ${coachAuthBusy?'disabled':''}>${label}</button></form>${changing?'':btn(recovering?t('Zur Anmeldung','Back to sign-in'):t('Passwort vergessen','Forgot password'),`changeCoachAuth('${recovering?'login':'recovery'}')`,'link')}`}
    <p>${back}</p></section>`;
}

function changeCoachAuth(action) {
  if (coachAuthBusy) return;
  coachAuthAction = action;
  coachAuthMessage = null;
  render();
}

async function submitCoachAuth(event) {
  event.preventDefault();
  if (coachAuthBusy) return;
  const email = $('coachEmail')?.value;
  const password = $('coachPassword')?.value;
  coachAuthBusy = true;
  event.currentTarget.reset();
  render();
  try {
    const identity = await identityClient();
    if (coachAuthAction === 'recovery') {
      await identity.requestPasswordRecovery(email);
      coachAuthAction = 'login';
      coachAuthMessage = () => t('Wenn ein Konto existiert, erhältst du einen Link per E-Mail.','If the account exists, you will receive a link by email.');
    } else {
      if (coachAuthAction === 'invite') await identity.acceptInvite(coachInvite, password);
      else if (coachAuthAction === 'reset') await identity.updateUser({ password });
      else await identity.login(email, password);
      coachInvite = null;
      coachAuthAction = 'login';
      await refreshCoachAccess();
      coachAuthMessage = coachAccess?.authorized ? null : () => t('Dieses Konto ist nicht für den KI-Coach freigeschaltet.','This account is not approved for the AI coach.');
    }
  } catch {
    coachAuthMessage = () => t('Das hat nicht geklappt. Prüfe deine Eingaben oder den Einladungslink.','That did not work. Check your details or the invitation link.');
  } finally {
    coachAuthBusy = false;
    if (page === 'ai') render();
  }
}

async function signOutCoach() {
  coachOptIn = false;
  try {
    await (await identityClient()).logout();
    coachAuthMessage = null;
  } catch {
    coachAuthMessage = () => t('Die Abmeldung ist fehlgeschlagen.','Sign-out failed.');
  }
  await refreshCoachAccess();
}

async function initCoach() {
  if (!coachHosted() || !/^#(?:invite_token|recovery_token|confirmation_token)=/.test(window.location.hash)) return;
  try {
    const result = await (await identityClient()).handleAuthCallback();
    if (!result) return;
    if (result.type === 'invite') {
      coachInvite = result.token;
      coachAuthAction = 'invite';
    } else if (result.type === 'recovery') {
      coachAuthAction = 'reset';
    }
    go('ai');
    await refreshCoachAccess();
  } catch {
    coachAuthMessage = () => t('Der Zugangslink konnte nicht verarbeitet werden.','The access link could not be processed.');
    go('ai');
  }
}

function startCoachTraining() {
  coachRun = { enabled: Boolean(coachOptIn && coachAccess?.authorized), prompts: [], feedback: [], exercises: [], pending: false, failure: null };
}

function coachNotice() {
  if (!coachRun?.failure) return '';
  const reason = coachRun.failure === 429 ? t('Das KI-Nutzungslimit ist erreicht.','The AI usage limit has been reached.')
    : coachRun.failure === 401 ? t('Der KI-Zugang ist nicht mehr aktiv.','AI access is no longer active.')
    : coachRun.failure === 400 ? t('Die Antwort konnte nicht an die KI übergeben werden.','The reply could not be sent to AI.')
    : t('Die KI ist im Moment nicht verfügbar.','AI is currently unavailable.');
  return `<div class="notice" role="status">${reason} ${t('Das Training geht regelbasiert weiter.','Training continues in rule-based mode.')}</div>`;
}

async function coachReply(run, reply) {
  const prompts = [...run.prompts, prompt()];
  run.prompts = prompts;
  if (reply.length > 1000) { run.failure = 400; return; }
  const { lang, level, job, goal } = state.profile;
  const totalTurns = maxTurns();
  const turns = [...answers, reply].map((answer, index) => ({ prompt: prompts[index], reply: answer }));
  try {
    const response = await fetch(coachApi, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(13_000),
      body: JSON.stringify({ language: lang, locale: state.ui, level, scenario: coachLabels[scenario], job, goal, totalTurns, turns }),
    });
    if (!response.ok) { run.failure = response.status; return; }
    const result = await response.json();
    if (!result?.feedback || !Array.isArray(result.exercises) || (turns.length < totalTurns && !result.next?.prompt)) throw new Error();
    run.feedback[turns.length-1] = result.feedback;
    run.next = result.next;
    run.exercises = result.exercises;
  } catch {
    run.failure = 503;
  }
}

function coachAssessment(original, index, feedback) {
  const rows = [
    [t('Grammatik','Grammar'), feedback.grammar],
    [t('Wortwahl','Word choice'), feedback.vocabulary],
    [t('Ausdruck','Expression'), feedback.expression],
  ];
  return `<div class="card"><div class="eyebrow">${t('Antwort','Reply')} ${index+1} · ${t('KI-Feedback','AI feedback')}</div><div class="glass-box"><p style="margin:0">${esc(original)}</p></div><div class="notice ${feedback.accepted?'good':'warn'}">${feedback.accepted?t('Die Antwort passt zur Situation.','The reply fits the situation.'):t('Diese Antwort braucht noch etwas Überarbeitung.','This reply needs a little more work.')}</div>
    <dl>${rows.map(([label, summary])=>`<dt><b>${label}</b></dt><dd>${esc(summary)}</dd>`).join('')}</dl>
    ${feedback.issues.map(issue=>`<div class="notice ${issue.kind==='error'?'warn':''}"><b>${catName(issue.category)} · ${issue.kind==='error'?t('Fehler','Error'):t('Stilhinweis','Style suggestion')}</b><p>${esc(issue.original)} → <strong>${esc(issue.suggestion)}</strong></p>${esc(issue.explanation)}</div>`).join('')}
    <h2>${t('Eine mögliche Formulierung','One possible wording')}</h2><div class="bubble">${esc(feedback.example)}</div><div class="coach-note">${esc(feedback.encouragement)}</div></div>`;
}
