import { getDailyCaseIndex } from '../../shared/daily.ts';
import type {
  CaseOption,
  DifficultyLevel,
  DossierItem,
  OptionId,
  PublicDailyCase,
} from '../../shared/types';

export type AuthorCase = {
  caseId: string;
  caseNumber: string;
  title: string;
  location: string;
  timeWindow: string;
  difficulty: DifficultyLevel;
  briefing: string;
  items: DossierItem[];
  contradictionPair: [string, string];
  contradictionExplanation: string;
  hints: [string, string, string];
  question: string;
  options: CaseOption[];
  correctOptionId: OptionId;
  explanation: string;
};

export const CASE_CATALOG: readonly AuthorCase[] = [
  {
    caseId: 'case-01-missing-transmission',
    caseNumber: 'CASE-01',
    title: 'The Missing Transmission',
    location: 'Outpost Theta — Relay Wing',
    timeWindow: '02:30 – 03:15 UTC',
    difficulty: 'Recruit',
    briefing:
      'Outpost Theta failed to broadcast its mandatory 03:00 UTC telemetry burst to Orbital Command. Initial station alerts suggested a solar storm or sudden power drop, yet station reserves remain full. Review the Relay Wing dossier to determine why the 03:00 transmission never left the station.',
    items: [
      {
        id: 'EV-1',
        category: 'evidence',
        title: 'Dish Servo Diagnostic',
        source: 'Automated Antenna Array',
        timestamp: '00:00 – 06:00 UTC',
        summary: 'Parabolic dish azimuth remained locked at 142.4° all night.',
        detail:
          'Servo calibration telemetry shows 0.00° positional drift and zero mechanical fault codes between 00:00 and 06:00 UTC.',
      },
      {
        id: 'EV-2',
        category: 'evidence',
        title: 'Power Bus & Battery Log',
        source: 'Substation Telemetry',
        timestamp: '02:45 – 03:15 UTC',
        summary: 'Primary grid load held at 100%; backup batteries never engaged.',
        detail:
          'Voltage remained steady at 240.1V throughout the broadcast window. Zero brownouts or breaker trips occurred.',
      },
      {
        id: 'WIT-1',
        category: 'witness',
        title: 'Statement: Tech Officer Vance',
        source: 'Staff Interview',
        timestamp: '06:10 UTC',
        summary: 'Claims to have slept from 02:30 to 04:00 with no Relay Room entry.',
        detail:
          '"I was asleep in Quarters B from 02:30 to 04:00 UTC. Nobody entered the Relay Room because my biometric keycard is the only active night card."',
      },
      {
        id: 'WIT-2',
        category: 'witness',
        title: 'Statement: Night Watch Sato',
        source: 'Staff Interview',
        timestamp: '06:25 UTC',
        summary: 'Confirms skies and atmospheric sensors were completely clear.',
        detail:
          '"Atmospheric array readings were flat at 03:00 UTC. No geomagnetic storm or ionospheric interference crossed this sector."',
      },
      {
        id: 'LOG-1',
        category: 'timeline',
        title: 'Relay Room Access Log',
        source: 'Biometric Door Controller',
        timestamp: '02:54 – 03:03 UTC',
        summary: 'Keycard #V-09 (Vance) unlocked the Relay Room at 02:54 UTC.',
        detail:
          '02:54:12 UTC — DOOR_UNLOCK (Card #V-09, Tech Officer Vance). 03:03:04 UTC — DOOR_EXIT_SENSOR triggered.',
      },
      {
        id: 'LOG-2',
        category: 'timeline',
        title: 'Transmitter Console Audit',
        source: 'Console 1 Kernel Log',
        timestamp: '02:58 UTC',
        summary: 'Manual CARRIER_MUTE command issued locally from Console 1.',
        detail:
          '02:58:00 UTC — LOCAL_TERMINAL_CMD: CARRIER_MUTE_ON executed physically from Relay Room Console 1, suppressing the 03:00 burst.',
      },
    ],
    contradictionPair: ['WIT-1', 'LOG-1'],
    contradictionExplanation:
      'Tech Officer Vance claimed to be asleep in Quarters B from 02:30 to 04:00 UTC and insisted no one entered the Relay Room, directly contradicting LOG-1, which proves Vance’s biometric keycard (#V-09) unlocked the Relay Room at 02:54 UTC.',
    hints: [
      'Check whether environmental or hardware failures are already ruled out by EV-1, EV-2, and WIT-2.',
      'Compare Tech Officer Vance’s alibi in WIT-1 against the physical door controller records.',
      'Someone with night biometric access was inside the Relay Room when Console 1 executed CARRIER_MUTE at 02:58 UTC.',
    ],
    question: 'What actually caused Outpost Theta to miss the 03:00 UTC transmission?',
    options: [
      {
        id: 'A',
        label: 'Geomagnetic Solar Interference',
        description: 'Atmospheric storm noise blocked the 03:00 UTC carrier signal.',
      },
      {
        id: 'B',
        label: 'Main Grid Brownout',
        description: 'A substation power drop disabled the transmitter before 03:00 UTC.',
      },
      {
        id: 'C',
        label: 'Manual Muting by Tech Officer Vance',
        description: 'Vance entered the Relay Room at 02:54 and muted Console 1 at 02:58 UTC.',
      },
      {
        id: 'D',
        label: 'Antenna Servo Drift',
        description: 'The parabolic dish rotated off-target and failed to lock onto orbit.',
      },
    ],
    correctOptionId: 'C',
    explanation:
      'EV-1 rules out antenna drift, EV-2 rules out a power brownout, and WIT-2 rules out a solar storm. LOG-1 proves Tech Officer Vance’s biometric card entered the Relay Room at 02:54 UTC—contradicting Vance’s alibi in WIT-1—and LOG-2 confirms the carrier was manually muted locally from Console 1 at 02:58 UTC while Vance was inside.',
  },
  {
    caseId: 'case-02-locked-laboratory',
    caseNumber: 'CASE-02',
    title: 'The Locked Laboratory',
    location: 'Sub-Level Vault Lab 4',
    timeWindow: '21:00 – 22:00 UTC',
    difficulty: 'Operator',
    briefing:
      'A prototype cipher drive vanished from Vault Lab 4 between 21:00 and 22:00 UTC. The main vault door remained deadbolted with zero forced entry, and Dr. Nair claims the lab was sealed tight. Examine the lab records to uncover how the drive was taken.',
    items: [
      {
        id: 'EV-1',
        category: 'evidence',
        title: 'Vent & Main Door Inspection',
        source: 'Physical Security Forensics',
        timestamp: '22:05 UTC',
        summary: 'Ceiling vent dust undisturbed; main door deadbolted 21:00–22:00.',
        detail:
          'Thick dust inside the HVAC duct shows zero finger or tool marks. The main magnetic deadbolt remained locked from 21:00 until security arrival.',
      },
      {
        id: 'EV-2',
        category: 'evidence',
        title: 'Vault Dock Terminal',
        source: 'Workstation Hardware Log',
        timestamp: '21:41 UTC',
        summary: 'Drive ejected locally via Dr. Nair’s physical hardware token.',
        detail:
          '21:41:19 UTC — EJECT_CIPHER_DRIVE executed locally. Command requires physical USB insertion of Dr. Nair’s encrypted hardware token.',
      },
      {
        id: 'WIT-1',
        category: 'witness',
        title: 'Statement: Dr. Nair',
        source: 'Lead Cryptographer Interview',
        timestamp: '22:20 UTC',
        summary: 'Claims Airlock 4B is broken and cannot open.',
        detail:
          '"I left Vault Lab 4 at 21:00 and stayed in the Deck 1 lounge until 22:15. Nobody could have slipped out the back—Cargo Airlock 4B broke weeks ago and cannot open."',
      },
      {
        id: 'WIT-2',
        category: 'witness',
        title: 'Statement: Intern Cho',
        source: 'Staff Interview',
        timestamp: '22:30 UTC',
        summary: 'Saw Dr. Nair’s coat in the lounge at 21:40, but not Dr. Nair.',
        detail:
          '"I walked through the Deck 1 lounge at 21:40 UTC. Dr. Nair’s coat was draped over a chair, but Dr. Nair wasn’t anywhere in the lounge."',
      },
      {
        id: 'LOG-1',
        category: 'timeline',
        title: 'Cargo Airlock 4B Telemetry',
        source: 'Pressure & Hatch Sensor',
        timestamp: '21:44 UTC',
        summary: 'Airlock 4B unsealed and cycled from inside Lab 4 at 21:44 UTC.',
        detail:
          '21:44:02 UTC — AIRLOCK_4B_UNSEAL initiated from interior Vault Lab 4 panel using Dr. Nair’s hardware token.',
      },
      {
        id: 'LOG-2',
        category: 'timeline',
        title: 'Corridor Camera Frame #884',
        source: 'Main Door CCTV',
        timestamp: '21:00 UTC',
        summary: 'Dr. Nair tapped the exterior reader from inside without exiting.',
        detail:
          'At 21:00:08 UTC, Dr. Nair reached around the doorframe to badge out while holding the latch, remaining inside Vault Lab 4 as the door closed.',
      },
    ],
    contradictionPair: ['WIT-1', 'LOG-1'],
    contradictionExplanation:
      'Dr. Nair claimed Cargo Airlock 4B had been broken for weeks and could not open (WIT-1), directly contradicting LOG-1, which proves Airlock 4B unsealed and cycled from inside Vault Lab 4 at 21:44 UTC.',
    hints: [
      'Check if anyone could have entered or exited through the ceiling ducts or main door after 21:00 UTC.',
      'Compare Dr. Nair’s statement about Cargo Airlock 4B with the airlock’s own pressure telemetry.',
      'Notice how LOG-2 explains why Dr. Nair appeared to leave at 21:00 while still inside to eject the drive at 21:41.',
    ],
    question: 'How was the cipher drive stolen from the locked laboratory?',
    options: [
      {
        id: 'A',
        label: 'Intern Cho Crawled Through the HVAC Duct',
        description: 'Cho bypassed the main door via the ceiling vents and stole the drive.',
      },
      {
        id: 'B',
        label: 'Remote Network Hack',
        description: 'An external intruder ejected the drive remotely from Deck 1.',
      },
      {
        id: 'C',
        label: 'Dr. Nair Staged Leaving and Exited via Airlock 4B',
        description: 'Nair stayed inside at 21:00, ejected the drive at 21:41, and left via Airlock 4B.',
      },
      {
        id: 'D',
        label: 'Unlogged Guard Forced the Main Deadbolt',
        description: 'A night guard picked the main vault door after Dr. Nair left at 21:00.',
      },
    ],
    correctOptionId: 'C',
    explanation:
      'EV-1 eliminates the ceiling vents and forced entry, and EV-2 proves the drive required physical insertion of Dr. Nair’s token at 21:41 UTC. LOG-2 reveals Dr. Nair faked exiting at 21:00 UTC, WIT-2 confirms Nair was absent from the Deck 1 lounge at 21:40, and LOG-1 refutes WIT-1 by recording Nair cycling out through Cargo Airlock 4B at 21:44 UTC.',
  },
  {
    caseId: 'case-03-silent-witness',
    caseNumber: 'CASE-03',
    title: 'The Silent Witness',
    location: 'Cryptographic Server Cage 2',
    timeWindow: '18:00 – 18:35 UTC',
    difficulty: 'Analyst',
    briefing:
      'Master encryption keys were copied from Server Cage 2 at 18:18 UTC while Camera 3 was looped. Operator Mirek, the sole person inside the cage, claims he was knocked unconscious at 18:10 and heard nothing. Verify his testimony against the medical and access logs.',
    items: [
      {
        id: 'EV-1',
        category: 'evidence',
        title: 'Medical Biometric Band Dump',
        source: 'Wearable Health Telemetry',
        timestamp: '18:00 – 18:35 UTC',
        summary: 'Resting heart rate held steady at 64 bpm with zero impact spike.',
        detail:
          'Operator Mirek’s wrist monitor shows continuous 64–66 bpm calm resting vitals from 18:00 to 18:35 UTC, with 0g accelerometer shock.',
      },
      {
        id: 'EV-2',
        category: 'evidence',
        title: 'Terminal B USB Port Log',
        source: 'Server Hardware Audit',
        timestamp: '18:18 UTC',
        summary: 'Drive DEV-88 mounted locally inside Mirek’s locked cage.',
        detail:
          '18:18:07 UTC — Mass storage DEV-88 attached to Terminal B inside Server Cage 2; 420 MB key bundle copied.',
      },
      {
        id: 'WIT-1',
        category: 'witness',
        title: 'Statement: Operator Mirek',
        source: 'Medical Bay Debrief',
        timestamp: '19:00 UTC',
        summary: 'Claims an intruder struck him unconscious from 18:10 to 18:35.',
        detail:
          '"Someone slipped behind me at 18:10 UTC and knocked me out cold until 18:35. My biometric band was strapped on the whole time and proves I collapsed."',
      },
      {
        id: 'WIT-2',
        category: 'witness',
        title: 'Statement: Archivist Elena',
        source: 'Hallway Witness',
        timestamp: '19:15 UTC',
        summary: 'Watched the sole exterior hallway from 18:05 to 18:30 UTC.',
        detail:
          '"I cataloged crates right outside the server wing corridor from 18:05 to 18:30 UTC. Nobody walked toward Server Cage 2."',
      },
      {
        id: 'LOG-1',
        category: 'timeline',
        title: 'Camera 3 Loop Command Log',
        source: 'Security Console Audit',
        timestamp: '18:15 UTC',
        summary: 'Camera 3 switched to a 10-minute loop from Mirek’s keyboard.',
        detail:
          '18:15:22 UTC — LOOP_FEED_10M issued via physical keyboard attached to Mirek’s Cage 2 workstation.',
      },
      {
        id: 'LOG-2',
        category: 'timeline',
        title: 'Server Cage 2 Door Log',
        source: 'Magnetic Latch Sensor',
        timestamp: '17:50 – 18:35 UTC',
        summary: 'Cage remained bolted from the inside with zero external swipes.',
        detail:
          'Door closed and interior thumb-turn engaged at 17:50 UTC. Zero badge reads or latch openings until paramedics arrived at 18:36 UTC.',
      },
    ],
    contradictionPair: ['WIT-1', 'EV-1'],
    contradictionExplanation:
      'Operator Mirek claimed he was struck unconscious at 18:10 UTC and cited his biometric band as proof (WIT-1), directly contradicting EV-1, which shows a flat 64–66 bpm resting heart rate and zero physical impact spike.',
    hints: [
      'Examine the physical evidence tied directly to Mirek’s claim about losing consciousness.',
      'Compare Mirek’s statement in WIT-1 with the actual telemetry in EV-1.',
      'WIT-2 and LOG-2 confirm no outsider entered Server Cage 2 while Camera 3 was looped at 18:15 UTC.',
    ],
    question: 'Who disabled Camera 3 and copied the encryption keys at 18:18 UTC?',
    options: [
      {
        id: 'A',
        label: 'An Unidentified Intruder Who Picked the Cage',
        description: 'An outsider slipped past Elena, knocked Mirek out, and cloned the keys.',
      },
      {
        id: 'B',
        label: 'Operator Mirek Staged the Attack',
        description: 'Mirek remained conscious inside the locked cage, looped Camera 3, and copied the keys.',
      },
      {
        id: 'C',
        label: 'Archivist Elena via Remote Terminal',
        description: 'Elena bypassed the cage lock remotely from the hallway crate station.',
      },
      {
        id: 'D',
        label: 'Automated Backup Script',
        description: 'A scheduled maintenance script looped Camera 3 and backed up keys to DEV-88.',
      },
    ],
    correctOptionId: 'B',
    explanation:
      'LOG-2 and WIT-2 establish that nobody entered Server Cage 2 from outside between 17:50 and 18:35 UTC. EV-1 exposes Mirek’s WIT-1 alibi as false—his wrist band recorded zero impact and a calm 64 bpm heart rate. While supposedly unconscious, Mirek’s console looped Camera 3 (LOG-1) and Terminal B inside his cage copied the keys to DEV-88 (EV-2).',
  },
  {
    caseId: 'case-04-midnight-archive',
    caseNumber: 'CASE-04',
    title: 'The Midnight Archive',
    location: 'Central Records — Midnight Vault',
    timeWindow: '00:00 – 01:00 UTC',
    difficulty: 'Specialist',
    briefing:
      'A classified microfiche canister disappeared from the Midnight Vault at 00:28 UTC. Only Supervisor Ward, Courier Novak, and Archivist Hale were on roster after midnight. Cross-reference the parcel weights, gate barriers, and stairwell logs to identify the thief.',
    items: [
      {
        id: 'EV-1',
        category: 'evidence',
        title: 'Vault Shelf Weight Sensor',
        source: 'Microfiche Rack B',
        timestamp: '00:28 UTC',
        summary: 'Canister #MF-19 (0.42 kg) lifted from Rack B at 00:28 UTC.',
        detail:
          'Load cell recorded an exact -0.42 kg drop at 00:28:11 UTC when Canister #MF-19 was removed.',
      },
      {
        id: 'EV-2',
        category: 'evidence',
        title: 'Courier Transit Pouch Audit',
        source: 'Gate 2 Inspection Scale',
        timestamp: '00:45 UTC',
        summary: 'Novak’s pouch factory seal was intact and weighed exactly 1.10 kg.',
        detail:
          'Courier Novak’s locked pouch matched its pre-dispatch manifest weight (1.10 kg) with zero extra 0.42 kg cargo and an unbroken factory seal.',
      },
      {
        id: 'WIT-1',
        category: 'witness',
        title: 'Statement: Supervisor Ward',
        source: 'Management Debrief',
        timestamp: '01:20 UTC',
        summary: 'States he exited North Gate at 00:10 UTC and drove straight home.',
        detail:
          '"I signed off at 00:05 UTC, drove out the North Gate at 00:10 UTC, and never returned to the archive."',
      },
      {
        id: 'WIT-2',
        category: 'witness',
        title: 'Statement: Archivist Hale',
        source: 'Staff Debrief',
        timestamp: '01:30 UTC',
        summary: 'Claims to have stayed at the front desk while Novak entered the vault.',
        detail:
          '"I never left the front desk until 00:35 UTC. Only Courier Novak walked down the vault corridor before 00:30."',
      },
      {
        id: 'LOG-1',
        category: 'timeline',
        title: 'North Gate Vehicle Barrier',
        source: 'LPR Camera & Gate Log',
        timestamp: '00:10 UTC',
        summary: 'Ward’s car exited North Gate at 00:10 UTC with visual guard ID.',
        detail:
          '00:10:04 UTC — Plate scan + dashcam confirmed Supervisor Ward driving solo off-site; no re-entry recorded.',
      },
      {
        id: 'LOG-2',
        category: 'timeline',
        title: 'Internal Stairwell & Corridor Log',
        source: 'Sub-Access Controller',
        timestamp: '00:15 – 00:35 UTC',
        summary: 'Hale’s PIN opened the desk-to-vault stairwell at 00:25; Novak never entered.',
        detail:
          'Zero badges entered the main vault corridor. At 00:25:09 UTC, Archivist Hale’s master PIN unlocked the internal stairwell directly linking Front Desk to the Midnight Vault.',
      },
    ],
    contradictionPair: ['WIT-2', 'LOG-2'],
    contradictionExplanation:
      'Archivist Hale claimed to stay at the front desk until 00:35 while only Courier Novak entered the vault corridor (WIT-2), directly contradicting LOG-2, which proves Novak never entered the corridor and Hale’s PIN unlocked the internal vault stairwell at 00:25 UTC.',
    hints: [
      'Check which alibis are independently confirmed by physical scales or gate cameras.',
      'Compare Archivist Hale’s claim about staying at the front desk against the internal stairwell logs.',
      'Note the timing: Hale’s PIN opened the vault stairwell at 00:25 UTC, three minutes before the shelf weight dropped at 00:28 UTC.',
    ],
    question: 'Who removed the classified microfiche canister at 00:28 UTC?',
    options: [
      {
        id: 'A',
        label: 'Courier Novak',
        description: 'Novak slipped into the vault before 00:30 and hid the canister in the transit pouch.',
      },
      {
        id: 'B',
        label: 'Supervisor Ward',
        description: 'Ward doubled back on foot after 00:10 UTC to raid Rack B.',
      },
      {
        id: 'C',
        label: 'Archivist Hale',
        description: 'Hale used the internal desk-to-vault stairwell at 00:25 and took the canister at 00:28.',
      },
      {
        id: 'D',
        label: 'Scale Calibration Drift',
        description: 'Shelf Rack B suffered a sensor fault and the canister was never moved.',
      },
    ],
    correctOptionId: 'C',
    explanation:
      'LOG-1 clears Supervisor Ward (confirmed off-site at 00:10 UTC), and EV-2 clears Courier Novak (intact seal and exact 1.10 kg weight without the 0.42 kg canister). LOG-2 directly contradicts Archivist Hale’s statement in WIT-2: Novak never entered the vault corridor, while Hale’s master PIN unlocked the internal stairwell at 00:25 UTC—just before the 00:28 UTC theft (EV-1).',
  },
  {
    caseId: 'case-05-disappearing-signal',
    caseNumber: 'CASE-05',
    title: 'The Disappearing Signal',
    location: 'Deep-Array Receiver 7',
    timeWindow: '04:00 – 04:30 UTC',
    difficulty: 'Ghost',
    briefing:
      'Deep-Array Receiver 7 went dark at 04:12 UTC just as a rogue encrypted burst appeared on Band 9. Chief Engineer Rourke blames an orbital satellite outage, yet Harbor Relay Tower C logged an unexpected transmission. Piece together how the blackout and rogue burst connect.',
    items: [
      {
        id: 'EV-1',
        category: 'evidence',
        title: 'Spectrum Analyzer Capture',
        source: 'RF Monitoring Station',
        timestamp: '04:12 – 04:19 UTC',
        summary: 'Band 9 burst aimed on a terrestrial 285° bearing toward Harbor Tower C.',
        detail:
          'Phase-array triangulation places the Band 9 transmission at 0° elevation on azimuth 285°—a ground-level line straight from Receiver 7 to Harbor Tower C.',
      },
      {
        id: 'EV-2',
        category: 'evidence',
        title: 'Receiver 7 Fiber Inspection',
        source: 'Line Continuity Test',
        timestamp: '04:40 UTC',
        summary: 'Fiber splice intact; blackout caused by a 999 dB software squelch setting.',
        detail:
          'Zero physical attenuation on the fiber trunk. Normal telemetry ceased solely because the software squelch threshold was raised to 999 dB.',
      },
      {
        id: 'WIT-1',
        category: 'witness',
        title: 'Statement: Chief Engineer Rourke',
        source: 'Operations Briefing',
        timestamp: '05:00 UTC',
        summary: 'Insists squelch is hardware-locked and blames an orbital satellite.',
        detail:
          '"Receiver 7’s squelch filter is hardware-locked and cannot be altered via software or remote session. An orbital satellite dropout at 04:12 caused the loss."',
      },
      {
        id: 'WIT-2',
        category: 'witness',
        title: 'Statement: Harbor Tower C Operator',
        source: 'Relay Log Inquiry',
        timestamp: '05:10 UTC',
        summary: 'Received a burst from Receiver 7’s direction at 04:14 UTC.',
        detail:
          '"Our coastal dish picked up an unscheduled encrypted burst from 105°—directly facing Receiver 7—at 04:14 UTC on Priority Channel 9."',
      },
      {
        id: 'LOG-1',
        category: 'timeline',
        title: 'Remote SSH Admin Audit',
        source: 'Receiver 7 Kernel Audit',
        timestamp: '04:11:40 UTC',
        summary: 'Rourke’s SSH session executed set_squelch_db 999 twenty seconds early.',
        detail:
          '04:11:40 UTC — SSH session UID=rourke issued command `set_squelch_db 999`, silencing normal telemetry reporting.',
      },
      {
        id: 'LOG-2',
        category: 'timeline',
        title: 'Orbital Constellation Status',
        source: 'Sector 7 Tracking',
        timestamp: '04:00 – 04:30 UTC',
        summary: 'All Sector 7 satellites maintained 99.98% uptime with zero dropouts.',
        detail:
          'Every orbital transponder in Sector 7 operated within nominal parameters throughout the 04:00–04:30 UTC window.',
      },
    ],
    contradictionPair: ['WIT-1', 'LOG-1'],
    contradictionExplanation:
      'Chief Engineer Rourke claimed Receiver 7’s squelch filter is hardware-locked and cannot be changed via software or remote session (WIT-1), directly contradicting LOG-1, which records Rourke’s own SSH session issuing `set_squelch_db 999` at 04:11:40 UTC.',
    hints: [
      'Verify whether any orbital satellite actually failed during 04:00–04:30 UTC.',
      'Check Rourke’s technical claim about the squelch filter in WIT-1 against the remote admin audit.',
      'Combine EV-1 and WIT-2 to see where the Band 9 signal actually traveled.',
    ],
    question: 'What explains the 04:12 UTC Receiver 7 blackout and the Band 9 burst?',
    options: [
      {
        id: 'A',
        label: 'Sector 7 Orbital Satellite Failure',
        description: 'A satellite transponder dropout severed telemetry and scrambled Band 9.',
      },
      {
        id: 'B',
        label: 'Severed Fiber Trunk Line',
        description: 'Physical fiber damage cut Receiver 7 off while a stray reflection hit Tower C.',
      },
      {
        id: 'C',
        label: 'Rourke Remotely Muted Telemetry to Cover a Terrestrial Burst',
        description: 'Rourke ran set_squelch_db 999 via SSH to hide a rogue ground transmission to Harbor Tower C.',
      },
      {
        id: 'D',
        label: 'Unauthorized Intruder Inside Harbor Tower C',
        description: 'Harbor Tower C transmitted backward toward Receiver 7 and overloaded its dish.',
      },
    ],
    correctOptionId: 'C',
    explanation:
      'LOG-2 rules out an orbital satellite failure, and EV-2 rules out physical fiber damage by showing a 999 dB software squelch setting. LOG-1 directly contradicts Rourke’s claim in WIT-1 by proving Rourke’s SSH account set the squelch to 999 dB at 04:11:40 UTC—twenty seconds before Receiver 7 beamed the unauthorized terrestrial burst toward Harbor Tower C (EV-1, WIT-2).',
  },
  {
    caseId: 'case-06-cold-relay',
    caseNumber: 'CASE-06',
    title: 'The Cold Relay',
    location: 'Arctic Station K-2 — Generator Wing',
    timeWindow: '18:45 – 19:20 UTC',
    difficulty: 'Operator',
    briefing:
      'Arctic Station K-2 lost backup power at 19:05 UTC, freezing the external communications relay. Early guesses blamed sub-zero fuel gelling or a polar gale, but valve forensics tell another story. Determine why the backup generator shut down.',
    items: [
      {
        id: 'EV-1',
        category: 'evidence',
        title: 'Fuel Line Lab Sample',
        source: 'Station Chem Bench',
        timestamp: '19:20 UTC',
        summary: 'Fuel remained completely liquid at -18°C with full anti-gel additive.',
        detail:
          'Viscosity test passed with 0% paraffin waxing or ice crystals inside the feed line.',
      },
      {
        id: 'EV-2',
        category: 'evidence',
        title: 'Intake Shutoff Valve V-4',
        source: 'Mechanical Inspection',
        timestamp: '19:15 UTC',
        summary: 'Valve V-4 turned 90° to CLOSED with fresh brass wrench marks.',
        detail:
          'Bright metal scoring on the collar matches a torque wrench jaw; the valve could not close by vibration.',
      },
      {
        id: 'WIT-1',
        category: 'witness',
        title: 'Statement: Mechanic Patel',
        source: 'Crew Debrief',
        timestamp: '19:35 UTC',
        summary: 'Claims nobody entered Generator Room B after 18:50 UTC.',
        detail:
          '"I left Valve V-4 open at 18:50 UTC. Nobody stepped into Generator Room B after that because the corridor floodlight tripped at 18:55."',
      },
      {
        id: 'WIT-2',
        category: 'witness',
        title: 'Statement: Meteorologist Kim',
        source: 'Weather Desk',
        timestamp: '19:40 UTC',
        summary: 'Confirms wind and storm sensors stayed calm all evening.',
        detail:
          '"External wind gusts stayed under 18 knots all evening; there was no storm surge or exterior impact on the generator housing."',
      },
      {
        id: 'LOG-1',
        category: 'timeline',
        title: 'Room B Thermal Camera',
        source: 'Infrared Safety Monitor',
        timestamp: '19:01 – 19:04 UTC',
        summary: 'A person entered Room B at 19:01, approached V-4, and left at 19:04.',
        detail:
          'Infrared silhouette entered Generator Room B at 19:01:12 UTC, stopped at Intake Valve V-4 for 40 seconds, and exited at 19:04:08 UTC.',
      },
      {
        id: 'LOG-2',
        category: 'timeline',
        title: 'Tool Locker RFID Audit',
        source: 'Maintenance Crib',
        timestamp: '18:59 – 19:06 UTC',
        summary: 'Torque wrench #TW-07 checked out using Patel’s RFID ring.',
        detail:
          '18:59:10 UTC — Torque wrench #TW-07 unlocked by RFID Ring #P-14 (Mechanic Patel); returned at 19:06:02 UTC.',
      },
    ],
    contradictionPair: ['WIT-1', 'LOG-1'],
    contradictionExplanation:
      'Mechanic Patel claimed nobody entered Generator Room B after 18:50 UTC (WIT-1), directly contradicting the infrared monitor in LOG-1, which recorded a person entering Room B at 19:01 UTC and stopping at Valve V-4 until 19:04 UTC.',
    hints: [
      'Check EV-1 and WIT-2 first to eliminate weather and fuel freezing.',
      'Compare Mechanic Patel’s claim about Room B entry with the thermal camera record.',
      'Match the exact timestamps between the thermal footage (LOG-1) and the RFID tool locker (LOG-2).',
    ],
    question: 'What caused the 19:05 UTC generator failure at Arctic Station K-2?',
    options: [
      {
        id: 'A',
        label: 'Sub-Zero Fuel Gelling',
        description: 'Cold temperatures froze the diesel line and starved the generator.',
      },
      {
        id: 'B',
        label: 'Polar Gale Intake Collapse',
        description: 'Severe storm winds damaged the external generator intake.',
      },
      {
        id: 'C',
        label: 'Mechanic Patel Manually Closed Valve V-4',
        description: 'Patel checked out torque wrench #TW-07 at 18:59 and shut Valve V-4 inside Room B.',
      },
      {
        id: 'D',
        label: 'Vibration-Induced Valve Slip',
        description: 'Engine vibration caused Valve V-4 to drift shut by itself at 19:05 UTC.',
      },
    ],
    correctOptionId: 'C',
    explanation:
      'EV-1 proves the fuel did not gel, and WIT-2 confirms no storm occurred. EV-2 shows Valve V-4 was forcibly closed with a wrench. LOG-1 refutes Patel’s WIT-1 claim that nobody entered Room B after 18:50, capturing someone at Valve V-4 from 19:01 to 19:04 UTC—matching Patel’s RFID checkout of torque wrench #TW-07 from 18:59 to 19:06 UTC (LOG-2).',
  },
  {
    caseId: 'case-07-phantom-beacon',
    caseNumber: 'CASE-07',
    title: 'The Phantom Beacon',
    location: 'Coastal Rescue Sector 9',
    timeWindow: '11:00 – 12:30 UTC',
    difficulty: 'Analyst',
    briefing:
      'At 11:30 UTC, Rescue Control received an emergency distress ping bearing Submarine Nautilus-3’s hull ID from Trench Sector 9. Yet Nautilus-3 docked intact an hour later, reporting zero emergencies. Investigate who broadcast the decoy beacon.',
    items: [
      {
        id: 'EV-1',
        category: 'evidence',
        title: 'Acoustic Ping Multipath Analysis',
        source: 'Hydrophone Array',
        timestamp: '11:30 UTC',
        summary: 'Distress ping showed 0 ms deep-water echo—originated at the surface.',
        detail:
          'True deep-trench transmissions produce a 140 ms seabed/surface bounce. The 11:30 UTC ping came from sea level with zero hull resonance.',
      },
      {
        id: 'EV-2',
        category: 'evidence',
        title: 'Buoy #14 Transponder Inspection',
        source: 'Coast Guard Recovery',
        timestamp: '13:05 UTC',
        summary: 'Cloned Nautilus-3 ID chip wired to Buoy #14’s auxiliary port.',
        detail:
          'Surface Relay Buoy #14 contained an unauthorized programmable ID chip broadcasting Nautilus-3’s distress code at 11:30 UTC.',
      },
      {
        id: 'WIT-1',
        category: 'witness',
        title: 'Statement: Harbor Pilot Mercer',
        source: 'Dockside Interview',
        timestamp: '13:20 UTC',
        summary: 'Claims Buoy #14’s casing was sealed and untouched at 11:25 UTC.',
        detail:
          '"I moored Launch Boat 2 beside Buoy #14 around 11:25 UTC for a visual check. Its maintenance hatch was completely sealed and untouched."',
      },
      {
        id: 'WIT-2',
        category: 'witness',
        title: 'Statement: Sub Commander Silva',
        source: 'Naval Debrief',
        timestamp: '12:50 UTC',
        summary: 'Confirms Nautilus-3 held radio silence outside Trench Sector 9.',
        detail:
          '"Nautilus-3 operated under strict Exercise Radio Silence from 10:00 to 12:30 UTC and never entered Trench Sector 9."',
      },
      {
        id: 'LOG-1',
        category: 'timeline',
        title: 'Buoy #14 Tamper & Hatch Log',
        source: 'Buoy Telemetry',
        timestamp: '11:24 – 11:28 UTC',
        summary: 'Buoy #14 maintenance hatch opened at 11:24 and resealed at 11:28 UTC.',
        detail:
          '11:24:15 UTC — HATCH_OPEN_ALERT. 11:28:04 UTC — AUX_PORT_CONNECTED & HATCH_CLOSED.',
      },
      {
        id: 'LOG-2',
        category: 'timeline',
        title: 'Harbor AIS & GPS Radar',
        source: 'Coastal Traffic Control',
        timestamp: '11:00 – 11:45 UTC',
        summary: 'Launch Boat 2 was the sole vessel within 5 km of Buoy #14.',
        detail:
          'Radar and AIS tracking confirm zero other surface craft approached within 5 km of Buoy #14 between 11:00 and 11:45 UTC.',
      },
    ],
    contradictionPair: ['WIT-1', 'LOG-1'],
    contradictionExplanation:
      'Harbor Pilot Mercer stated Buoy #14’s maintenance hatch was sealed and untouched at 11:25 UTC (WIT-1), directly contradicting Buoy #14’s internal tamper log in LOG-1, which recorded the hatch open from 11:24 to 11:28 UTC.',
    hints: [
      'Check EV-1 and WIT-2 to confirm whether the ping could have come from the submarine itself.',
      'Compare Harbor Pilot Mercer’s visual check claim in WIT-1 with Buoy #14’s hatch telemetry.',
      'LOG-2 reveals which vessel was alone beside Buoy #14 when the auxiliary port was wired at 11:28 UTC.',
    ],
    question: 'Who was responsible for the phantom 11:30 UTC distress signal?',
    options: [
      {
        id: 'A',
        label: 'Sub Commander Silva',
        description: 'Nautilus-3 accidentally triggered its emergency ping inside Trench Sector 9.',
      },
      {
        id: 'B',
        label: 'Harbor Pilot Mercer',
        description: 'Mercer opened Buoy #14 from Launch Boat 2 at 11:24–11:28 and wired the cloned ID chip.',
      },
      {
        id: 'C',
        label: 'Acoustic Echo Anomaly',
        description: 'Subsea thermal layers bounced an older training ping onto Rescue Control.',
      },
      {
        id: 'D',
        label: 'Uncharted Fishing Trawler',
        description: 'An unlogged passing trawler wired the chip to Buoy #14 at 11:25 UTC.',
      },
    ],
    correctOptionId: 'B',
    explanation:
      'EV-1 proves the signal originated at the surface, not deep water, and EV-2 found a cloned Nautilus-3 chip wired inside Buoy #14. LOG-1 refutes Mercer’s WIT-1 claim that the buoy was sealed at 11:25 UTC—logging the hatch open from 11:24 to 11:28 UTC—while LOG-2 proves Mercer’s Launch Boat 2 was the only vessel within 5 km.',
  },
  {
    caseId: 'case-08-redacted-telemetry',
    caseNumber: 'CASE-08',
    title: 'The Redacted Telemetry',
    location: 'Orbital Launch Control — Flight Deck',
    timeWindow: '15:00 – 15:05 UTC',
    difficulty: 'Specialist',
    briefing:
      'During Test Flight X-12, 45 seconds of telemetry between 15:02:15 and 15:03:00 UTC were redacted from the official flight packet. Flight Director Okafor insists the rocket flew straight while the antenna glitched. Audit the launch records to find what happened during those 45 seconds.',
    items: [
      {
        id: 'EV-1',
        category: 'evidence',
        title: 'Recovered Checksum Fragment',
        source: 'Raw Packet Buffer',
        timestamp: '15:02:15 – 15:03:00 UTC',
        summary: 'RCS Side-Thruster B fired for 45 s, shifting inclination by 3.2°.',
        detail:
          'Unencrypted header parity bits recovered from buffer memory prove Side-Thruster B burned continuously for 45 seconds, altering orbital inclination +3.2°.',
      },
      {
        id: 'EV-2',
        category: 'evidence',
        title: 'Pre-Launch Payload Scale',
        source: 'Integration Bay',
        timestamp: '13:40 UTC',
        summary: 'Verified payload mass was 412.0 kg (below the 450.0 kg ceiling).',
        detail:
          'Load-cell certification confirms the payload remained well inside mass and center-of-gravity limits.',
      },
      {
        id: 'WIT-1',
        category: 'witness',
        title: 'Statement: Flight Director Okafor',
        source: 'Post-Flight Inquiry',
        timestamp: '16:00 UTC',
        summary: 'Insists no side-thrusters fired and inclination remained at 0.0°.',
        detail:
          '"No side-thrusters fired during ascent. The vehicle stayed locked on its exact 0.0° baseline inclination for the entire flight."',
      },
      {
        id: 'WIT-2',
        category: 'witness',
        title: 'Statement: Propulsion Lead Diaz',
        source: 'Telemetry Review',
        timestamp: '16:15 UTC',
        summary: 'Confirms main engine pressure held at 100.2% with zero flameout.',
        detail:
          '"Main chamber pressure stayed nominal at 100.2% from 15:00 to 15:05 UTC. There was zero flameout or thrust instability."',
      },
      {
        id: 'LOG-1',
        category: 'timeline',
        title: 'Antenna Thermal & Carrier Log',
        source: 'Ground Dish Telemetry',
        timestamp: '15:00 – 15:05 UTC',
        summary: 'Antenna stayed cool at 41°C; packet gap came from post-flight redaction.',
        detail:
          'Dish temperature held at 41°C with continuous carrier lock; the 45-second omission carries a manual REDACT_EXPORT flag applied after splashdown.',
      },
      {
        id: 'LOG-2',
        category: 'timeline',
        title: 'Ground Command Uplink Log',
        source: 'Flight Deck Console 4',
        timestamp: '15:02:10 UTC',
        summary: 'Guidance override INCL_SHIFT_3.2 uplinked from Okafor’s Console 4.',
        detail:
          '15:02:10 UTC — Encrypted command `INCL_SHIFT_3.2` transmitted from Console 4 (assigned to Flight Director Okafor), five seconds before Side-Thruster B ignited.',
      },
    ],
    contradictionPair: ['WIT-1', 'EV-1'],
    contradictionExplanation:
      'Flight Director Okafor claimed no side-thrusters fired and inclination remained at 0.0° throughout the flight (WIT-1), directly contradicting EV-1, whose recovered checksum fragments prove RCS Side-Thruster B fired for 45 seconds and shifted inclination by 3.2°.',
    hints: [
      'Check EV-2, WIT-2, and LOG-1 to rule out payload overload, flameout, and antenna overheating.',
      'Compare Flight Director Okafor’s claim about inclination and thrusters with EV-1.',
      'Check LOG-2 to see which Flight Deck console commanded the 3.2° shift at 15:02:10 UTC.',
    ],
    question: 'What happened during the missing 45 seconds of Test Flight X-12?',
    options: [
      {
        id: 'A',
        label: 'Main Engine Flameout',
        description: 'Chamber pressure collapsed at 15:02 UTC, forcing an emergency abort.',
      },
      {
        id: 'B',
        label: 'Telemetry Antenna Overheat',
        description: 'Thermal overload dropped packets for 45 seconds while the rocket flew on course.',
      },
      {
        id: 'C',
        label: 'Okafor Commanded a 3.2° Shift and Redacted the Telemetry',
        description: 'Console 4 uplinked INCL_SHIFT_3.2 at 15:02:10, firing Side-Thruster B before redaction.',
      },
      {
        id: 'D',
        label: 'Payload Overload Imbalance',
        description: 'Excess payload mass tipped the vehicle 3.2° off course during ascent.',
      },
    ],
    correctOptionId: 'C',
    explanation:
      'EV-2 rules out payload overload, WIT-2 rules out main engine flameout, and LOG-1 proves the antenna never overheated and the gap was a manual redaction flag. EV-1 directly refutes Okafor’s WIT-1 claim by proving Side-Thruster B shifted inclination by 3.2°, triggered five seconds after Console 4 (Okafor’s station) uplinked `INCL_SHIFT_3.2` (LOG-2).',
  },
];

export const getCaseById = (caseId: string): AuthorCase | undefined => {
  return CASE_CATALOG.find((entry) => entry.caseId === caseId);
};

export const getDailyCaseForDate = (dateUtc: string): AuthorCase => {
  const index = getDailyCaseIndex(dateUtc, CASE_CATALOG.length);
  const selected = CASE_CATALOG[index] ?? CASE_CATALOG[0];
  if (!selected) {
    throw new Error('CASE_CATALOG cannot be empty');
  }
  return selected;
};

export const toPublicDailyCase = (
  dateUtc: string,
  authorCase: AuthorCase
): PublicDailyCase => ({
  dateUtc,
  caseId: authorCase.caseId,
  caseNumber: authorCase.caseNumber,
  title: authorCase.title,
  location: authorCase.location,
  timeWindow: authorCase.timeWindow,
  difficulty: authorCase.difficulty,
  briefing: authorCase.briefing,
  items: authorCase.items,
  question: authorCase.question,
  options: authorCase.options,
});
