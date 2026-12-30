import Reveal from "./Reveal";

export default function ContactSection() {
  return (
    <section id="contact" className="contact">
      <Reveal>
        <small>Available for projects</small>
        <h2 className="serif">
          Let&apos;s make
          <br />
          something <i>cinematic.</i>
        </h2>
        <a className="mail" href="mailto:mxheshhk@gmail.com">
          mxheshhk@gmail.com
        </a>
        <div className="social">
          <a
            href="https://www.instagram.com/mxheshh_k11/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram · @mxheshh_k11
          </a>
          <a
            href="https://wa.me/919370863774"
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp · +91 93708 63774
          </a>
          <a href="mailto:mxheshhk@gmail.com">Email</a>
        </div>
      </Reveal>
    </section>
  );
}

