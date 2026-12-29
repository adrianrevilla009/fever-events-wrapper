---
name: guide-dependencies
description: Add or update a library, and solve version conflicts. Use when a build fails with missing methods or classes, or before changing a version.
---

1. **Is it needed?** A few lines of your own are often cheaper than a library. For a new one, look at its licence, its
   last release and its known security problems, and ask the person.
2. **Who decides the version?** If a parent or a platform manages it, don't write one yourself.
3. **See the conflict** before you change anything. In Maven: `mvn dependency:tree -Dverbose -Dincludes=<group>`.
   `NoSuchMethodError` and `ClassNotFoundException` while running mostly mean two versions of one library.
4. **Fix it at the root:** update the library that brings in the old version. Force a version only if that is not
   possible, with a comment that says why and until when.
5. **One update for each commit.** Read the release notes for everything between the old and the new version.
6. Run all tests, and start the app. Many conflicts only show while it runs.
