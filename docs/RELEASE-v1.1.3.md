# Shixu Desktop v1.1.3

Time entry now uses calendar and time selectors in workflow stages and task waiting details. Labels are **Start time**, **Completion time** and **Expected finish**, with matching Chinese labels and no format terminology.

Start and completion times appear side by side. **Now** fills an empty field and **Clear** removes a recorded time. Expected finish also offers **In 30 min**, **In 1 h** and **In 2 h**. Shortcuts remain disabled for populated fields until cleared; the calendar and time can be edited directly.

Controls display local time to the minute. Opening a record or editing unrelated fields preserves existing timestamps, including seconds and original offsets. Empty fields remain empty. Completion before start is flagged and blocked on save, including when saving from another workspace tab. Time shortcuts do not change stage status.

Windows x64, Intel Mac and Apple Silicon Mac v1.1.3 installers are available from the [official release](https://github.com/Einstein-life/shixu-desktop/releases/tag/v1.1.3), together with macOS ZIP archives, SHA-256 checksums and native platform validation reports. Each platform passes 144 automated tests, packaged-source verification, native startup, synthetic record-retention checks and 13 integrated workflow checks. The Mac builds also pass signature, archive and floating-window transparency checks.

The [release validation summary](https://github.com/Einstein-life/shixu-desktop/releases/download/v1.1.3/release-validation-summary.json) identifies the exact source commit and all five package hashes. Previous GitHub Release entries and installation attachments have been removed; historical source tags and commits are retained.

An intermittent Windows text-input problem was reported but has not been reproduced; this release does not claim a fix for that issue.
