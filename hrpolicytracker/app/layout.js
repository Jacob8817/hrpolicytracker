import AppProviders from "@/components/providers/AppProviders";
import "./globals.css";

const themeBootScript = `
  try {
    var raw = window.localStorage.getItem("hr-policytracker-ui");
    var parsed = raw ? JSON.parse(raw) : null;
    var mode = parsed && parsed.state && parsed.state.colorMode === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-color-mode", mode);
  } catch (error) {
    document.documentElement.setAttribute("data-color-mode", "light");
  }
`;

export const metadata = {
  title: "HR PolicyTracker",
  description:
    "A secure HR policy repository with immutable versioning, acknowledgements, review reminders, and audit logs.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}