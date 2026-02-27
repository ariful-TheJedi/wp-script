import "./styles/tailwind.css";
import EmployeeWidget from "./components/EmployeeWidget";

const rootElement = document.getElementById("my-custom-react-root");
const wpElement = window.wp?.element;

if (!rootElement) {
  console.error('React mount target not found. Expected: <div id="my-custom-react-root"></div>.');
}

if (!wpElement) {
  console.error(
    "window.wp.element is unavailable. Ensure WordPress script dependencies include 'wp-element'."
  );
}

if (rootElement && wpElement) {
  if (typeof wpElement.createRoot === "function") {
    wpElement.createRoot(rootElement).render(<EmployeeWidget />);
  } else if (typeof wpElement.render === "function") {
    wpElement.render(<EmployeeWidget />, rootElement);
  }
}
