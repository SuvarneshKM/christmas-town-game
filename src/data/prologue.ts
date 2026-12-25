import type { StoryManifest } from "@/lib/sceneforge";

export const PROLOGUE_MANIFEST: StoryManifest = {
  id: "christmas-town-thirteenth-bell-prologue",
  title: "Christmas Town: The Thirteenth Bell",
  subtitle: "Prologue — Three Minutes to Midnight",
  version: "1.0.0",
  startNodeId: "arrival_gate",
  scenes: {
    arrival: {
      id: "arrival",
      order: 1,
      title: "Arrival",
      location: "North Iron Gate",
      clockLabel: "11:57 PM",
      defaultAtmosphere: "foggy_gate",
    },
    radio_transmission: {
      id: "radio_transmission",
      order: 2,
      title: "Mysterious Radio Transmission",
      location: "Watcher's Booth",
      clockLabel: "11:58 PM",
      defaultAtmosphere: "radio_cabin",
    },
    town_square: {
      id: "town_square",
      order: 3,
      title: "Town Square",
      location: "The Belfry Courtyard",
      clockLabel: "11:59 PM",
      defaultAtmosphere: "frozen_square",
    },
  },
  speakers: {
    narrator: {
      id: "narrator",
      name: "Narrator",
      role: "Scene",
      accentColor: "#94a3b8",
      italic: true,
    },
    protagonist: {
      id: "protagonist",
      name: "You",
      role: "Investigator",
      accentColor: "#e2e8f0",
    },
    whisper: {
      id: "whisper",
      name: "The Gate Whisper",
      role: "Unseen Voice",
      accentColor: "#ef4444",
      italic: true,
    },
    radio_voice: {
      id: "radio_voice",
      name: "104.3 FM",
      role: "Transmission",
      accentColor: "#f59e0b",
    },
    caretaker: {
      id: "caretaker",
      name: "Belfry Ledger",
      role: "Written Note",
      accentColor: "#cbd5e1",
      italic: true,
    },
  },
  items: {
    brass_key: {
      id: "brass_key",
      name: "Tarnished Brass Key",
      description:
        "Tucked behind the town ordinance plaque. Stamped with a single bell missing its clapper.",
      kind: "item",
      foundIn: "arrival",
      symbol: "key",
    },
    cracked_lantern: {
      id: "cracked_lantern",
      name: "Cracked Storm Lantern",
      description:
        "Warm to the touch despite the frost. Its wick burns a pale, unsteady amber.",
      kind: "item",
      foundIn: "arrival",
      symbol: "lantern",
    },
    missing_ordinance: {
      id: "missing_ordinance",
      name: "Midnight Ordinance Plaque",
      description:
        "Cast iron rule bolted to the gatepost: \"No bell shall answer after twelve. Count every strike.\"",
      kind: "evidence",
      foundIn: "arrival",
      symbol: "file",
    },
    cassette_note: {
      id: "cassette_note",
      name: "Damp Slip of Paper",
      description:
        "\"Tune to 104.3. Do not answer if the voice already knows your name.\"",
      kind: "evidence",
      foundIn: "arrival",
      symbol: "note",
    },
    radio_transcript: {
      id: "radio_transcript",
      name: "104.3 Frequency Log",
      description:
        "Your hasty notes of a calm voice counting backward from thirteen while snow scratched against the booth glass.",
      kind: "evidence",
      foundIn: "radio_transmission",
      symbol: "radio",
    },
    frost_polaroid: {
      id: "frost_polaroid",
      name: "Frost-Bitten Polaroid",
      description:
        "An empty town square photographed ten minutes ago. Fresh boot prints in the snow match the tread of your own boots.",
      kind: "evidence",
      foundIn: "radio_transmission",
      symbol: "camera",
    },
    watchman_badge: {
      id: "watchman_badge",
      name: "Night Watchman's Tag",
      description:
        "Found beneath the frozen fountain. Engraved on the back: \"Do not open the hatch alone.\"",
      kind: "evidence",
      foundIn: "town_square",
      symbol: "badge",
    },
    clapper_ledger: {
      id: "clapper_ledger",
      name: "Torn Belfry Ledger",
      description:
        "Thirteen tallies scratched in graphite. Beside the thirteenth, someone wrote: \"It opened the door from inside.\"",
      kind: "evidence",
      foundIn: "town_square",
      symbol: "file",
    },
  },
  nodes: {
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
          stageDirection: "11:57 PM — Snow falls straight down, without a breeze.",
          text: "Your engine dies a hundred yards short of the wrought-iron arch. Ahead, garlands sag under wet snow, strung between bulbs that refuse to glow.",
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
            sarvamText:
              "<whisper>Welcome to Christmas Town... Don't let the bell ring thirteen times.",
            sarvamSpeaker: "rustom_en_suspense",
          },
        },
        {
          id: "arr_3",
          speaker: "protagonist",
          text: "Hello? Is anyone still in the booth?",
        },
      ],
      choices: [
        {
          id: "inspect_plaque",
          label: "Read the frosted welcome plaque",
          sublabel: "Look closely at the bolted iron sign beside the gate.",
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
          sublabel: "A corner of pale paper sticks out beneath the frost.",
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
          sublabel: "Keep your eyes on the faint amber light in the glass window.",
          nextNodeId: "radio_entry",
          tone: "cautious",
          effects: [
            { type: "set_flag", key: "rushed_arrival", value: true },
            { type: "adjust_dread", delta: 12 },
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
          text: "You sweep a sleeve across the frozen brass. Beneath the pine wreath, a local ordinance has been hammered into the metal.",
        },
        {
          id: "plq_2",
          speaker: "caretaker",
          text: "\"Founded 1894. Visitors welcomed until midnight. No bell shall answer after twelve. Count every strike.\"",
        },
        {
          id: "plq_3",
          speaker: "narrator",
          text: "Something metallic slips free behind the loose corner screw—a tarnished brass key hanging from a loop of frozen twine.",
        },
      ],
      choices: [
        {
          id: "take_brass_key",
          label: "Pocket the tarnished brass key",
          sublabel: "Move on to the glowing watchbooth.",
          nextNodeId: "radio_entry",
          tone: "curious",
          effects: [
            { type: "add_item", itemId: "brass_key" },
            { type: "set_flag", key: "has_gate_key", value: true },
          ],
        },
        {
          id: "leave_key_move_on",
          label: "Leave the key where it hangs and head for the booth",
          sublabel: "You don't want to disturb anything that was hidden on purpose.",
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
          text: "The iron flap snaps open with a dull crack. Inside sits a cracked storm lantern—still strangely warm—wrapped around a damp slip of paper.",
        },
        {
          id: "mld_2",
          speaker: "caretaker",
          text: "\"Tune to 104.3. Do not answer if the voice already knows your name.\"",
        },
        {
          id: "mld_3",
          speaker: "narrator",
          text: "Somewhere deeper inside the fog, a speaker pops alive with static. The amber glass of the watchbooth flickers twice, as if beckoning.",
          audio: { sfx: "static" },
        },
      ],
      choices: [
        {
          id: "head_to_radio_with_lantern",
          label: "Carry the lantern into the watchbooth",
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
          stageDirection: "11:58 PM — The booth door stands ajar.",
          text: "Inside, an old tabletop receiver bathes the counter in amber dust. Frost crawls inward across the glass, tracing thin white fingers toward the tuning dial.",
          audio: { sfx: "static" },
        },
        {
          id: "rad_2",
          speaker: "radio_voice",
          text: "...nine... ten... eleven... keep the latch shut until the twelfth fades...",
          audio: {
            fallbackLabel: "Radio transmission subtitle active",
            sarvamText:
              "nine... ten... eleven... keep the latch shut until the twelfth fades...",
            sarvamSpeaker: "rustom_en_suspense",
          },
        },
      ],
      choices: [
        {
          id: "tune_to_1043",
          label: "Ease the dial carefully onto 104.3 FM",
          sublabel: "Keep the microphone off and listen closely.",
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
          sublabel: "Ask who is broadcasting from inside the town.",
          nextNodeId: "radio_answered",
          tone: "bold",
          effects: [
            { type: "set_flag", key: "answered_radio", value: true },
            { type: "adjust_dread", delta: 20 },
          ],
        },
        {
          id: "cut_radio_power",
          label: "Kill the power switch immediately",
          sublabel: "Silence the broadcast before anything hears it.",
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
          text: "The hiss clears like frost wiping from a mirror. Behind the voice, a heavy iron chain sways slowly across dry wood.",
        },
        {
          id: "rt_2",
          speaker: "radio_voice",
          text: "Do not trust the silence in the square. If you carry the brass key, keep the hatch barred. The bell has already counted you.",
          audio: {
            fallbackLabel: "Radio transmission subtitle active",
            sarvamText:
              "Do not trust the silence in the square. If you carry the brass key, keep the hatch barred. The bell has already counted you.",
            sarvamSpeaker: "rustom_en_suspense",
          },
        },
        {
          id: "rt_3",
          speaker: "narrator",
          text: "The needle snaps to zero. Through the frosted glass, the dark silhouette of the town square belfry waits at the end of Main Street.",
        },
      ],
      choices: [
        {
          id: "enter_square_from_tuned",
          label: "Step out into the town square",
          sublabel: "You have less than a minute before midnight.",
          nextNodeId: "square_entry",
          tone: "curious",
        },
      ],
    },
    radio_answered: {
      id: "radio_answered",
      sceneId: "radio_transmission",
      title: "Dead Air Answers Back",
      atmosphere: "radio_cabin",
      ambient: { label: "Feedback ring vibrating the glass", tone: "bell_drone" },
      lines: [
        {
          id: "ra_1",
          speaker: "protagonist",
          text: "Who is on this frequency? I'm at the north gate.",
        },
        {
          id: "ra_2",
          speaker: "narrator",
          text: "The static vanishes. For three unbearable seconds, you hear the unmistakable sound of someone breathing directly into a microphone right outside the door.",
        },
        {
          id: "ra_3",
          speaker: "radio_voice",
          text: "Then come to the square. Don't make the thirteenth wait.",
          audio: {
            fallbackLabel: "Radio transmission subtitle active",
            sarvamText: "Then come to the square. Don't make the thirteenth wait.",
            sarvamSpeaker: "rustom_en_suspense",
          },
        },
      ],
      choices: [
        {
          id: "enter_square_from_answered",
          label: "Leave the booth and face the square",
          sublabel: "Your pulse pounds louder than the static.",
          nextNodeId: "square_entry",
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
          text: "The toggle switch clicks down. The room drops into deep blue dark—yet the frequency dial keeps glowing a faint, stubborn amber.",
        },
        {
          id: "rd_2",
          speaker: "narrator",
          text: "As your hand brushes beneath the desk, a stiff square of photo paper drops into your palm. It's a Polaroid of the empty town square, dated ten minutes ago.",
        },
        {
          id: "rd_3",
          speaker: "protagonist",
          text: "Those are my boot prints leading straight to the belfry.",
        },
      ],
      onEnterEffects: [{ type: "add_evidence", evidenceId: "frost_polaroid" }],
      choices: [
        {
          id: "enter_square_from_dark",
          label: "Slip the photo into your coat and head to the square",
          nextNodeId: "square_entry",
          tone: "cautious",
        },
      ],
    },
    square_entry: {
      id: "square_entry",
      sceneId: "town_square",
      title: "Under the Thirteenth Bell",
      atmosphere: "frozen_square",
      ambient: { label: "Low iron resonance overhead", tone: "bell_drone" },
      lines: [
        {
          id: "sq_1",
          speaker: "narrator",
          stageDirection: "11:59 PM — Every window around the square is dark.",
          text: "The central belfry rises straight into the snow cloud. Strings of dead bulbs crisscross the fountain like ribs, and the great bell rope sways in the still air—twice left, twice right.",
          audio: { sfx: "bell" },
        },
        {
          id: "sq_2",
          speaker: "whisper",
          text: "One more minute. One more name.",
          audio: {
            fallbackLabel: "Whisper subtitle active",
            sarvamText: "<whisper>One more minute. One more name.",
            sarvamSpeaker: "rustom_en_suspense",
          },
        },
      ],
      choices: [
        {
          id: "unlock_belfry_hatch",
          label: "Unlock the belfry maintenance hatch",
          sublabel: "Requires the Tarnished Brass Key from the welcome plaque.",
          nextNodeId: "square_hatch",
          conditions: [{ type: "has_item", itemId: "brass_key" }],
          lockedReason: "Requires Tarnished Brass Key (Arrival gate plaque)",
          tone: "curious",
          effects: [
            { type: "add_evidence", evidenceId: "clapper_ledger" },
            { type: "set_flag", key: "opened_hatch", value: true },
            { type: "adjust_dread", delta: 10 },
          ],
        },
        {
          id: "search_fountain",
          label: "Sweep the snow beneath the frozen fountain",
          sublabel: "Requires the Cracked Storm Lantern to pierce the shadow.",
          nextNodeId: "square_fountain",
          conditions: [{ type: "has_item", itemId: "cracked_lantern" }],
          lockedReason: "Requires Cracked Storm Lantern (Arrival mail drop)",
          tone: "curious",
          effects: [
            { type: "add_evidence", evidenceId: "watchman_badge" },
            { type: "adjust_dread", delta: 6 },
          ],
        },
        {
          id: "grab_bell_rope",
          label: "Grab the swaying bell rope to steady it",
          sublabel: "Stop the swing before midnight strikes.",
          nextNodeId: "square_climax",
          tone: "bold",
          effects: [
            { type: "set_flag", key: "touched_rope", value: true },
            { type: "adjust_dread", delta: 18 },
          ],
        },
        {
          id: "retreat_archway",
          label: "Step back toward the cedar archway and count the chimes",
          sublabel: "Keep your distance until the clock finishes.",
          nextNodeId: "ending_snowline",
          tone: "cautious",
          effects: [{ type: "adjust_dread", delta: 4 }],
        },
      ],
    },
    square_hatch: {
      id: "square_hatch",
      sceneId: "town_square",
      title: "Inside the Base",
      atmosphere: "belfry_shadow",
      ambient: { label: "Dry paper & cold iron chain", tone: "bell_drone" },
      lines: [
        {
          id: "sh_1",
          speaker: "narrator",
          text: "The brass key turns without a sound. Inside the narrow stone shaft, a leather ledger lies open beneath a loop of rusted chain.",
        },
        {
          id: "sh_2",
          speaker: "caretaker",
          text: "Thirteen tallies are scored down the margin. Beside the final mark, fresh graphite reads: \"It opened the door from inside.\"",
        },
        {
          id: "sh_3",
          speaker: "narrator",
          text: "High above you, the bronze bell shudders once—holding its breath.",
        },
      ],
      choices: [
        {
          id: "bar_the_chain",
          label: "Brace the chain and seal the hatch shut",
          nextNodeId: "ending_keepers_warning",
          tone: "bold",
        },
        {
          id: "step_out_to_midnight",
          label: "Back out into the square as midnight falls",
          nextNodeId: "square_climax",
          tone: "dread",
        },
      ],
    },
    square_fountain: {
      id: "square_fountain",
      sceneId: "town_square",
      title: "Beneath the Frozen Fountain",
      atmosphere: "frozen_square",
      ambient: { label: "Lantern flame hissing in snow", tone: "wind" },
      lines: [
        {
          id: "sf_1",
          speaker: "narrator",
          text: "Amber light slides across the frozen rim. Wedged under a thick shelf of ice sits a tarnished metal watchman's tag.",
        },
        {
          id: "sf_2",
          speaker: "caretaker",
          text: "Etched on the reverse: \"Do not open the hatch alone. When the square goes silent, run for the gate.\"",
        },
        {
          id: "sf_3",
          speaker: "narrator",
          text: "The lantern flame bends straight toward the belfry door.",
        },
      ],
      choices: [
        {
          id: "face_the_belfry",
          label: "Hold the lantern high and face the belfry",
          nextNodeId: "ending_keepers_warning",
          tone: "bold",
        },
        {
          id: "heed_tag_and_retreat",
          label: "Heed the warning and back toward the gate",
          nextNodeId: "ending_snowline",
          tone: "cautious",
        },
      ],
    },
    square_climax: {
      id: "square_climax",
      sceneId: "town_square",
      title: "12:00 AM",
      atmosphere: "belfry_shadow",
      ambient: { label: "Deep bronze resonance", tone: "bell_drone" },
      lines: [
        {
          id: "clx_1",
          speaker: "narrator",
          text: "Midnight breaks across the rooftops. One... two... three... the air tastes of copper and pine sap. By the twelfth chime, the snow stops falling entirely.",
          audio: { sfx: "bell" },
        },
        {
          id: "clx_2",
          speaker: "narrator",
          text: "The silence stretches far too long. Then the rope pulls upward against your weight.",
        },
      ],
      choices: [
        {
          id: "brace_for_thirteen",
          label: "Let the signal carry — listen to the thirteenth stroke",
          nextNodeId: "ending_answered_signal",
          tone: "dread",
        },
        {
          id: "release_and_run",
          label: "Drop the rope and stumble back toward the archway",
          nextNodeId: "ending_snowline",
          tone: "cautious",
        },
      ],
    },
    ending_keepers_warning: {
      id: "ending_keepers_warning",
      sceneId: "town_square",
      title: "The Keeper's Warning",
      atmosphere: "belfry_shadow",
      isEnding: true,
      endingId: "keepers_warning",
      endingTitle: "Ending I — The Keeper's Warning",
      endingSummary:
        "You held the belfry quiet as midnight passed. The square stays frozen—until three calm knocks echo from the inside of the town hall door.",
      lines: [
        {
          id: "ekw_1",
          speaker: "narrator",
          text: "The iron chain groans once, then settles. Twelve strokes fade cleanly into the pines. No thirteenth chime follows.",
        },
        {
          id: "ekw_2",
          speaker: "whisper",
          text: "Clever... you bought yourself one night.",
        },
        {
          id: "ekw_3",
          speaker: "narrator",
          text: "Across the square, a single brass knob slowly turns inside the dark town hall. Prologue Complete.",
        },
      ],
      choices: [],
    },
    ending_answered_signal: {
      id: "ending_answered_signal",
      sceneId: "town_square",
      title: "Answered Signal",
      atmosphere: "belfry_shadow",
      isEnding: true,
      endingId: "answered_signal",
      endingTitle: "Ending II — Answered Signal",
      endingSummary:
        "The thirteenth bell tolls once through empty air. Somewhere behind a lit second-story window, someone turns off the microphone.",
      lines: [
        {
          id: "eas_1",
          speaker: "narrator",
          text: "Bong. The thirteenth stroke doesn't echo off the houses—it sinks straight down through the snow into the ground beneath your boots.",
          audio: { sfx: "bell" },
        },
        {
          id: "eas_2",
          speaker: "radio_voice",
          text: "Welcome home. The booth is warm now.",
        },
        {
          id: "eas_3",
          speaker: "narrator",
          text: "Above the darkened square, one warm window flickers on. A silhouette lifts a hand to wave. Prologue Complete.",
        },
      ],
      choices: [],
    },
    ending_snowline: {
      id: "ending_snowline",
      sceneId: "town_square",
      title: "Into the Snowline",
      atmosphere: "foggy_gate",
      isEnding: true,
      endingId: "snowline",
      endingTitle: "Ending III — Into the Snowline",
      endingSummary:
        "You turn your back on the belfry before the final stroke lands—only to discover your name is already carved at the bottom of the gate register.",
      lines: [
        {
          id: "esl_1",
          speaker: "narrator",
          text: "You keep walking backward until the iron arch swallows you whole. Behind the fog, the bell tolls once more—distant, patient, and certain.",
        },
        {
          id: "esl_2",
          speaker: "narrator",
          text: "When your glove brushes the welcome plaque, fresh letters gleam wet through the frost: your name, dated tonight. Prologue Complete.",
        },
      ],
      choices: [],
    },
  },
};
