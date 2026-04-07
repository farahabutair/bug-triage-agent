import '../styles/layout.css';
import { Bug } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="nav">
      <a className="nav-brand" href="/">
        <Bug size={18} strokeWidth={2} />
        <span>Bug Triage</span>
      </a>
    </nav>
  );
}