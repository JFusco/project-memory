---
topics: [architecture, client-setup]
plans: [2026-12-25-generate-setup-guidance-and-preview-selected-targets-eaf45cb04d.md]
issue: 'https://github.com/jfusco/project-memory/issues/458'
issues: ['https://github.com/jfusco/project-memory/issues/458']
---

# Check the client and exact checkout before setup

Clients can share a host or configuration while supporting different actions. One capability list now drives the README and client guide. Tests check the generated sections against the client tools and events. The read-only preview binds the selected folders and configuration because a file with the same name may belong to a different checkout or profile. The ten-checkout test leaves an eleventh checkout out and compares the directory entries, configuration and saved database before and after preview. No client is installed or enrolled.
