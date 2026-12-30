export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer>
      <span>
        © <span id="yr">{year}</span> Maheshh K
      </span>
      <span className="mono">All rights reserved.</span>
      <a href="#" aria-label="Back to top">
        ↑
      </a>
    </footer>
  );
}

