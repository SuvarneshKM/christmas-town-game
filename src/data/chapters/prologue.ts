import type { StoryNode } from "@/lib/sceneforge";

export const PROLOGUE_NODES: Record<string, StoryNode> = {
  arrival_gate: {
    id: "arrival_gate",
    sceneId: "arrival",
    title: "The North Iron Gate",
    atmosphere: "foggy_gate",
    ambient: { label: "Sub-zero wind through iron bars", tone: "wind" },
    lines: [
      {
        id: "arr_1",
        speaker: "narrator",
        stageDirection: "11:47 PM — Christmas Eve. Your dashboard clock freezes.",
        text: "Your engine dies a hundred yards short of the wrought-iron arch. Ahead, garlands sag under wet snow beneath bulbs that hum softly without giving warmth.",
        audio: { sfx: "wind" },
      },
      {
        id: "arr_2",
        speaker: "whisper",
        stageDirection: "Just behind the rusted bars, close enough to fog the air.",
        text: "Welcome to Christmas Town... Don't let the bell ring thirteen times.",
        audio: {
          src: "/audio/first-whisper.wav",
          volume: 0.95,
          emotionHint: "hushed urgent warning",
          sarvamText:
            "<whisper>Welcome to Christmas Town... Don't let the bell ring thirteen times.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
      {
        id: "arr_3",
        speaker: "protagonist",
        text: "Hello? My car just died—is anyone still in the watchbooth?",
      },
    ],
    choices: [
      {
        id: "inspect_plaque",
        label: "Read the frosted welcome plaque",
        sublabel: "Inspect the bolted iron ordinance beside the gatepost.",
        nextNodeId: "arrival_plaque",
        tone: "curious",
        effects: [
          { type: "add_evidence", evidenceId: "missing_ordinance" },
          { type: "adjust_dread", delta: 4 },
        ],
      },
      {
        id: "check_maildrop",
        label: "Open the rusted watchman's mail drop",
        sublabel: "A damp corner of pale paper pokes out beneath the frost.",
        nextNodeId: "arrival_mail_drop",
        tone: "bold",
        effects: [
          { type: "add_evidence", evidenceId: "cassette_note" },
          { type: "add_item", itemId: "cracked_lantern" },
          { type: "adjust_dread", delta: 8 },
        ],
      },
      {
        id: "follow_tracks",
        label: "Walk straight through the gate toward the radio booth",
        sublabel: "Keep your eyes on the faint amber light in the glass.",
        nextNodeId: "radio_entry",
        tone: "cautious",
        effects: [
          { type: "set_flag", key: "rushed_arrival", value: true },
          { type: "adjust_dread", delta: 12 },
          { type: "ring_bell", by: 1 },
        ],
      },
    ],
  },
  arrival_plaque: {
    id: "arrival_plaque",
    sceneId: "arrival",
    title: "The Midnight Ordinance",
    atmosphere: "foggy_gate",
    ambient: { label: "Iron groaning in the freeze", tone: "wind" },
    lines: [
      {
        id: "plq_1",
        speaker: "narrator",
        text: "You brush thick frost across the cast brass. Beneath the pine wreath, someone hammered a stern civic rule into the metal.",
      },
      {
        id: "plq_2",
        speaker: "caretaker",
        text: "\"Founded 1894. Everyone celebrates. Nobody leaves. No bell shall answer after twelve—count every strike.\"",
      },
      {
        id: "plq_3",
        speaker: "narrator",
        text: "Something heavy slips loose behind the corner screw: a tarnished brass key tied to frozen twine.",
      },
    ],
    choices: [
      {
        id: "take_brass_key",
        label: "Pocket the tarnished brass key",
        sublabel: "Head up the gravel drive toward the glowing booth.",
        nextNodeId: "radio_entry",
        tone: "curious",
        effects: [
          { type: "add_item", itemId: "brass_key" },
          { type: "set_flag", key: "has_gate_key", value: true },
        ],
      },
      {
        id: "leave_key_move_on",
        label: "Leave the key untouched and head for the booth",
        sublabel: "Better not disturb what someone meant to hide.",
        nextNodeId: "radio_entry",
        tone: "cautious",
        effects: [{ type: "adjust_dread", delta: -2 }],
      },
    ],
  },
  arrival_mail_drop: {
    id: "arrival_mail_drop",
    sceneId: "arrival",
    title: "The Watchman's Mail Drop",
    atmosphere: "foggy_gate",
    ambient: { label: "Loose hinges creaking softly", tone: "wind" },
    lines: [
      {
        id: "mld_1",
        speaker: "narrator",
        text: "The iron flap snaps open with a dull crack. Inside rests a cracked storm lantern—still impossibly warm—wrapped in a damp slip of paper.",
      },
      {
        id: "mld_2",
        speaker: "caretaker",
        text: "\"Tune to 104.3. Do not answer if the voice already knows your name.\"",
      },
      {
        id: "mld_3",
        speaker: "narrator",
        text: "Far down the lane, a single distant bell rolls once through the fog. One strike already.",
        audio: { sfx: "bell" },
      },
    ],
    onEnterEffects: [{ type: "ring_bell", by: 1 }],
    choices: [
      {
        id: "head_to_radio_with_lantern",
        label: "Carry the warm lantern into the watchbooth",
        nextNodeId: "radio_entry",
        tone: "curious",
        effects: [{ type: "set_flag", key: "read_radio_warning", value: true }],
      },
    ],
  },
  radio_entry: {
    id: "radio_entry",
    sceneId: "radio_transmission",
    title: "The Watcher's Booth",
    atmosphere: "radio_cabin",
    ambient: { label: "Warm valve hum & dead-air static", tone: "static" },
    lines: [
      {
        id: "rad_1",
        speaker: "narrator",
        stageDirection: "11:49 PM — The booth door stands ajar.",
        text: "Inside, a tabletop receiver bathes the counter in flickering amber dust. Frost crawls inward across the glass toward the brass dial.",
        audio: { sfx: "static" },
      },
      {
        id: "rad_2",
        speaker: "radio_voice",
        text: "If you're hearing this from the north gate... don't let them smile you into staying. Eleven forty-nine. The town has only minutes left before the count begins again.",
        audio: {
          emotionHint: "hollow tired urgency",
          fallbackLabel: "Radio transmission subtitle active",
          sarvamText:
            "<whisper>If you're hearing this from the north gate... don't let them smile you into staying. Eleven forty-nine. The town has only minutes left before the count begins again.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
    ],
    choices: [
      {
        id: "tune_to_1043",
        label: "Ease the dial carefully onto 104.3 FM",
        sublabel: "Keep the microphone off and record what you hear.",
        nextNodeId: "radio_tuned",
        tone: "curious",
        effects: [
          { type: "add_evidence", evidenceId: "radio_transcript" },
          { type: "set_flag", key: "heard_frequency", value: true },
          { type: "adjust_dread", delta: 6 },
        ],
      },
      {
        id: "answer_microphone",
        label: "Press the transmit switch and speak into the mic",
        sublabel: "Demand to know who is broadcasting.",
        nextNodeId: "radio_answered",
        tone: "bold",
        effects: [
          { type: "set_flag", key: "answered_radio", value: true },
          { type: "adjust_dread", delta: 16 },
          { type: "ring_bell", by: 1 },
        ],
      },
      {
        id: "cut_radio_power",
        label: "Kill the power switch immediately",
        sublabel: "Silence the signal before the town hears it.",
        nextNodeId: "radio_darkness",
        tone: "cautious",
        effects: [
          { type: "set_flag", key: "cut_power", value: true },
          { type: "adjust_dread", delta: 9 },
        ],
      },
    ],
  },
  radio_tuned: {
    id: "radio_tuned",
    sceneId: "radio_transmission",
    title: "Frequency 104.3",
    atmosphere: "radio_cabin",
    ambient: { label: "Steady carrier hiss", tone: "static" },
    lines: [
      {
        id: "rt_1",
        speaker: "narrator",
        text: "The hiss clears like frost wiping from a mirror. Behind the speaker's voice, a heavy iron chain ticks steadily against stone.",
      },
      {
        id: "rt_2",
        speaker: "radio_voice",
        text: "Check the Toy Shop, the Church, the Post Office, and Santa's parlor. Every one of them remembers a different Christmas Eve. Count the bells—never trust thirteen.",
        audio: {
          emotionHint: "steady strained calm",
          sarvamText:
            "Check the Toy Shop, the Church, the Post Office, and Santa's parlor. Every one of them remembers a different Christmas Eve. Count the bells... never trust thirteen.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
    ],
    choices: [
      {
        id: "enter_square_from_tuned",
        label: "Step out toward the Town Square",
        sublabel: "The amber garlands glow faintly down Main Street.",
        nextNodeId: "square_hub",
        tone: "curious",
        effects: [{ type: "ring_bell", by: 1 }],
      },
    ],
  },
  radio_answered: {
    id: "radio_answered",
    sceneId: "radio_transmission",
    title: "Dead Air Answers Back",
    atmosphere: "radio_cabin",
    ambient: { label: "Feedback ringing inside the glass", tone: "bell_drone" },
    lines: [
      {
        id: "ra_1",
        speaker: "protagonist",
        text: "Who is on this frequency? Tell me how to get a tow truck out here.",
      },
      {
        id: "ra_2",
        speaker: "narrator",
        text: "For three long seconds, you hear calm breathing directly into a microphone far too close to the window.",
      },
      {
        id: "ra_3",
        speaker: "radio_voice",
        text: "Nobody leaves after the car stops. Come to the square... I've been saving your seat since eighty-six.",
        audio: {
          emotionHint: "soft uncanny warmth",
          sarvamText:
            "<whisper>Nobody leaves after the car stops. Come to the square... I've been saving your seat since eighty-six.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
    ],
    choices: [
      {
        id: "enter_square_from_answered",
        label: "Leave the booth and walk into the Town Square",
        nextNodeId: "square_hub",
        tone: "dread",
      },
    ],
  },
  radio_darkness: {
    id: "radio_darkness",
    sceneId: "radio_transmission",
    title: "Unplugged",
    atmosphere: "radio_cabin",
    ambient: { label: "Gentle tapping on frosted glass", tone: "wind" },
    lines: [
      {
        id: "rd_1",
        speaker: "narrator",
        text: "The toggle clicks off. The booth drops into deep blue dark—yet the frequency dial refuses to stop glowing amber.",
      },
      {
        id: "rd_2",
        speaker: "narrator",
        text: "Taped beneath the counter, a stiff Polaroid drops into your palm. It shows the empty Town Square dated ten minutes ago—with fresh boot prints matching yours.",
      },
    ],
    onEnterEffects: [{ type: "add_evidence", evidenceId: "frost_polaroid" }],
    choices: [
      {
        id: "enter_square_from_dark",
        label: "Slip the Polaroid inside your coat and enter the Town Square",
        nextNodeId: "square_hub",
        tone: "cautious",
        effects: [{ type: "ring_bell", by: 1 }],
      },
    ],
  },
};
