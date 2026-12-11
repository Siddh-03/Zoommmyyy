import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div style={{ padding: "4rem 1.5rem", textAlign: "center" }}>
      <h1>Page not found</h1>
      <p style={{ margin: "1rem 0" }}>
        The page you are looking for does not exist.
      </p>
      <Link to="/">Back to the start page</Link>
    </div>
  );
}
