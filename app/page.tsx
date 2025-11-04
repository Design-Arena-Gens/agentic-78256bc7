import MatrixCanvas from "@/components/MatrixCanvas";

const highlights = [
  "Immersive real-time visual code rain",
  "Reactive pulses that follow your presence",
  "Built with p5.js and tuned for performance"
];

export default function Page() {
  return (
    <main className="landing">
      <MatrixCanvas />
      <header className="landing__content">
        <p className="landing__eyebrow">Enter the Signal</p>
        <h1 className="landing__title">
          Decode <span>your future</span> in the matrix.
        </h1>
        <p className="landing__description">
          Slip into a cinematic ambient flow inspired by the classic code rain.
          Drag your cursor to bend streams, feel the pulse react, and let the
          neon rhythm set the tone for what&apos;s next.
        </p>
        <div className="landing__actions">
          <a className="cta" href="#experience">
            Awaken Now
          </a>
          <a className="ghost" href="#learn">
            Learn More
          </a>
        </div>
        <ul className="landing__highlights">
          {highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </header>
      <footer className="landing__footer">
        <div className="footer__glow" />
        <span>“There is no spoon.”</span>
      </footer>
    </main>
  );
}
