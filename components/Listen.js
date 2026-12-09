// "सुनें" player: Hindi audio read by Sarvam AI's Bulbul voice. Renders nothing when there is no audio.
export default function Listen({ src, lang }) {
  if (!src || lang !== 'hi') return null;
  return (
    <div className="listen">
      <p className="listen-label"><span aria-hidden="true">🔊</span> यह लेख सुनें</p>
      <audio controls preload="none" src={src}>आपका ब्राउज़र ऑडियो नहीं चला सकता।</audio>
      <p className="listen-note">आवाज़: Sarvam AI (Bulbul)</p>
    </div>
  );
}
