// The game piano plays one octave above the guitar arrangement.
const pianoFact = document.querySelector("#piano-fact");
let stopRoomPiano = null;
let stopStagePiano = null;
let pianoFactTimer = 0;

// Both the bedroom and the 3D stage use this score, tempo and synth.
function playBach(audio, onFinish) {
  const pianoBus = audio.createGain();
  pianoBus.connect(audio.destination);
  const secondsPerTick = 0.6 / 480;
  const start = audio.currentTime + 0.035;
  let cursor = 0, pianoTimer = 0, voices = 0, stopped = false;
  function finishIfSilent() {
    if (!stopped && cursor === pianoScore.length && voices === 0) onFinish?.();
  }
  function schedule() {
    const horizon = audio.currentTime + 0.14;
    while (cursor < pianoScore.length) {
      const [tick, pitch, length] = pianoScore[cursor];
      const time = start + tick * secondsPerTick;
      if (time > horizon) break;
      cursor++;
      const duration = length * secondsPerTick + 0.03;
      if (time + duration <= audio.currentTime) continue;
      const voice = audio.createOscillator();
      const envelope = audio.createGain();
      voice.type = pitch < 55 ? "sine" : "triangle";
      voice.frequency.value = 440 * 2 ** ((pitch + 12 - 69) / 12);
      envelope.gain.setValueAtTime(0.001, time);
      envelope.gain.exponentialRampToValueAtTime(0.08, time + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.001, time + duration);
      voice.connect(envelope).connect(pianoBus);
      voice.start(time);
      voice.stop(time + duration + 0.01);
      voices++;
      voice.onended = () => {
        voice.disconnect();
        envelope.disconnect();
        voices--;
        finishIfSilent();
      };
    }
    if (cursor < pianoScore.length) pianoTimer = setTimeout(schedule, 60);
    else finishIfSilent();
  }
  schedule();
  return () => {
    stopped = true;
    clearTimeout(pianoTimer);
    pianoBus.disconnect();
  };
}

function syncPiano(active) {
  if (!active) {
    clearTimeout(pianoFactTimer);
    pianoFact.hidden = true;
    stopRoomPiano?.();
    stopRoomPiano = null;
    return;
  }
  if (stopRoomPiano || !context) return;
  stopRoomPiano = playBach(context);
  pianoFactTimer = setTimeout(() => {
    pianoFact.textContent = "Fun fact · Amen has played this piece on piano. Here, each note comes from the game’s own synthesizer.";
    pianoFact.hidden = false;
    pianoFactTimer = setTimeout(() => { pianoFact.hidden = true; }, 6500);
  }, 5000);
}
