# Integration architecture

Node definitions implement the Node SDK contract and are registered by type and version. Provider integrations should be adapters with explicit capability declarations, credential references, timeout policies, and sanitized outputs. Never put provider credentials in workflow JSON or client state.

The first integration milestone should include a server-only HTTP connector with hostname allowlists, DNS/IP validation, private-network blocking, redirect policy, request and response size limits, and bounded timeouts.