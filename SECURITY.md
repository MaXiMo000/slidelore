# Security

## Reporting a problem

Please report vulnerabilities privately through GitHub: open the repository's **Security** tab and choose **Report a vulnerability**. Include the steps to reproduce and what an attacker could do. Please do not open a public issue for security problems.

## How Slidelore protects people

- **Your files stay with you.** The deck doctor and all exports run in your browser; presentations are never uploaded.
- **Only shared decks are stored**, and only when someone asks for a link. They hold slide text and layout choices, are addressed by a hash of their content, and contain no account or personal data.
- **Usage counts are anonymous**: the API records which tools, layouts and looks are used, never what people type, their address or any identifier.
- **Untrusted input is constrained.** Request bodies, text fields, list lengths and slide counts have limits; content is coerced to each layout's shape; all text is escaped before it is rendered.
- **Abuse limits.** The public API and MCP server are rate limited per client.
- **Browser hardening.** The site sends a Content Security Policy and standard security headers, and has no third-party scripts or trackers.
- **No secrets in the repository.** Deployment credentials live in CI secrets.
