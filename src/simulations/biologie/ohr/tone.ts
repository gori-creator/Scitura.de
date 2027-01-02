/** Ein leiser Sinuston, nur nach Antippen; endet nach wenigen Sekunden von selbst. */
const VOLUME = 0.05;
const SECONDS = 2.5;

export function toneMaker(onChange: (playing: boolean) => void) {
  let rig: { ac: AudioContext; gain: GainNode; timer: number } | null = null;
  function stop(): void {
    if (!rig) return;
    const r = rig;
    rig = null;
    window.clearTimeout(r.timer);
    r.gain.gain.setTargetAtTime(0, r.ac.currentTime, 0.03);
    window.setTimeout(() => void r.ac.close(), 250);
    onChange(false);
  }
  function play(hz: number): void {
    stop();
    const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
    const AC = w.AudioContext ?? w.webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    const gain = ac.createGain();
    gain.gain.value = 0;
    const osc = ac.createOscillator();
    osc.frequency.value = hz;
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    void ac.resume();
    gain.gain.setTargetAtTime(VOLUME, ac.currentTime, 0.08);
    rig = { ac, gain, timer: window.setTimeout(stop, SECONDS * 1000) };
    onChange(true);
  }
  return { play, stop, playing: () => rig !== null };
}
